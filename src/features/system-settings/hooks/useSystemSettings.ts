import { useSession } from 'next-auth/react'
import { api } from '@/lib/trpc'
import { useErrorTracker } from '@/hooks/useErrorTracker'
import { useNotifications } from '@/contexts/NotificationContext'

export function useSystemSettings() {
  const { data: session, status } = useSession()
  const utils = api.useUtils()
  const errorTracker = useErrorTracker()
  const { addToast } = useNotifications()

  // Only enable queries if user is authenticated
  const isAuthenticated = status === 'authenticated' && !!session

  // Get current system settings
  const {
    data: settings,
    isLoading: isLoadingSettings,
    error: settingsError
  } = api.systemSettings.get.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: false
  })

  // Get system status
  const {
    data: systemStatus,
    isLoading: isLoadingStatus,
    error: statusError
  } = api.systemSettings.getStatus.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: false
  })

  // Update system settings
  const updateSettingsMutation = api.systemSettings.update.useMutation({
    onSuccess: () => {
      utils.systemSettings.get.invalidate()
      utils.systemSettings.getStatus.invalidate()
      addToast({
        type: 'success',
        title: 'Success',
        message: 'Settings saved successfully'
      })
    },
    onError: (error) => {
      errorTracker.track(error, 'Failed to update system settings')
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to save settings'
      })
    }
  })

  // Toggle maintenance mode
  const toggleMaintenanceModeMutation = api.systemSettings.toggleMaintenanceMode.useMutation({
    onSuccess: (data) => {
      utils.systemSettings.get.invalidate()
      utils.systemSettings.getStatus.invalidate()
      addToast({
        type: 'success',
        title: 'Success',
        message: data?.maintenanceMode
          ? 'Maintenance mode enabled'
          : 'Maintenance mode disabled'
      })
    },
    onError: (error) => {
      errorTracker.track(error, 'Failed to toggle maintenance mode')
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to toggle maintenance mode'
      })
    }
  })

  // Toggle debug mode
  const toggleDebugModeMutation = api.systemSettings.toggleDebugMode.useMutation({
    onSuccess: (data) => {
      utils.systemSettings.get.invalidate()
      utils.systemSettings.getStatus.invalidate()
      addToast({
        type: 'success',
        title: 'Success',
        message: data?.debugMode
          ? 'Debug mode enabled'
          : 'Debug mode disabled'
      })
    },
    onError: (error) => {
      errorTracker.track(error, 'Failed to toggle debug mode')
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to toggle debug mode'
      })
    }
  })

  return {
    // Data
    settings,
    status: systemStatus,

    // Loading states
    isLoading: isLoadingSettings || isLoadingStatus,
    isUpdating: updateSettingsMutation.isPending,
    isTogglingMaintenance: toggleMaintenanceModeMutation.isPending,
    isTogglingDebug: toggleDebugModeMutation.isPending,

    // Error states
    error: settingsError || statusError,
    updateError: updateSettingsMutation.error,
    maintenanceError: toggleMaintenanceModeMutation.error,
    debugError: toggleDebugModeMutation.error,

    // Mutations
    updateSettings: updateSettingsMutation.mutate,
    toggleMaintenanceMode: toggleMaintenanceModeMutation.mutate,
    toggleDebugMode: toggleDebugModeMutation.mutate,
  }
}
