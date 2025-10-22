'use client'

import { XMarkIcon, ComputerDesktopIcon, DevicePhoneMobileIcon, GlobeAltIcon } from '@heroicons/react/24/outline'
import { trpc } from '@/lib/trpc'
import { useState } from 'react'

interface SessionsModalProps {
  onClose: () => void
}

export default function SessionsModal({ onClose }: SessionsModalProps) {
  const [terminatingSession, setTerminatingSession] = useState<string | null>(null)

  const { data: sessions, isLoading, refetch } = trpc.auth.getSessions.useQuery()

  const terminateSessionMutation = trpc.auth.terminateSession.useMutation({
    onSuccess: () => {
      refetch()
      setTerminatingSession(null)
    },
    onError: (error) => {
      alert(`Failed to terminate session: ${error.message}`)
      setTerminatingSession(null)
    },
  })

  const handleTerminateSession = (sessionId: string) => {
    if (confirm('Are you sure you want to terminate this session? The device will be signed out immediately.')) {
      setTerminatingSession(sessionId)
      terminateSessionMutation.mutate({ sessionId })
    }
  }

  const getDeviceIcon = (userAgent?: string | null) => {
    if (!userAgent) return ComputerDesktopIcon

    const ua = userAgent.toLowerCase()
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
      return DevicePhoneMobileIcon
    }
    return ComputerDesktopIcon
  }

  const getDeviceName = (userAgent?: string | null) => {
    if (!userAgent) return 'Unknown Device'

    const ua = userAgent.toLowerCase()
    if (ua.includes('iphone')) return 'iPhone'
    if (ua.includes('ipad')) return 'iPad'
    if (ua.includes('android')) return 'Android Device'
    if (ua.includes('mac')) return 'Mac'
    if (ua.includes('windows')) return 'Windows PC'
    if (ua.includes('linux')) return 'Linux'
    return 'Unknown Device'
  }

  const getBrowserName = (userAgent?: string | null) => {
    if (!userAgent) return 'Unknown Browser'

    const ua = userAgent.toLowerCase()
    if (ua.includes('edg')) return 'Edge'
    if (ua.includes('chrome')) return 'Chrome'
    if (ua.includes('firefox')) return 'Firefox'
    if (ua.includes('safari')) return 'Safari'
    if (ua.includes('opera')) return 'Opera'
    return 'Unknown Browser'
  }

  const formatLastActivity = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - new Date(date).getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    return `${days} day${days > 1 ? 's' : ''} ago`
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Active Sessions
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Manage devices that are currently logged into your account
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : sessions && sessions.length > 0 ? (
            <div className="space-y-4">
              {sessions.map((session) => {
                const DeviceIcon = getDeviceIcon(session.userAgent)

                return (
                  <div
                    key={session.id}
                    className={`border rounded-lg p-4 ${
                      session.isCurrent
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <DeviceIcon className={`h-8 w-8 ${
                          session.isCurrent
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-gray-400 dark:text-gray-500'
                        }`} />

                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {getDeviceName(session.userAgent)}
                            </h3>
                            {session.isCurrent && (
                              <span className="px-2 py-0.5 text-xs font-medium bg-blue-600 text-white rounded-full">
                                Current
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {getBrowserName(session.userAgent)}
                          </p>

                          <div className="mt-2 space-y-1">
                            {session.ipAddress && (
                              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                <span className="font-medium mr-2">IP:</span>
                                {session.ipAddress}
                              </div>
                            )}

                            {(session.city || session.country) && (
                              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                <GlobeAltIcon className="h-3 w-3 mr-1" />
                                {[session.city, session.country].filter(Boolean).join(', ')}
                              </div>
                            )}

                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                              <span className="font-medium mr-2">Last active:</span>
                              {formatLastActivity(session.lastActivity)}
                            </div>

                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                              <span className="font-medium mr-2">Created:</span>
                              {new Date(session.createdAt).toLocaleDateString()} at {new Date(session.createdAt).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      </div>

                      {!session.isCurrent && (
                        <button
                          onClick={() => handleTerminateSession(session.id)}
                          disabled={terminatingSession === session.id}
                          className="ml-4 px-3 py-1 text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 border border-red-300 dark:border-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                        >
                          {terminatingSession === session.id ? 'Terminating...' : 'Sign Out'}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <ComputerDesktopIcon className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Active Sessions
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                You don't have any active sessions at the moment.
              </p>
            </div>
          )}

          {/* Info Banner */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              <strong>Tip:</strong> If you see a session you don't recognize, sign it out immediately and consider changing your password.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
