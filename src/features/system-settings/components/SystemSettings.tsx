'use client'

import { useState, useEffect } from 'react'
import { useSystemSettings } from '../hooks/useSystemSettings'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Switch } from '@/components/ui/Switch'
import { Alert } from '@/components/ui/Alert'
import { Spinner } from '@/components/ui/Spinner'
import { formatDistanceToNow } from 'date-fns'
import {
  WrenchScrewdriverIcon,
  ShieldCheckIcon,
  ClockIcon,
  BellAlertIcon,
  ArrowPathIcon,
  SignalIcon,
  ChartBarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline'

export function SystemSettings() {
  const {
    settings,
    status,
    isLoading,
    isUpdating,
    isTogglingMaintenance,
    isTogglingDebug,
    error,
    updateError,
    maintenanceError,
    debugError,
    updateSettings,
    toggleMaintenanceMode,
    toggleDebugMode,
  } = useSystemSettings()

  const [formData, setFormData] = useState({
    healthCheckInterval: settings?.healthCheckInterval ?? 300,
    notificationRetention: settings?.notificationRetention ?? 30,
    maxRetryAttempts: settings?.maxRetryAttempts ?? 3,
    timeoutThreshold: settings?.timeoutThreshold ?? 5000,
  })

  const [hasChanges, setHasChanges] = useState(false)

  // Update form data when settings load
  useEffect(() => {
    if (settings) {
      setFormData({
        healthCheckInterval: settings.healthCheckInterval ?? 300,
        notificationRetention: settings.notificationRetention ?? 30,
        maxRetryAttempts: settings.maxRetryAttempts ?? 3,
        timeoutThreshold: settings.timeoutThreshold ?? 5000,
      })
    }
  }, [settings])

  // Check for changes
  useEffect(() => {
    if (settings) {
      const changed =
        formData.healthCheckInterval !== settings.healthCheckInterval ||
        formData.notificationRetention !== settings.notificationRetention ||
        formData.maxRetryAttempts !== settings.maxRetryAttempts ||
        formData.timeoutThreshold !== settings.timeoutThreshold
      setHasChanges(changed)
    }
  }, [formData, settings])

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[400px] space-y-4">
        <Spinner size="lg" />
        <p className="text-gray-600 dark:text-gray-400">Loading system settings...</p>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="error" title="Error loading settings">
        {error.message}
      </Alert>
    )
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: parseInt(value, 10)
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings(formData)
  }

  const handleReset = () => {
    if (settings) {
      setFormData({
        healthCheckInterval: settings.healthCheckInterval ?? 300,
        notificationRetention: settings.notificationRetention ?? 30,
        maxRetryAttempts: settings.maxRetryAttempts ?? 3,
        timeoutThreshold: settings.timeoutThreshold ?? 5000,
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* System Status Card */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 border-2 border-blue-200 dark:border-blue-900">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-blue-600 rounded-lg">
            <ShieldCheckIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">System Status</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">Control system-wide operational modes</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Maintenance Mode */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-5 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <WrenchScrewdriverIcon className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Maintenance Mode</h3>
                  {status?.maintenanceMode && (
                    <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 rounded-full">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  When enabled, only administrators can access the system. Regular users will see a maintenance page.
                </p>
                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-500">
                  <InformationCircleIcon className="h-4 w-4" />
                  <span>Use this mode when performing system updates or critical maintenance tasks</span>
                </div>
              </div>
              <div className="ml-4">
                <Switch
                  checked={status?.maintenanceMode ?? false}
                  onCheckedChange={() => toggleMaintenanceMode()}
                  disabled={isTogglingMaintenance}
                />
              </div>
            </div>
            {isTogglingMaintenance && (
              <div className="mt-3 flex items-center space-x-2 text-sm text-blue-600 dark:text-blue-400">
                <Spinner size="sm" />
                <span>Updating maintenance mode...</span>
              </div>
            )}
          </div>

          {/* Debug Mode */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-5 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <ChartBarIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Debug Mode</h3>
                  {status?.debugMode && (
                    <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 rounded-full">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Enable detailed logging and debugging features for troubleshooting and development.
                </p>
                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-500">
                  <ExclamationTriangleIcon className="h-4 w-4" />
                  <span>May impact performance - disable in production after troubleshooting</span>
                </div>
              </div>
              <div className="ml-4">
                <Switch
                  checked={status?.debugMode ?? false}
                  onCheckedChange={() => toggleDebugMode()}
                  disabled={isTogglingDebug}
                />
              </div>
            </div>
            {isTogglingDebug && (
              <div className="mt-3 flex items-center space-x-2 text-sm text-blue-600 dark:text-blue-400">
                <Spinner size="sm" />
                <span>Updating debug mode...</span>
              </div>
            )}
          </div>

          {(maintenanceError || debugError) && (
            <Alert variant="error" title="Error updating system status">
              {maintenanceError?.message || debugError?.message}
            </Alert>
          )}

          {/* Last Updated */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <ClockIcon className="h-4 w-4" />
              <span>Last updated: {status?.lastUpdated ? formatDistanceToNow(new Date(status.lastUpdated), { addSuffix: true }) : 'Never'}</span>
            </div>
            <div className="flex items-center space-x-2">
              {status?.maintenanceMode ? (
                <span className="flex items-center space-x-1 text-orange-600 dark:text-orange-400 text-sm font-medium">
                  <WrenchScrewdriverIcon className="h-4 w-4" />
                  <span>Maintenance Mode Active</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1 text-green-600 dark:text-green-400 text-sm font-medium">
                  <CheckCircleIcon className="h-4 w-4" />
                  <span>System Operational</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Performance Settings */}
      <form onSubmit={handleSubmit}>
        <Card className="p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 bg-green-600 rounded-lg">
              <SignalIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Performance & Monitoring</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Configure health checks, timeouts, and system behavior</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Health Check Interval */}
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2 mb-3">
                <ClockIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <label htmlFor="healthCheckInterval" className="text-sm font-semibold text-gray-900 dark:text-white">
                  Health Check Interval
                </label>
              </div>
              <Input
                id="healthCheckInterval"
                name="healthCheckInterval"
                type="number"
                min={30}
                max={3600}
                value={formData.healthCheckInterval}
                onChange={handleInputChange}
                className="mb-2"
              />
              <div className="flex items-start space-x-2 text-xs text-gray-600 dark:text-gray-400">
                <InformationCircleIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p>How often to check service health (in seconds)</p>
                  <p className="text-gray-500 dark:text-gray-500 mt-1">Range: 30 - 3600 seconds (0.5 - 60 minutes)</p>
                  <p className="text-blue-600 dark:text-blue-400 mt-1 font-medium">
                    Current: {Math.floor(formData.healthCheckInterval / 60)}m {formData.healthCheckInterval % 60}s
                  </p>
                </div>
              </div>
            </div>

            {/* Notification Retention */}
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2 mb-3">
                <BellAlertIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <label htmlFor="notificationRetention" className="text-sm font-semibold text-gray-900 dark:text-white">
                  Notification Retention
                </label>
              </div>
              <Input
                id="notificationRetention"
                name="notificationRetention"
                type="number"
                min={1}
                max={365}
                value={formData.notificationRetention}
                onChange={handleInputChange}
                className="mb-2"
              />
              <div className="flex items-start space-x-2 text-xs text-gray-600 dark:text-gray-400">
                <InformationCircleIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p>How long to keep notifications before auto-cleanup (in days)</p>
                  <p className="text-gray-500 dark:text-gray-500 mt-1">Range: 1 - 365 days</p>
                  <p className="text-yellow-600 dark:text-yellow-400 mt-1 font-medium">
                    Current: {formData.notificationRetention} days
                  </p>
                </div>
              </div>
            </div>

            {/* Max Retry Attempts */}
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2 mb-3">
                <ArrowPathIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <label htmlFor="maxRetryAttempts" className="text-sm font-semibold text-gray-900 dark:text-white">
                  Max Retry Attempts
                </label>
              </div>
              <Input
                id="maxRetryAttempts"
                name="maxRetryAttempts"
                type="number"
                min={1}
                max={10}
                value={formData.maxRetryAttempts}
                onChange={handleInputChange}
                className="mb-2"
              />
              <div className="flex items-start space-x-2 text-xs text-gray-600 dark:text-gray-400">
                <InformationCircleIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p>Maximum number of retry attempts for failed operations</p>
                  <p className="text-gray-500 dark:text-gray-500 mt-1">Range: 1 - 10 attempts</p>
                  <p className="text-purple-600 dark:text-purple-400 mt-1 font-medium">
                    Current: {formData.maxRetryAttempts} {formData.maxRetryAttempts === 1 ? 'attempt' : 'attempts'}
                  </p>
                </div>
              </div>
            </div>

            {/* Timeout Threshold */}
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2 mb-3">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-600 dark:text-red-400" />
                <label htmlFor="timeoutThreshold" className="text-sm font-semibold text-gray-900 dark:text-white">
                  Timeout Threshold
                </label>
              </div>
              <Input
                id="timeoutThreshold"
                name="timeoutThreshold"
                type="number"
                min={1000}
                max={30000}
                value={formData.timeoutThreshold}
                onChange={handleInputChange}
                className="mb-2"
              />
              <div className="flex items-start space-x-2 text-xs text-gray-600 dark:text-gray-400">
                <InformationCircleIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p>Maximum wait time before considering an operation failed (in milliseconds)</p>
                  <p className="text-gray-500 dark:text-gray-500 mt-1">Range: 1000 - 30000 ms (1 - 30 seconds)</p>
                  <p className="text-red-600 dark:text-red-400 mt-1 font-medium">
                    Current: {(formData.timeoutThreshold / 1000).toFixed(1)}s
                  </p>
                </div>
              </div>
            </div>
          </div>

          {updateError && (
            <div className="mt-6">
              <Alert variant="error" title="Error updating settings">
                {updateError.message}
              </Alert>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              {hasChanges && (
                <div className="flex items-center space-x-2 text-sm text-orange-600 dark:text-orange-400">
                  <ExclamationTriangleIcon className="h-4 w-4" />
                  <span className="font-medium">You have unsaved changes</span>
                </div>
              )}
            </div>
            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={!hasChanges || isUpdating}
              >
                Reset Changes
              </Button>
              <Button
                type="submit"
                disabled={isUpdating || !hasChanges}
                className="flex items-center space-x-2"
              >
                {isUpdating ? (
                  <>
                    <Spinner size="sm" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="h-5 w-5" />
                    <span>Save Changes</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </form>
    </div>
  )
}
