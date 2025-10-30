'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { trpc } from '@/lib/trpc'
import { useNotifications } from '@/contexts/NotificationContext'
import AppleClock from '@/components/ui/AppleClock'
import ThemeToggle from '@/components/ui/ThemeToggle'
import Pagination from '@/components/ui/Pagination'
import Link from 'next/link'
import BackButton from '@/components/navigation/BackButton'
import {
  BellIcon,
  CheckIcon,
  TrashIcon,
  CogIcon,
  ChartBarIcon,
  XMarkIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'

const ITEMS_PER_PAGE = 20

export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { addToast } = useNotifications()
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [selectedNotifications, setSelectedNotifications] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)

  const { data: notifications, isLoading, refetch } = trpc.notifications.getAll.useQuery(undefined, {
    enabled: !!session,
  })

  const { data: stats, refetch: refetchStats } = trpc.notifications.getStats.useQuery(undefined, {
    enabled: !!session,
  })

  const markAsReadMutation = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => {
      refetch()
      refetchStats()
      addToast({
        type: 'success',
        title: 'Success',
        message: 'Notification marked as read'
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to mark notification as read'
      })
    }
  })

  const markAsUnreadMutation = trpc.notifications.markAsUnread.useMutation({
    onSuccess: () => {
      refetch()
      refetchStats()
      addToast({
        type: 'success',
        title: 'Success',
        message: 'Notification marked as unread'
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to mark notification as unread'
      })
    }
  })

  const deleteMutation = trpc.notifications.delete.useMutation({
    onSuccess: () => {
      refetch()
      refetchStats()
      addToast({
        type: 'success',
        title: 'Deleted',
        message: 'Notification deleted successfully'
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to delete notification'
      })
    }
  })

  const bulkActionMutation = trpc.notifications.bulkAction.useMutation({
    onSuccess: (data) => {
      setSelectedNotifications(new Set())
      refetch()
      refetchStats()
      addToast({
        type: 'success',
        title: 'Success',
        message: `${data.affected} notification(s) updated successfully`
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to perform bulk action'
      })
    }
  })

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.push('/auth/signin')
      return
    }
  }, [session, status, router])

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

  const filteredNotifications = notifications?.filter(n => {
    if (filter === 'unread') return !n.isRead
    if (filter === 'read') return n.isRead
    return true
  }) || []

  // Pagination logic
  const totalItems = filteredNotifications.length
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex)

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [filter])

  const handleToggleSelect = (id: string) => {
    const newSelected = new Set(selectedNotifications)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedNotifications(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedNotifications.size === filteredNotifications.length) {
      setSelectedNotifications(new Set())
    } else {
      setSelectedNotifications(new Set(filteredNotifications.map(n => n.id)))
    }
  }

  const handleBulkMarkRead = () => {
    if (selectedNotifications.size > 0) {
      bulkActionMutation.mutate({
        notificationIds: Array.from(selectedNotifications),
        action: 'mark_read'
      })
    }
  }

  const handleBulkMarkUnread = () => {
    if (selectedNotifications.size > 0) {
      bulkActionMutation.mutate({
        notificationIds: Array.from(selectedNotifications),
        action: 'mark_unread'
      })
    }
  }

  const handleBulkDelete = () => {
    if (selectedNotifications.size > 0 && confirm(`Delete ${selectedNotifications.size} notification(s)?`)) {
      bulkActionMutation.mutate({
        notificationIds: Array.from(selectedNotifications),
        action: 'delete'
      })
    }
  }

  const handleMarkAsRead = (id: string) => {
    markAsReadMutation.mutate({ id })
  }

  const handleMarkAsUnread = (id: string) => {
    markAsUnreadMutation.mutate({ id })
  }

  const handleDelete = (id: string, event: React.MouseEvent) => {
    event.stopPropagation()
    if (confirm('Delete this notification?')) {
      deleteMutation.mutate({ id })
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
      case 'service_up':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'warning':
      case 'slow_response':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
      case 'error':
      case 'service_down':
        return <XMarkIcon className="h-5 w-5 text-red-500" />
      case 'info':
      default:
        return <InformationCircleIcon className="h-5 w-5 text-blue-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900/30 border-red-500'
      case 'high':
        return 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-500'
      case 'medium':
        return 'bg-blue-100 dark:bg-blue-900/30 border-blue-500'
      default:
        return 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600'
    }
  }

  return (
    <div className="min-h-screen bg-apple-background dark:bg-gray-900 font-apple transition-colors">
      {/* Header */}
      <header className="bg-apple-surface dark:bg-gray-800 shadow-sm transition-colors">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <BackButton variant="icon-only" label="Back to Dashboard" />
              <h1 className="text-xl font-semibold text-apple-secondary dark:text-white ml-4">
                Notifications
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
        <div className="max-w-4xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-apple-surface dark:bg-gray-800 rounded-lg shadow p-4 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-apple-tertiary dark:text-gray-400">Total</p>
                  <p className="text-2xl font-bold text-apple-secondary dark:text-white">{stats?.total || 0}</p>
                </div>
                <BellIcon className="h-8 w-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-apple-surface dark:bg-gray-800 rounded-lg shadow p-4 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-apple-tertiary dark:text-gray-400">Unread</p>
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats?.unread || 0}</p>
                </div>
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              </div>
            </div>

            <div className="bg-apple-surface dark:bg-gray-800 rounded-lg shadow p-4 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-apple-tertiary dark:text-gray-400">Critical</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats?.byPriority?.critical || 0}</p>
                </div>
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-apple-surface dark:bg-gray-800 rounded-lg shadow p-4 mb-6 transition-colors">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'all'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-apple-secondary dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  All ({notifications?.length || 0})
                </button>
                <button
                  onClick={() => setFilter('unread')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'unread'
                      ? 'bg-yellow-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-apple-secondary dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  Unread ({stats?.unread || 0})
                </button>
                <button
                  onClick={() => setFilter('read')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'read'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-apple-secondary dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  Read ({(notifications?.length || 0) - (stats?.unread || 0)})
                </button>
              </div>

              <div className="flex items-center space-x-3">
                <Link
                  href="/notifications/settings"
                  className="inline-flex items-center px-4 py-2 bg-gray-200 dark:bg-gray-700 text-apple-secondary dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                >
                  <CogIcon className="h-4 w-4 mr-2" />
                  Settings
                </Link>
                <Link
                  href="/notifications/advanced"
                  className="inline-flex items-center px-4 py-2 bg-apple-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  <ChartBarIcon className="h-4 w-4 mr-2" />
                  Advanced
                </Link>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedNotifications.size > 0 && (
              <div className="mt-4 pt-4 border-t border-apple-border dark:border-gray-600 flex items-center justify-between">
                <div className="text-sm text-apple-secondary dark:text-gray-300">
                  {selectedNotifications.size} selected
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleBulkMarkRead}
                    disabled={bulkActionMutation.isPending}
                    className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-green-300 text-sm font-medium transition-colors"
                  >
                    <CheckIcon className="h-4 w-4 inline mr-1" />
                    {bulkActionMutation.isPending ? 'Processing...' : 'Mark Read'}
                  </button>
                  <button
                    onClick={handleBulkMarkUnread}
                    disabled={bulkActionMutation.isPending}
                    className="px-3 py-1 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:bg-yellow-300 text-sm font-medium transition-colors"
                  >
                    {bulkActionMutation.isPending ? 'Processing...' : 'Mark Unread'}
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    disabled={bulkActionMutation.isPending}
                    className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-red-300 text-sm font-medium transition-colors"
                  >
                    <TrashIcon className="h-4 w-4 inline mr-1" />
                    {bulkActionMutation.isPending ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notifications List */}
          <div className="space-y-3">
            {filteredNotifications.length === 0 ? (
              <div className="bg-apple-surface dark:bg-gray-800 rounded-lg shadow p-12 text-center transition-colors">
                <BellIcon className="h-12 w-12 mx-auto text-gray-400 dark:text-gray-500 mb-4" />
                <h3 className="text-lg font-medium text-apple-secondary dark:text-white mb-2">
                  No notifications
                </h3>
                <p className="text-apple-tertiary dark:text-gray-400">
                  {filter === 'unread'
                    ? "You're all caught up!"
                    : filter === 'read'
                    ? "No read notifications yet"
                    : "You don't have any notifications yet"}
                </p>
              </div>
            ) : (
              <>
                {filteredNotifications.length > 0 && (
                  <div className="flex items-center mb-2">
                    <label className="flex items-center space-x-2 text-sm text-apple-secondary dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedNotifications.size === filteredNotifications.length}
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-blue-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
                      />
                      <span>Select all</span>
                    </label>
                  </div>
                )}

                {paginatedNotifications.map((notification: any) => (
                  <div
                    key={notification.id}
                    className={`bg-apple-surface dark:bg-gray-800 rounded-lg shadow p-4 transition-colors border-l-4 ${getPriorityColor(notification.priority)} ${
                      !notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={selectedNotifications.has(notification.id)}
                        onChange={() => handleToggleSelect(notification.id)}
                        className="mt-1 w-4 h-4 text-blue-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
                        onClick={(e) => e.stopPropagation()}
                      />

                      <div className="mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-1">
                          <h3 className="text-sm font-semibold text-apple-secondary dark:text-white">
                            {notification.title}
                          </h3>
                          <div className="flex items-center space-x-2 ml-2">
                            {!notification.isRead ? (
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            ) : null}
                            <span className="text-xs text-apple-tertiary dark:text-gray-400 whitespace-nowrap">
                              {new Date(notification.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <p className="text-sm text-apple-tertiary dark:text-gray-300 mb-2">
                          {notification.message}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2 text-xs">
                            <span className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-apple-secondary dark:text-gray-300 rounded capitalize">
                              {notification.type.replace('_', ' ')}
                            </span>
                            <span className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-apple-secondary dark:text-gray-300 rounded capitalize">
                              {notification.priority}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2">
                            {notification.isRead ? (
                              <button
                                onClick={() => handleMarkAsUnread(notification.id)}
                                disabled={markAsUnreadMutation.isPending}
                                className="text-xs text-yellow-600 dark:text-yellow-400 hover:text-yellow-700 dark:hover:text-yellow-300 font-medium disabled:opacity-50"
                                title="Mark as unread"
                              >
                                {markAsUnreadMutation.isPending ? '...' : 'Mark Unread'}
                              </button>
                            ) : (
                              <button
                                onClick={() => handleMarkAsRead(notification.id)}
                                disabled={markAsReadMutation.isPending}
                                className="text-xs text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium disabled:opacity-50"
                                title="Mark as read"
                              >
                                <CheckIcon className="h-4 w-4 inline mr-1" />
                                {markAsReadMutation.isPending ? '...' : 'Mark Read'}
                              </button>
                            )}
                            <button
                              onClick={(e) => handleDelete(notification.id, e)}
                              disabled={deleteMutation.isPending}
                              className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium disabled:opacity-50"
                              title="Delete notification"
                            >
                              <TrashIcon className="h-4 w-4 inline mr-1" />
                              {deleteMutation.isPending ? '...' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
                className="mt-6"
              />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
