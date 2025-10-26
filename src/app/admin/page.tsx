'use client'

import React from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc'
import { useTheme } from '@/contexts/ThemeContext'
import Link from 'next/link'
import {
  CogIcon,
  ServerIcon,
  UsersIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  WrenchScrewdriverIcon,
  BellIcon,
  ArrowsRightLeftIcon,
  DocumentTextIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline'
import BackButton from '@/components/navigation/BackButton'

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { theme } = useTheme()
  const isDarkMode = theme === 'dark'

  // tRPC queries for dashboard stats
  const { data: services, isLoading: servicesLoading } = trpc.services.getAll.useQuery()
  const { data: users, isLoading: usersLoading } = trpc.users.getAll.useQuery()
  const { data: systemStats, isLoading: statsLoading } = trpc.services.getSystemStats.useQuery()
  const { data: systemSettings, isLoading: settingsLoading } = trpc.systemSettings.get.useQuery()

  // Calculate actual counts from data
  const totalServices = Array.isArray(services) ? services.length : 0
  const onlineServices = Array.isArray(services)
    ? services.filter(s => s.currentStatus?.status === 'ONLINE').length
    : 0
  const totalUsers = Array.isArray(users) ? users.length : 0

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

  // Quick action cards for navigation
  const quickActions = [
    {
      title: 'Service Health',
      description: 'Monitor service status and health',
      href: '/admin/health',
      icon: ShieldCheckIcon,
      color: 'blue'
    },
    {
      title: 'Services Config',
      description: 'Configure and manage services',
      href: '/admin/services-config',
      icon: ServerIcon,
      color: 'purple'
    },
    {
      title: 'User Management',
      description: 'Manage users and permissions',
      href: '/admin/users',
      icon: UsersIcon,
      color: 'green'
    },
    {
      title: 'Analytics',
      description: 'View system analytics and reports',
      href: '/admin/analytics',
      icon: ChartBarIcon,
      color: 'indigo'
    },
    {
      title: 'Incidents',
      description: 'Track and manage incidents',
      href: '/admin/incidents',
      icon: ExclamationTriangleIcon,
      color: 'red'
    },
    {
      title: 'Maintenance Windows',
      description: 'Schedule maintenance periods',
      href: '/admin/maintenance-windows',
      icon: WrenchScrewdriverIcon,
      color: 'orange'
    },
    {
      title: 'Notifications',
      description: 'Manage system notifications',
      href: '/admin/notifications',
      icon: BellIcon,
      color: 'pink'
    },
    {
      title: 'System Settings',
      description: 'Configure system settings',
      href: '/admin/system-settings',
      icon: CogIcon,
      color: 'gray'
    }
  ]

  const getColorClasses = (color: string, isDark: boolean) => {
    const colors: Record<string, { bg: string, bgDark: string, text: string, textDark: string, hover: string, hoverDark: string }> = {
      blue: { bg: 'bg-blue-50', bgDark: 'bg-blue-900/20', text: 'text-blue-700', textDark: 'text-blue-300', hover: 'hover:bg-blue-100', hoverDark: 'hover:bg-blue-900/30' },
      purple: { bg: 'bg-purple-50', bgDark: 'bg-purple-900/20', text: 'text-purple-700', textDark: 'text-purple-300', hover: 'hover:bg-purple-100', hoverDark: 'hover:bg-purple-900/30' },
      green: { bg: 'bg-green-50', bgDark: 'bg-green-900/20', text: 'text-green-700', textDark: 'text-green-300', hover: 'hover:bg-green-100', hoverDark: 'hover:bg-green-900/30' },
      indigo: { bg: 'bg-indigo-50', bgDark: 'bg-indigo-900/20', text: 'text-indigo-700', textDark: 'text-indigo-300', hover: 'hover:bg-indigo-100', hoverDark: 'hover:bg-indigo-900/30' },
      red: { bg: 'bg-red-50', bgDark: 'bg-red-900/20', text: 'text-red-700', textDark: 'text-red-300', hover: 'hover:bg-red-100', hoverDark: 'hover:bg-red-900/30' },
      orange: { bg: 'bg-orange-50', bgDark: 'bg-orange-900/20', text: 'text-orange-700', textDark: 'text-orange-300', hover: 'hover:bg-orange-100', hoverDark: 'hover:bg-orange-900/30' },
      pink: { bg: 'bg-pink-50', bgDark: 'bg-pink-900/20', text: 'text-pink-700', textDark: 'text-pink-300', hover: 'hover:bg-pink-100', hoverDark: 'hover:bg-pink-900/30' },
      gray: { bg: 'bg-gray-50', bgDark: 'bg-gray-700', text: 'text-gray-700', textDark: 'text-gray-300', hover: 'hover:bg-gray-100', hoverDark: 'hover:bg-gray-600' }
    }
    const c = colors[color]
    return {
      bg: isDark ? c.bgDark : c.bg,
      text: isDark ? c.textDark : c.text,
      hover: isDark ? c.hoverDark : c.hover
    }
  }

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
            <BackButton href="/dashboard" label="Back to Dashboard" />
          </div>
          <div>
            <h1 className={`text-3xl font-bold transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>Admin Dashboard</h1>
            <p className={`text-sm mt-1 transition-colors duration-300 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>Welcome back, {session.user.username} · System overview and quick actions</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* System Stats Overview */}
        <div className="mb-10">
          <h2 className={`text-xl font-semibold mb-6 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>System Overview</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Services */}
            <div className={`rounded-lg shadow-sm border p-6 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium uppercase tracking-wider transition-colors duration-300 ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>Total Services</p>
                  <p className={`text-3xl font-bold mt-2 transition-colors duration-300 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    {servicesLoading ? (
                      <span className="animate-pulse">...</span>
                    ) : (
                      totalServices
                    )}
                  </p>
                </div>
                <ServerIcon className={`h-10 w-10 transition-colors duration-300 ${
                  isDarkMode ? 'text-blue-400' : 'text-blue-600'
                }`} />
              </div>
            </div>

            {/* Online Services */}
            <div className={`rounded-lg shadow-sm border p-6 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium uppercase tracking-wider transition-colors duration-300 ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>Online Services</p>
                  <p className={`text-3xl font-bold mt-2 transition-colors duration-300 ${
                    isDarkMode ? 'text-green-400' : 'text-green-600'
                  }`}>
                    {servicesLoading ? (
                      <span className="animate-pulse">...</span>
                    ) : (
                      `${onlineServices}/${totalServices}`
                    )}
                  </p>
                </div>
                <ShieldCheckIcon className={`h-10 w-10 transition-colors duration-300 ${
                  isDarkMode ? 'text-green-400' : 'text-green-600'
                }`} />
              </div>
            </div>

            {/* Total Users */}
            <div className={`rounded-lg shadow-sm border p-6 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium uppercase tracking-wider transition-colors duration-300 ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>Total Users</p>
                  <p className={`text-3xl font-bold mt-2 transition-colors duration-300 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    {usersLoading ? (
                      <span className="animate-pulse">...</span>
                    ) : (
                      totalUsers
                    )}
                  </p>
                </div>
                <UsersIcon className={`h-10 w-10 transition-colors duration-300 ${
                  isDarkMode ? 'text-purple-400' : 'text-purple-600'
                }`} />
              </div>
            </div>

            {/* System Status */}
            <div className={`rounded-lg shadow-sm border p-6 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium uppercase tracking-wider transition-colors duration-300 ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>System Status</p>
                  <p className={`text-xl font-semibold mt-2 transition-colors duration-300 ${
                    settingsLoading
                      ? isDarkMode ? 'text-gray-400' : 'text-gray-600'
                      : systemSettings?.maintenanceMode
                      ? isDarkMode ? 'text-yellow-400' : 'text-yellow-600'
                      : isDarkMode ? 'text-green-400' : 'text-green-600'
                  }`}>
                    {settingsLoading ? (
                      <span className="animate-pulse">Loading...</span>
                    ) : (
                      systemSettings?.maintenanceMode ? 'Maintenance' : 'Operational'
                    )}
                  </p>
                </div>
                <CogIcon className={`h-10 w-10 transition-colors duration-300 ${
                  settingsLoading
                    ? isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    : systemSettings?.maintenanceMode
                    ? isDarkMode ? 'text-yellow-400' : 'text-yellow-600'
                    : isDarkMode ? 'text-green-400' : 'text-green-600'
                }`} />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className={`text-xl font-semibold mb-6 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>Quick Actions</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action) => {
              const Icon = action.icon
              const colorClasses = getColorClasses(action.color, isDarkMode)

              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className={`group rounded-lg shadow-sm border p-6 transition-all duration-300 ${
                    isDarkMode
                      ? 'bg-gray-800 border-gray-700 hover:border-gray-600'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  } ${colorClasses.hover} hover:shadow-md`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg transition-colors duration-300 ${colorClasses.bg}`}>
                      <Icon className={`h-6 w-6 transition-colors duration-300 ${colorClasses.text}`} />
                    </div>
                    <ArrowRightIcon className={`h-5 w-5 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1 ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-500'
                    }`} />
                  </div>

                  <h3 className={`text-lg font-semibold mb-2 transition-colors duration-300 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>{action.title}</h3>

                  <p className={`text-sm transition-colors duration-300 ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}>{action.description}</p>
                </Link>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
