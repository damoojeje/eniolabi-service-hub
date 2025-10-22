'use client'

import { useState } from 'react'
import { useSystemSettings } from '../hooks/useSystemSettings'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Switch } from '@/components/ui/Switch'
import { Alert } from '@/components/ui/Alert'
import { Spinner } from '@/components/ui/Spinner'
import { formatDistanceToNow } from 'date-fns'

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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner size="lg" />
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

  return (
    <div className="space-y-6">
      {/* System Status */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">System Status</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Maintenance Mode</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                When enabled, only administrators can access the system
              </p>
            </div>
            <Switch
              checked={status?.maintenanceMode ?? false}
              onCheckedChange={() => toggleMaintenanceMode()}
              disabled={isTogglingMaintenance}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Debug Mode</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Enable detailed logging and debugging features
              </p>
            </div>
            <Switch
              checked={status?.debugMode ?? false}
              onCheckedChange={() => toggleDebugMode()}
              disabled={isTogglingDebug}
            />
          </div>

          {(maintenanceError || debugError) && (
            <Alert variant="error" title="Error updating system status">
              {maintenanceError?.message || debugError?.message}
            </Alert>
          )}

          <div className="text-sm text-gray-500 dark:text-gray-400">
            Last updated: {status?.lastUpdated ? formatDistanceToNow(new Date(status.lastUpdated), { addSuffix: true }) : 'Never'}
          </div>
        </div>
      </Card>

      {/* System Settings Form */}
      <form onSubmit={handleSubmit}>
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">System Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="healthCheckInterval" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Health Check Interval (seconds)
              </label>
              <Input
                id="healthCheckInterval"
                name="healthCheckInterval"
                type="number"
                min={30}
                max={3600}
                value={formData.healthCheckInterval}
                onChange={handleInputChange}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="notificationRetention" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Notification Retention (days)
              </label>
              <Input
                id="notificationRetention"
                name="notificationRetention"
                type="number"
                min={1}
                max={365}
                value={formData.notificationRetention}
                onChange={handleInputChange}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="maxRetryAttempts" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Max Retry Attempts
              </label>
              <Input
                id="maxRetryAttempts"
                name="maxRetryAttempts"
                type="number"
                min={1}
                max={10}
                value={formData.maxRetryAttempts}
                onChange={handleInputChange}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="timeoutThreshold" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Timeout Threshold (milliseconds)
              </label>
              <Input
                id="timeoutThreshold"
                name="timeoutThreshold"
                type="number"
                min={1000}
                max={30000}
                value={formData.timeoutThreshold}
                onChange={handleInputChange}
                className="mt-1"
              />
            </div>

            {updateError && (
              <Alert variant="error" title="Error updating settings">
                {updateError.message}
              </Alert>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? <Spinner size="sm" className="mr-2" /> : null}
                Save Changes
              </Button>
            </div>
          </div>
        </Card>
      </form>
    </div>
  )
}
