import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const reportId = params.id
    const searchParams = request.nextUrl.searchParams
    const format = searchParams.get('format') || 'json'
    const reportType = searchParams.get('type') || 'SYSTEM'
    const timeRange = searchParams.get('timeRange') || '24h'

    // Calculate time range
    const now = new Date()
    const timeRangeMinutes = {
      '1h': 60,
      '6h': 360,
      '24h': 1440,
      '7d': 10080,
      '30d': 43200,
      '90d': 129600
    }[timeRange as keyof typeof timeRangeMinutes] || 1440

    const startTime = new Date(now.getTime() - timeRangeMinutes * 60 * 1000)

    // Fetch real system data
    const [services, statusChecks, totalServices, onlineCount, offlineCount, maintenanceCount] = await Promise.all([
      // Get all active services
      db.service.findMany({
        where: { isActive: true },
        include: {
          serviceStatus: {
            where: { checkedAt: { gte: startTime } },
            orderBy: { checkedAt: 'desc' },
            take: 100
          }
        }
      }),

      // Get recent status checks
      db.serviceStatus.findMany({
        where: {
          checkedAt: { gte: startTime },
          service: { isActive: true }
        },
        include: {
          service: {
            select: { name: true, category: true, url: true }
          }
        },
        orderBy: { checkedAt: 'desc' }
      }),

      // Get counts
      db.service.count({ where: { isActive: true } }),
      db.service.count({
        where: {
          isActive: true,
          serviceStatus: {
            some: { status: 'ONLINE', checkedAt: { gte: startTime } }
          }
        }
      }),
      db.service.count({
        where: {
          isActive: true,
          serviceStatus: {
            some: { status: 'OFFLINE', checkedAt: { gte: startTime } }
          }
        }
      }),
      db.service.count({
        where: {
          isActive: true,
          serviceStatus: {
            some: { status: 'MAINTENANCE', checkedAt: { gte: startTime } }
          }
        }
      })
    ])

    // Calculate metrics
    const totalChecks = statusChecks.length
    const onlineChecks = statusChecks.filter(c => c.status === 'ONLINE').length
    const avgUptime = totalChecks > 0 ? (onlineChecks / totalChecks) * 100 : 0

    const validResponseTimes = statusChecks
      .filter(c => c.responseTime !== null)
      .map(c => c.responseTime as number)

    const avgResponseTime = validResponseTimes.length > 0
      ? validResponseTimes.reduce((sum, rt) => sum + rt, 0) / validResponseTimes.length
      : 0

    const minResponseTime = validResponseTimes.length > 0 ? Math.min(...validResponseTimes) : 0
    const maxResponseTime = validResponseTimes.length > 0 ? Math.max(...validResponseTimes) : 0

    // Service-specific metrics
    const serviceMetrics = services.map(service => {
      const checks = service.serviceStatus
      const totalChecks = checks.length
      const successfulChecks = checks.filter(c => c.status === 'ONLINE').length
      const uptime = totalChecks > 0 ? (successfulChecks / totalChecks) * 100 : 0

      const responseTimes = checks
        .filter(c => c.responseTime !== null)
        .map(c => c.responseTime as number)

      const avgRT = responseTimes.length > 0
        ? responseTimes.reduce((sum, rt) => sum + rt, 0) / responseTimes.length
        : 0

      return {
        serviceName: service.name,
        category: service.category,
        url: service.url,
        totalChecks,
        uptime: Math.round(uptime * 100) / 100,
        averageResponseTime: Math.round(avgRT),
        minResponseTime: responseTimes.length > 0 ? Math.min(...responseTimes) : 0,
        maxResponseTime: responseTimes.length > 0 ? Math.max(...responseTimes) : 0,
        currentStatus: checks.length > 0 ? checks[0].status : 'UNKNOWN',
        lastChecked: checks.length > 0 ? checks[0].checkedAt.toISOString() : null
      }
    })

    // Status distribution over time (hourly for last 24h)
    const hourlyStats = []
    const hoursToShow = Math.min(24, Math.floor(timeRangeMinutes / 60))
    for (let i = 0; i < hoursToShow; i++) {
      const hourStart = new Date(now.getTime() - (i + 1) * 60 * 60 * 1000)
      const hourEnd = new Date(now.getTime() - i * 60 * 60 * 1000)

      const hourChecks = statusChecks.filter(c =>
        c.checkedAt >= hourStart && c.checkedAt < hourEnd
      )

      const hourOnline = hourChecks.filter(c => c.status === 'ONLINE').length
      const hourTotal = hourChecks.length

      hourlyStats.unshift({
        hour: hourStart.toISOString(),
        totalChecks: hourTotal,
        onlineChecks: hourOnline,
        uptime: hourTotal > 0 ? (hourOnline / hourTotal) * 100 : 0,
        averageResponseTime: hourChecks.filter(c => c.responseTime).length > 0
          ? hourChecks.filter(c => c.responseTime).reduce((sum, c) => sum + (c.responseTime || 0), 0) / hourChecks.filter(c => c.responseTime).length
          : 0
      })
    }

    // Build comprehensive report
    const reportData = {
      reportId,
      reportType,
      generatedAt: now.toISOString(),
      generatedBy: session.user.email || session.user.username,
      timeRange: {
        period: timeRange,
        startTime: startTime.toISOString(),
        endTime: now.toISOString()
      },
      summary: {
        totalServices,
        onlineServices: onlineCount,
        offlineServices: offlineCount,
        maintenanceServices: maintenanceCount,
        overallUptime: Math.round(avgUptime * 100) / 100,
        averageResponseTime: Math.round(avgResponseTime),
        minResponseTime: Math.round(minResponseTime),
        maxResponseTime: Math.round(maxResponseTime),
        totalStatusChecks: totalChecks,
        healthScore: Math.round(
          (avgUptime * 0.7) +
          ((avgResponseTime < 1000 ? 100 : Math.max(0, 100 - (avgResponseTime - 1000) / 100)) * 0.3)
        )
      },
      services: serviceMetrics.sort((a, b) => b.uptime - a.uptime),
      trends: {
        hourlyStats,
        statusDistribution: {
          online: statusChecks.filter(c => c.status === 'ONLINE').length,
          offline: statusChecks.filter(c => c.status === 'OFFLINE').length,
          warning: statusChecks.filter(c => c.status === 'WARNING').length,
          error: statusChecks.filter(c => c.status === 'ERROR').length,
          maintenance: statusChecks.filter(c => c.status === 'MAINTENANCE').length
        }
      },
      insights: {
        topPerformers: serviceMetrics
          .filter(s => s.uptime > 99)
          .sort((a, b) => a.averageResponseTime - b.averageResponseTime)
          .slice(0, 5)
          .map(s => s.serviceName),
        needsAttention: serviceMetrics
          .filter(s => s.uptime < 95)
          .map(s => ({ name: s.serviceName, uptime: s.uptime, status: s.currentStatus })),
        slowestServices: serviceMetrics
          .filter(s => s.averageResponseTime > 0)
          .sort((a, b) => b.averageResponseTime - a.averageResponseTime)
          .slice(0, 5)
          .map(s => ({ name: s.serviceName, avgResponseTime: s.averageResponseTime }))
      }
    }

    const timestamp = now.toISOString().split('T')[0]

    // Format based on requested type
    if (format === 'csv') {
      // Generate CSV
      const csvLines = [
        'Service Name,Category,URL,Uptime %,Avg Response Time (ms),Current Status,Last Checked',
        ...serviceMetrics.map(s =>
          `"${s.serviceName}","${s.category}","${s.url}",${s.uptime},${s.averageResponseTime},"${s.currentStatus}","${s.lastChecked}"`
        )
      ]
      const csvContent = csvLines.join('\n')

      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="system-report-${reportId}-${timestamp}.csv"`,
          'Cache-Control': 'no-cache'
        }
      })
    } else {
      // Generate JSON
      const jsonContent = JSON.stringify(reportData, null, 2)

      return new NextResponse(jsonContent, {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="system-report-${reportId}-${timestamp}.json"`,
          'Cache-Control': 'no-cache'
        }
      })
    }
  } catch (error) {
    console.error('Report download error:', error)
    return NextResponse.json(
      { error: 'Failed to generate report', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
