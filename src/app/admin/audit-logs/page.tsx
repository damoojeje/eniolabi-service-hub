'use client'

import React, { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc'
import { useTheme } from '@/contexts/ThemeContext'
import BackButton from '@/components/navigation/BackButton'
import Pagination from '@/components/ui/Pagination'
import {
  ShieldCheckIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  ClockIcon,
  UserIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'

type FilterType = 'all' | 'login' | 'security' | 'profile' | 'permissions'

const ITEMS_PER_PAGE = 20

export default function AuditLogsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { theme } = useTheme()
  const isDarkMode = theme === 'dark'

  const [filterType, setFilterType] = useState<FilterType>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('week')
  const [currentPage, setCurrentPage] = useState(1)

  // tRPC query for audit logs
  const { data: auditLogs, isLoading, error: queryError } = trpc.auditLogs.getAll.useQuery({
    limit: 100,
    filter: filterType === 'all' ? undefined : filterType
  })

  // Redirect if not admin
  if (status === 'loading') {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-green-50'
      }`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!session || session.user.role !== 'ADMIN') {
    router.push('/dashboard')
    return null
  }

  const getActionColor = (action: string) => {
    if (action.includes('FAILED')) {
      return isDarkMode ? 'text-red-400' : 'text-red-600'
    }
    if (action.includes('LOGIN') || action.includes('ENABLED')) {
      return isDarkMode ? 'text-green-400' : 'text-green-600'
    }
    if (action.includes('LOGOUT') || action.includes('DISABLED') || action.includes('TERMINATED')) {
      return isDarkMode ? 'text-orange-400' : 'text-orange-600'
    }
    return isDarkMode ? 'text-blue-400' : 'text-blue-600'
  }

  const getActionIcon = (action: string, success: boolean) => {
    if (!success) {
      return <XCircleIcon className="h-5 w-5 text-red-500" />
    }
    return <CheckCircleIcon className="h-5 w-5 text-green-500" />
  }

  const filteredLogs = (auditLogs || []).filter(log => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        log.action.toLowerCase().includes(query) ||
        log.details?.toLowerCase().includes(query) ||
        log.user?.username?.toLowerCase().includes(query)
      )
    }
    return true
  })

  // Pagination logic
  const totalItems = filteredLogs.length
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedLogs = filteredLogs.slice(startIndex, endIndex)

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1)
  }, [filterType, searchQuery, dateRange])

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDarkMode
        ? 'bg-gray-900'
        : 'bg-gradient-to-br from-blue-50 via-white to-green-50'
    }`}>
      {/* Header */}
      <header className={`backdrop-blur-md border-b sticky top-0 z-10 transition-colors duration-300 ${
        isDarkMode
          ? 'bg-gray-800/80 border-gray-700'
          : 'bg-white/80 border-gray-200'
      }`}>
        <div className="container mx-auto px-6 py-4">
          <div className="mb-4">
            <BackButton href="/admin" label="Back to Admin Dashboard" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>Audit Logs</h1>
              <p className={`text-sm mt-1 transition-colors duration-300 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>System activity and security audit trail</p>
            </div>

            <button
              onClick={() => {
                // Export functionality
                const csv = 'Action,User,Details,IP Address,Status,Timestamp\n' +
                  filteredLogs.map(log =>
                    `"${log.action}","${log.user?.username || 'Unknown'}","${log.details || ''}","${log.ipAddress || ''}","${log.success ? 'Success' : 'Failed'}","${new Date(log.createdAt).toLocaleString()}"`
                  ).join('\n')

                const blob = new Blob([csv], { type: 'text/csv' })
                const url = window.URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                window.URL.revokeObjectURL(url)
              }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-300 ${
                isDarkMode
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <ArrowDownTrayIcon className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Filters and Search */}
        <div className={`rounded-lg border p-4 mb-6 transition-colors duration-300 ${
          isDarkMode
            ? 'bg-gray-800 border-gray-700'
            : 'bg-white border-gray-200'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search logs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 rounded-lg transition-colors duration-300 ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                } border focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setFilterType('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 ${
                  filterType === 'all'
                    ? isDarkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-600 text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType('login')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 ${
                  filterType === 'login'
                    ? isDarkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-600 text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setFilterType('security')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 ${
                  filterType === 'security'
                    ? isDarkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-600 text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Security
              </button>
              <button
                onClick={() => setFilterType('profile')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 ${
                  filterType === 'profile'
                    ? isDarkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-600 text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Profile
              </button>
            </div>
          </div>
        </div>

        {/* Error State */}
        {queryError && (
          <div className={`rounded-lg border p-6 mb-6 transition-colors duration-300 ${
            isDarkMode
              ? 'bg-red-900/20 border-red-800'
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center space-x-3">
              <XCircleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-red-400' : 'text-red-800'}`}>
                  Error Loading Audit Logs
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-red-300' : 'text-red-700'}`}>
                  {queryError.message}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Audit Logs Table */}
        <div className={`rounded-lg border overflow-hidden transition-colors duration-300 ${
          isDarkMode
            ? 'bg-gray-800 border-gray-700'
            : 'bg-white border-gray-200'
        }`}>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className={`transition-colors duration-300 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>Loading audit logs...</p>
            </div>
          ) : queryError ? (
            <div className="text-center py-12">
              <XCircleIcon className={`mx-auto h-16 w-16 mb-4 ${
                isDarkMode ? 'text-red-600' : 'text-red-400'
              }`} />
              <p className={`text-lg font-semibold mb-2 transition-colors duration-300 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>Failed to load audit logs</p>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkMode ? 'text-gray-500' : 'text-gray-500'
              }`}>Please check your connection or contact the administrator</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-12">
              <ShieldCheckIcon className={`mx-auto h-16 w-16 mb-4 ${
                isDarkMode ? 'text-gray-600' : 'text-gray-400'
              }`} />
              <p className={`text-lg font-semibold mb-2 transition-colors duration-300 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>No audit logs found</p>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkMode ? 'text-gray-500' : 'text-gray-500'
              }`}>
                {searchQuery || filterType !== 'all'
                  ? 'Try adjusting your filters or search query'
                  : 'Audit logs will appear here as users perform actions in the system'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className={`transition-colors duration-300 ${
                  isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
                }`}>
                  <tr>
                    <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      Status
                    </th>
                    <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      Action
                    </th>
                    <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      User
                    </th>
                    <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      Details
                    </th>
                    <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      IP Address
                    </th>
                    <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-500'
                    }`}>
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody className={`divide-y transition-colors duration-300 ${
                  isDarkMode
                    ? 'bg-gray-800 divide-gray-700'
                    : 'bg-white divide-gray-200'
                }`}>
                  {paginatedLogs.map((log: any) => (
                    <tr key={log.id} className={`transition-colors duration-300 ${
                      isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                    }`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getActionIcon(log.action, log.success)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${getActionColor(log.action)}`}>
                          {log.action.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <UserIcon className={`h-4 w-4 mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {log.user?.username || 'Unknown'}
                          </span>
                        </div>
                      </td>
                      <td className={`px-6 py-4 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {log.details || '-'}
                      </td>
                      <td className={`px-6 py-4 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {log.ipAddress || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <ClockIcon className={`h-4 w-4 mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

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

        {/* Summary Stats */}
        {filteredLogs.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className={`rounded-lg border p-4 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}>
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Total Events
              </p>
              <p className={`text-2xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {filteredLogs.length}
              </p>
            </div>
            <div className={`rounded-lg border p-4 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}>
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Successful
              </p>
              <p className={`text-2xl font-bold mt-2 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                {filteredLogs.filter(log => log.success).length}
              </p>
            </div>
            <div className={`rounded-lg border p-4 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}>
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Failed
              </p>
              <p className={`text-2xl font-bold mt-2 ${isDarkMode ? 'text-red-400' : 'text-red-600'}`}>
                {filteredLogs.filter(log => !log.success).length}
              </p>
            </div>
            <div className={`rounded-lg border p-4 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}>
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Unique Users
              </p>
              <p className={`text-2xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {new Set(filteredLogs.map(log => log.userId)).size}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
