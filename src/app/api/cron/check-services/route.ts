/**
 * Service Health Check API Endpoint
 * Checks all active services and records their status
 * Can be called manually or via cron job
 */

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'
export const revalidate = 0

async function checkServiceHealth(url: string): Promise<{
  status: 'ONLINE' | 'OFFLINE' | 'WARNING' | 'ERROR'
  responseTime: number | null
  statusCode: number | null
  errorMessage: string | null
}> {
  const startTime = Date.now()

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Eniolabi-Service-Monitor/1.0'
      }
    })

    clearTimeout(timeoutId)
    const responseTime = Date.now() - startTime

    let status: 'ONLINE' | 'OFFLINE' | 'WARNING' | 'ERROR'

    if (response.ok) {
      // 200-299 status codes
      status = responseTime > 2000 ? 'WARNING' : 'ONLINE'
    } else if (response.status >= 500) {
      // 500+ server errors
      status = 'ERROR'
    } else if (response.status >= 400) {
      // 400-499 client errors (but service is responding)
      status = 'WARNING'
    } else {
      status = 'WARNING'
    }

    return {
      status,
      responseTime,
      statusCode: response.status,
      errorMessage: response.ok ? null : `HTTP ${response.status}: ${response.statusText}`
    }
  } catch (error) {
    const responseTime = Date.now() - startTime

    return {
      status: 'OFFLINE',
      responseTime: responseTime > 10000 ? null : responseTime,
      statusCode: null,
      errorMessage: error instanceof Error ? error.message : 'Service unreachable'
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    // Optional: Add authentication for security
    const authHeader = request.headers.get('authorization')
    const expectedToken = process.env.CRON_SECRET || 'eniolabi-monitor-secret-2025'

    if (authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get all active services
    const services = await db.service.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        url: true
      }
    })

    if (services.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No active services to check',
        checked: 0
      })
    }

    console.log(`[Monitor] Checking ${services.length} services...`)

    // Check all services in parallel
    const checkResults = await Promise.all(
      services.map(async (service) => {
        const healthCheck = await checkServiceHealth(service.url)

        // Record the status check in database
        await db.serviceStatus.create({
          data: {
            serviceId: service.id,
            status: healthCheck.status,
            responseTime: healthCheck.responseTime,
            statusCode: healthCheck.statusCode,
            errorMessage: healthCheck.errorMessage,
            checkedAt: new Date()
          }
        })

        console.log(`[Monitor] ${service.name}: ${healthCheck.status} (${healthCheck.responseTime}ms)`)

        return {
          serviceId: service.id,
          serviceName: service.name,
          ...healthCheck
        }
      })
    )

    // Calculate summary statistics
    const summary = {
      total: services.length,
      online: checkResults.filter(r => r.status === 'ONLINE').length,
      warning: checkResults.filter(r => r.status === 'WARNING').length,
      error: checkResults.filter(r => r.status === 'ERROR').length,
      offline: checkResults.filter(r => r.status === 'OFFLINE').length,
      avgResponseTime: Math.round(
        checkResults
          .filter(r => r.responseTime !== null)
          .reduce((sum, r) => sum + (r.responseTime || 0), 0) /
        checkResults.filter(r => r.responseTime !== null).length
      )
    }

    console.log(`[Monitor] Summary: ${summary.online} online, ${summary.offline} offline, ${summary.warning} warning, ${summary.error} error`)

    return NextResponse.json({
      success: true,
      message: `Checked ${services.length} services`,
      timestamp: new Date().toISOString(),
      summary,
      results: checkResults
    })

  } catch (error) {
    console.error('[Monitor] Health check error:', error)
    return NextResponse.json(
      {
        error: 'Failed to perform health checks',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
