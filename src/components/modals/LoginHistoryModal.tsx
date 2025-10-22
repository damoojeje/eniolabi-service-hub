'use client'

import { XMarkIcon, ClockIcon, ShieldCheckIcon, CheckCircleIcon, ExclamationCircleIcon, XCircleIcon, KeyIcon } from '@heroicons/react/24/outline'
import { trpc } from '@/lib/trpc'
import { useState } from 'react'

interface LoginHistoryModalProps {
  onClose: () => void
}

export default function LoginHistoryModal({ onClose }: LoginHistoryModalProps) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'security'>('all')

  const {data: auditData, isLoading} = trpc.auth.getAuditLog.useQuery({
    limit: 100,
    actions: selectedFilter === 'security' ? [
      'LOGIN',
      'LOGOUT',
      'LOGIN_FAILED',
      'PASSWORD_CHANGE',
      'TWO_FACTOR_ENABLED',
      'TWO_FACTOR_DISABLED',
    ] : undefined,
  })

  const { data: stats } = trpc.auth.getAuditStats.useQuery()

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'LOGIN':
        return CheckCircleIcon
      case 'LOGOUT':
        return XCircleIcon
      case 'LOGIN_FAILED':
        return ExclamationCircleIcon
      case 'PASSWORD_CHANGE':
      case 'PASSWORD_CHANGE_FAILED':
        return KeyIcon
      case 'TWO_FACTOR_ENABLED':
      case 'TWO_FACTOR_DISABLED':
        return ShieldCheckIcon
      default:
        return ClockIcon
    }
  }

  const getActionColor = (action: string, success: boolean) => {
    if (!success) return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20'

    switch (action) {
      case 'LOGIN':
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
      case 'LOGOUT':
        return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700'
      case 'LOGIN_FAILED':
        return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
      case 'PASSWORD_CHANGE':
        return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
      case 'TWO_FACTOR_ENABLED':
      case 'TWO_FACTOR_DISABLED':
        return 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20'
      case 'SESSION_TERMINATED':
        return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20'
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700'
    }
  }

  const formatAction = (action: string) => {
    return action
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ')
  }

  const formatTimeAgo = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - new Date(date).getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (seconds < 60) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return new Date(date).toLocaleDateString()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Login History & Security Activity
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Review recent login activity and security events for your account
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.totalLogins}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Successful Logins</div>
                <div className="text-xs text-gray-500 dark:text-gray-500">Last 30 days</div>
              </div>

              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.failedLogins}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Failed Attempts</div>
                <div className="text-xs text-gray-500 dark:text-gray-500">Last 30 days</div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{auditData?.total || 0}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Events</div>
                <div className="text-xs text-gray-500 dark:text-gray-500">All time</div>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {stats.recentActivity.length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Recent Activity</div>
                <div className="text-xs text-gray-500 dark:text-gray-500">Last 10 events</div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectedFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              All Activity
            </button>
            <button
              onClick={() => setSelectedFilter('security')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectedFilter === 'security'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Security Events Only
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : auditData && auditData.logs.length > 0 ? (
            <div className="space-y-3">
              {auditData.logs.map((log) => {
                const ActionIcon = getActionIcon(log.action)
                const colorClass = getActionColor(log.action, log.success)

                return (
                  <div
                    key={log.id}
                    className="flex items-start space-x-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className={`p-2 rounded-lg ${colorClass}`}>
                      <ActionIcon className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {formatAction(log.action)}
                            </h4>
                            {!log.success && (
                              <span className="px-2 py-0.5 text-xs font-medium bg-red-600 text-white rounded-full">
                                Failed
                              </span>
                            )}
                          </div>
                          {log.details && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              {log.details}
                            </p>
                          )}
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-500 ml-2">
                          {formatTimeAgo(log.createdAt)}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                        {log.ipAddress && (
                          <span>IP: {log.ipAddress}</span>
                        )}
                        {log.userAgent && (
                          <span className="truncate max-w-xs" title={log.userAgent}>
                            {log.userAgent.substring(0, 50)}{log.userAgent.length > 50 ? '...' : ''}
                          </span>
                        )}
                        <span className="text-gray-400 dark:text-gray-600">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}

              {auditData.hasMore && (
                <div className="text-center pt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Showing {auditData.logs.length} of {auditData.total} events
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <ClockIcon className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Activity Found
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                No security events have been logged yet.
              </p>
            </div>
          )}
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
