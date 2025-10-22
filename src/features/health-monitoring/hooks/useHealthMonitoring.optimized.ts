/**
 * Health Monitoring Hook (Optimized)
 * Comprehensive system health monitoring and management with batched queries and optimized performance
 */

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { trpc } from '@/lib/trpc'
import { 
  type SystemHealth,
  type ComponentHealth,
  type HealthMonitoringFilters,
  type HealthTrend,
  type HealthIssue,
  type ActiveIncident,
  type MaintenanceWindow
} from '../types/health.types'

interface UseHealthMonitoringParams {
  refreshInterval?: number
  includeComponents?: boolean
  timeRange?: string
}

export function useHealthMonitoring(params: UseHealthMonitoringParams = {}) {
  const { 
    refreshInterval = 30000, 
    includeComponents = true, 
    timeRange = '24h' 
  } = params

  const [filters, setFilters] = useState<HealthMonitoringFilters>({
    timeRange,
    includeResolved: false
  })
  const [selectedComponents, setSelectedComponents] = useState<string[]>([])

  const utils = trpc.useUtils()
  const lastRefreshRef = useRef<number>(Date.now())

  // Batch all queries together
  const queries = trpc.useQueries(ctx => [
    // System Health Query
    ctx.health.getSystemHealth.query({
      includeComponents,
      timeRange: filters.timeRange || '24h'
    }, {
      refetchInterval: refreshInterval,
      refetchIntervalInBackground: true,
      suspense: true
    }),

    // Health Trends Query
    ctx.health.getHealthTrends.query({
      timeRange: filters.timeRange || '24h',
      components: selectedComponents.length > 0 ? selectedComponents : undefined
    }, {
      suspense: true
    }),

    // Health Issues Query
    ctx.health.getHealthIssues.query(filters, {
      refetchInterval: refreshInterval,
      refetchIntervalInBackground: true,
      suspense: true
    }),

    // Active Incidents Query
    ctx.health.getActiveIncidents.query(undefined, {
      refetchInterval: refreshInterval,
      refetchIntervalInBackground: true,
      suspense: true
    }),

    // Maintenance Windows Query
    ctx.health.getMaintenanceWindows.query({
      upcoming: true,
      limit: 10
    }, {
      suspense: true
    }),

    // System Uptime Query
    ctx.health.getSystemUptime.query({
      period: 'daily'
    }, {
      suspense: true
    })
  ])

  // Destructure query results
  const [
    { data: systemHealth, isLoading: isLoadingHealth, error: healthError },
    { data: healthTrends, isLoading: isLoadingTrends, error: trendsError },
    { data: healthIssues, isLoading: isLoadingIssues, error: issuesError },
    { data: activeIncidents, isLoading: isLoadingIncidents, error: incidentsError },
    { data: maintenanceWindows, isLoading: isLoadingMaintenance, error: maintenanceError },
    { data: systemUptime, isLoading: isLoadingUptime, error: uptimeError }
  ] = queries

  // Mutations with optimistic updates
  const acknowledgeIssueMutation = trpc.health.acknowledgeIssue.useMutation({
    onMutate: async ({ issueId }) => {
      // Cancel outgoing refetches
      await utils.health.getHealthIssues.cancel()

      // Snapshot previous value
      const previousIssues = utils.health.getHealthIssues.getData()

      // Optimistically update issues
      utils.health.getHealthIssues.setData(undefined, old => {
        if (!old) return old
        return old.map(issue => 
          issue.id === issueId ? { ...issue, isAcknowledged: true } : issue
        )
      })

      return { previousIssues }
    },
    onError: (err, variables, context) => {
      // Revert optimistic update on error
      if (context?.previousIssues) {
        utils.health.getHealthIssues.setData(undefined, context.previousIssues)
      }
    },
    onSettled: () => {
      utils.health.getHealthIssues.invalidate()
    }
  })

  const createIncidentMutation = trpc.health.createIncident.useMutation({
    onSuccess: () => {
      utils.health.getActiveIncidents.invalidate()
    }
  })

  const scheduleMaintenanceMutation = trpc.health.scheduleMaintenanceWindow.useMutation({
    onSuccess: () => {
      utils.health.getMaintenanceWindows.invalidate()
    }
  })

  // Memoized actions
  const updateFilters = useCallback((newFilters: Partial<HealthMonitoringFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  const updateComponentSelection = useCallback((componentIds: string[]) => {
    setSelectedComponents(componentIds)
  }, [])

  const acknowledgeIssue = useCallback(async (issueId: string) => {
    try {
      const result = await acknowledgeIssueMutation.mutateAsync({ issueId })
      return { success: true, data: result }
    } catch (error) {
      console.error('Failed to acknowledge issue:', error)
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to acknowledge issue' 
      }
    }
  }, [acknowledgeIssueMutation])

  const createIncident = useCallback(async (incidentData: {
    title: string
    description: string
    severity: 'MINOR' | 'MAJOR' | 'CRITICAL'
    affectedComponents?: string[]
    affectedServices?: string[]
    impactedUsers?: number
    assignedTo?: string
    tags?: string[]
  }) => {
    try {
      const result = await createIncidentMutation.mutateAsync(incidentData)
      return { success: true, incident: result }
    } catch (error) {
      console.error('Failed to create incident:', error)
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to create incident' 
      }
    }
  }, [createIncidentMutation])

  const scheduleMaintenance = useCallback(async (maintenanceData: {
    title: string
    description: string
    type: 'PLANNED' | 'EMERGENCY'
    startTime: Date
    endTime: Date
    affectedServices?: string[]
    impactLevel?: 'NO_IMPACT' | 'MINIMAL' | 'MODERATE' | 'SIGNIFICANT'
    notificationsSent?: boolean
  }) => {
    try {
      const result = await scheduleMaintenanceMutation.mutateAsync(maintenanceData)
      return { success: true, maintenance: result }
    } catch (error) {
      console.error('Failed to schedule maintenance:', error)
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to schedule maintenance' 
      }
    }
  }, [scheduleMaintenanceMutation])

  // Optimized refresh logic with debouncing
  const refreshAllData = useCallback(async () => {
    const now = Date.now()
    if (now - lastRefreshRef.current < 1000) {
      return // Prevent rapid refreshes
    }
    lastRefreshRef.current = now

    await Promise.all(queries.map(query => query.refetch()))
  }, [queries])

  // Memoized computed values
  const isLoading = useMemo(() => 
    isLoadingHealth || isLoadingTrends || isLoadingIssues || 
    isLoadingIncidents || isLoadingMaintenance || isLoadingUptime,
    [isLoadingHealth, isLoadingTrends, isLoadingIssues, isLoadingIncidents, isLoadingMaintenance, isLoadingUptime]
  )

  const hasError = useMemo(() => 
    healthError || trendsError || issuesError || 
    incidentsError || maintenanceError || uptimeError,
    [healthError, trendsError, issuesError, incidentsError, maintenanceError, uptimeError]
  )

  const criticalIssues = useMemo(() => {
    if (!healthIssues) return []
    return healthIssues.filter(issue => 
      issue.severity === 'CRITICAL' && !issue.isAcknowledged
    )
  }, [healthIssues])

  const { healthyComponents, unhealthyComponents } = useMemo(() => {
    if (!systemHealth?.components) {
      return { healthyComponents: [], unhealthyComponents: [] }
    }
    return {
      healthyComponents: systemHealth.components.filter(component => 
        component.status === 'OPERATIONAL'
      ),
      unhealthyComponents: systemHealth.components.filter(component => 
        component.status !== 'OPERATIONAL'
      )
    }
  }, [systemHealth])

  const { systemHealthScore, overallStatus } = useMemo(() => ({
    systemHealthScore: systemHealth?.score || 0,
    overallStatus: systemHealth?.overall || 'MAJOR_OUTAGE'
  }), [systemHealth])

  const upcomingMaintenance = useMemo(() => {
    if (!maintenanceWindows) return []
    const now = new Date()
    return maintenanceWindows
      .filter(maintenance => new Date(maintenance.startTime) > now)
      .slice(0, 3)
  }, [maintenanceWindows])

  // Optimized auto-refresh with cleanup
  useEffect(() => {
    if (refreshInterval <= 0) return

    const interval = setInterval(refreshAllData, refreshInterval)
    return () => clearInterval(interval)
  }, [refreshInterval, refreshAllData])

  return {
    // Data with default values
    systemHealth: systemHealth || {
      overall: 'MAJOR_OUTAGE',
      score: 0,
      lastUpdated: new Date(),
      components: [],
      metrics: {
        totalServices: 0,
        healthyServices: 0,
        degradedServices: 0,
        failedServices: 0,
        avgResponseTime: 0,
        totalRequests: 0,
        successRate: 0,
        activeAlerts: 0,
        criticalAlerts: 0,
        systemLoad: 0,
        memoryUsage: 0,
        diskUsage: 0
      },
      incidents: [],
      uptime: {
        current: { uptime: 0, downtime: 100, startTime: new Date() },
        daily: { today: 0, yesterday: 0, last7Days: [] },
        monthly: { thisMonth: 0, lastMonth: 0, last12Months: [] },
        yearly: { thisYear: 0, lastYear: 0 }
      }
    } as SystemHealth,
    healthTrends: healthTrends || [],
    healthIssues: healthIssues || [],
    activeIncidents: activeIncidents || [],
    maintenanceWindows: maintenanceWindows || [],
    systemUptime: systemUptime || [],

    // Computed data
    criticalIssues,
    healthyComponents,
    unhealthyComponents,
    systemHealthScore,
    overallStatus,
    upcomingMaintenance,

    // State
    filters,
    selectedComponents,

    // Loading states
    isLoading,
    isLoadingHealth,
    isLoadingTrends,
    isLoadingIssues,
    isLoadingIncidents,
    isLoadingMaintenance,
    isLoadingUptime,
    isSubmitting: acknowledgeIssueMutation.isPending || 
                 createIncidentMutation.isPending || 
                 scheduleMaintenanceMutation.isPending,

    // Error states
    hasError,
    error: hasError ? (
      healthError || trendsError || issuesError || 
      incidentsError || maintenanceError || uptimeError
    ) : null,

    // Actions
    updateFilters,
    updateComponentSelection,
    acknowledgeIssue,
    createIncident,
    scheduleMaintenance,
    refreshAllData
  }
}

