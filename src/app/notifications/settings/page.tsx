'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { trpc } from '@/lib/trpc'
import AppleClock from '@/components/ui/AppleClock'
import ThemeToggle from '@/components/ui/ThemeToggle'

export default function NotificationSettings() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [hasChanges, setHasChanges] = useState(false)
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false)
  const [showClearArchiveModal, setShowClearArchiveModal] = useState(false)

  const { data: preferences, isLoading } = trpc.notifications.getPreferences.useQuery(undefined, {
    enabled: !!session,
  })

  const utils = trpc.useUtils()

  const updatePreferences = trpc.notifications.updatePreferences.useMutation({
    onSuccess: () => {
      setHasChanges(false)
      // Invalidate query to trigger refetch instead of manual refetch
      utils.notifications.getPreferences.invalidate()
    },
  })

  const updatePreferenceImmediate = trpc.notifications.updatePreferences.useMutation({
    onSuccess: () => {
      utils.notifications.getPreferences.invalidate()
    },
  })

  const sendTestNotification = trpc.notifications.sendTestNotification.useMutation()

  const deleteAll = trpc.notifications.deleteAll.useMutation({
    onSuccess: (data) => {
      setShowDeleteAllModal(false)
      utils.notifications.getAll.invalidate()
      utils.notifications.getStats.invalidate()
    }
  })

  const deleteAllRead = trpc.notifications.deleteAllRead.useMutation({
    onSuccess: (data) => {
      setShowClearArchiveModal(false)
      utils.notifications.getAll.invalidate()
      utils.notifications.getStats.invalidate()
    }
  })

  const [formData, setFormData] = useState({
    emailEnabled: true,
    statusChanges: true,
    onlineToOffline: true,
    offlineToOnline: true,
    errorAlerts: true,
    warningAlerts: false,
    systemAlerts: true
  })

  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.push('/auth/signin')
      return
    }
  }, [session, status, router])

  useEffect(() => {
    if (preferences && !initialized) {
      // Only sync from backend once on initial load
      setFormData({
        emailEnabled: preferences.emailEnabled,
        statusChanges: preferences.statusChanges || false,
        onlineToOffline: preferences.onlineToOffline || false,
        offlineToOnline: preferences.offlineToOnline || false,
        errorAlerts: preferences.errorAlerts !== undefined ? preferences.errorAlerts : true,
        warningAlerts: preferences.warningAlerts || false,
        systemAlerts: preferences.systemAlerts || false
      })
      setInitialized(true)
    }
  }, [preferences, initialized])

  const handleChange = (field: string) => {
    const newValue = !(formData as any)[field]
    const newFormData = {
      ...formData,
      [field]: newValue
    }
    setFormData(newFormData)
    // Immediately save to backend
    updatePreferenceImmediate.mutate(newFormData)
  }

  const handleSave = () => {
    // Send the form data directly - it matches the database schema now
    updatePreferences.mutate(formData)
  }

  const handleTestNotification = () => {
    sendTestNotification.mutate()
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen bg-apple-background flex items-center justify-center">
        <div className="text-apple-secondary">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-apple-background dark:bg-gray-900 font-apple transition-colors">
      {/* Header */}
      <header className="bg-apple-surface dark:bg-gray-800 shadow-sm transition-colors">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button 
                onClick={() => router.push('/dashboard')}
                className="text-2xl text-apple-secondary dark:text-gray-300 mr-4 hover:text-apple-primary dark:hover:text-blue-400 transition-colors"
                title="Back to Dashboard"
              >
                ←
              </button>
              <h1 className="text-xl font-semibold text-apple-secondary dark:text-white">
                Notification Settings
              </h1>
            </div>

            <div className="flex-1 flex justify-center">
              <AppleClock size="medium" />
            </div>

            <div className="flex items-center space-x-3">
              <ThemeToggle size="small" />
              <span className="text-apple-secondary dark:text-gray-300 font-medium">{session.user.username}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Settings Card */}
          <div className="bg-apple-surface dark:bg-gray-800 rounded-lg shadow p-6 transition-colors">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-apple-secondary dark:text-white">Email Notifications</h2>
              <div className="flex items-center space-x-3">
                {updatePreferenceImmediate.isPending && (
                  <span className="text-sm text-blue-600 dark:text-blue-400">Saving...</span>
                )}
                {updatePreferenceImmediate.isSuccess && !updatePreferenceImmediate.isPending && (
                  <span className="text-sm text-green-600 dark:text-green-400">✓ Saved</span>
                )}
                <button
                  onClick={handleTestNotification}
                  disabled={sendTestNotification.isPending}
                  className="px-4 py-2 text-sm bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 disabled:opacity-50 transition-colors"
                >
                  {sendTestNotification.isPending ? 'Sending...' : 'Send Test'}
                </button>
              </div>
            </div>

            {/* Test notification feedback */}
            {sendTestNotification.isSuccess && (
              <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-400 rounded-lg text-sm">
                ✅ Test notification sent successfully! Check your email.
              </div>
            )}

            {sendTestNotification.error && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-400 rounded-lg text-sm">
                ❌ Failed to send test notification: {sendTestNotification.error.message}
              </div>
            )}


            {/* Master Switch */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-apple-border dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 transition-colors">
                <div className="flex-1">
                  <h3 className="font-medium text-apple-secondary dark:text-white">Email Notifications</h3>
                  <p className="text-sm text-apple-tertiary dark:text-gray-400">Enable or disable all email notifications</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.emailEnabled}
                    onChange={() => handleChange('emailEnabled')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Individual Settings */}
              {formData.emailEnabled && (
                <div className="space-y-3 ml-4 border-l-2 border-apple-border dark:border-gray-600 pl-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-apple-secondary dark:text-white">Service Status Changes</h4>
                      <p className="text-xs text-apple-tertiary dark:text-gray-400">Get notified when services go up or down</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.statusChanges}
                        onChange={() => handleChange('statusChanges')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-apple-secondary dark:text-white">Services Coming Online</h4>
                      <p className="text-xs text-apple-tertiary dark:text-gray-400">Notify when a service becomes available</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.onlineToOffline}
                        onChange={() => handleChange('onlineToOffline')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-apple-secondary dark:text-white">Services Going Offline</h4>
                      <p className="text-xs text-apple-tertiary dark:text-gray-400">Notify when a service goes down</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.offlineToOnline}
                        onChange={() => handleChange('offlineToOnline')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-apple-secondary dark:text-white">Error Alerts</h4>
                      <p className="text-xs text-apple-tertiary dark:text-gray-400">Get notified about critical errors</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.errorAlerts}
                        onChange={() => handleChange('errorAlerts')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-apple-secondary dark:text-white">Warning Alerts</h4>
                      <p className="text-xs text-apple-tertiary dark:text-gray-400">Get notified about slow responses and warnings</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.warningAlerts}
                        onChange={() => handleChange('warningAlerts')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-apple-secondary dark:text-white">System Alerts</h4>
                      <p className="text-xs text-apple-tertiary dark:text-gray-400">Get notified about system events and updates</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.systemAlerts}
                        onChange={() => handleChange('systemAlerts')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Info Box */}
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-blue-600 dark:text-blue-400">ℹ️</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800 dark:text-blue-400">
                    About Email Notifications
                  </h3>
                  <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
                    <ul className="list-disc list-inside space-y-1">
                      <li>Notifications are sent to: <strong>{session.user.email}</strong></li>
                      <li>Only ADMIN and POWER_USER roles receive service notifications</li>
                      <li>Use the "Send Test" button to verify your email settings</li>
                      <li>Changes are saved automatically when you toggle settings</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="mt-6 bg-red-50 dark:bg-red-900/20 rounded-lg shadow p-6 transition-colors border border-red-200 dark:border-red-800">
            <h2 className="text-lg font-semibold text-red-900 dark:text-red-300 mb-4">Danger Zone</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-red-900 dark:text-red-300">Delete All Notifications</h3>
                  <p className="text-sm text-red-700 dark:text-red-400">Permanently delete all your notifications (read and unread)</p>
                </div>
                <button
                  onClick={() => setShowDeleteAllModal(true)}
                  disabled={deleteAll.isPending}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                >
                  {deleteAll.isPending ? 'Deleting...' : 'Delete All'}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-red-900 dark:text-red-300">Clear Archive</h3>
                  <p className="text-sm text-red-700 dark:text-red-400">Delete all read notifications (keeps unread notifications)</p>
                </div>
                <button
                  onClick={() => setShowClearArchiveModal(true)}
                  disabled={deleteAllRead.isPending}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
                >
                  {deleteAllRead.isPending ? 'Clearing...' : 'Clear Archive'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Delete All Confirmation Modal */}
      {showDeleteAllModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Delete All Notifications?</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              This will permanently delete all your notifications (read and unread). This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteAllModal(false)}
                disabled={deleteAll.isPending}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteAll.mutate()}
                disabled={deleteAll.isPending}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {deleteAll.isPending ? 'Deleting...' : 'Delete All'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Archive Confirmation Modal */}
      {showClearArchiveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Clear Archive?</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              This will delete all read notifications. Unread notifications will be kept. This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowClearArchiveModal(false)}
                disabled={deleteAllRead.isPending}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteAllRead.mutate()}
                disabled={deleteAllRead.isPending}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
              >
                {deleteAllRead.isPending ? 'Clearing...' : 'Clear Archive'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}