// Optimized hook for specific component health monitoring
export function useComponentHealth(componentId: string, timeRange = '24h') {
  const {
    data: componentHealth,
    isLoading,
    error,
    refetch
  } = trpc.health.getComponentHealth.useQuery(
    { componentId, timeRange },
    { suspense: true }
  )

  return {
    componentHealth,
    isLoading,
    error,
    refetch
  }
}

// Optimized hook for dashboard health widgets
export function useDashboardHealth(timeRange = '1h') {
  const queries = trpc.useQueries(ctx => [
    ctx.health.getSystemHealth.query({ 
      includeComponents: false, 
      timeRange 
    }, {
      refetchInterval: 30000,
      suspense: true
    }),
    ctx.health.getHealthIssues.query({ 
      timeRange, 
      includeResolved: false 
    }, {
      suspense: true
    })
  ])

  const [
    { data: systemHealth, isLoading: isLoadingHealth },
    { data: healthIssues, isLoading: isLoadingIssues }
  ] = queries

  const { criticalCount, warningCount } = useMemo(() => {
    if (!healthIssues) return { criticalCount: 0, warningCount: 0 }
    return {
      criticalCount: healthIssues.filter(issue => issue.severity === 'CRITICAL').length,
      warningCount: healthIssues.filter(issue => issue.severity === 'WARNING').length
    }
  }, [healthIssues])

  return {
    systemHealth,
    healthIssues,
    criticalCount,
    warningCount,
    isLoading: isLoadingHealth || isLoadingIssues,
    overallStatus: systemHealth?.overall || 'MAJOR_OUTAGE',
    healthScore: systemHealth?.score || 0
  }
}
