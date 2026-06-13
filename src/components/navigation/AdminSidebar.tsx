'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from '@/contexts/ThemeContext'
import {
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  ServerIcon,
  UsersIcon,
  ChartBarIcon,
  CogIcon,
  BellIcon,
  ShieldCheckIcon,
  WrenchScrewdriverIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  CubeIcon,
  ArrowsRightLeftIcon,
  ClockIcon,
  BookOpenIcon,
  UserPlusIcon
} from '@heroicons/react/24/outline'
import { api } from '@/lib/trpc'

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<any>
  badge?: number
}

interface NavSection {
  title: string
  items: NavItem[]
}

interface AdminSidebarProps {
  className?: string
}

export default function AdminSidebar({ className = '' }: AdminSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pathname = usePathname()
  const { theme } = useTheme()
  const isDarkMode = theme === 'dark'

  // Fetch pending account requests count (only for admin users)
  const { data: requestsData } = api.accountRequests.getRequests.useQuery(
    { status: 'pending', limit: 100, offset: 0 },
    {
      refetchInterval: 30000, // Refetch every 30 seconds
      retry: false, // Don't retry on error
      enabled: pathname.startsWith('/admin') // Only fetch when on admin pages
    }
  )
  const pendingRequestsCount = requestsData?.total || 0

  // Close mobile menu when clicking a link
  const handleLinkClick = () => {
    setIsMobileOpen(false)
  }

  const navSections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        { name: 'Dashboard', href: '/admin', icon: HomeIcon },
        { name: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon },
      ]
    },
    {
      title: 'Monitoring',
      items: [
        { name: 'Service Health', href: '/admin/health', icon: ShieldCheckIcon },
        { name: 'Incidents', href: '/admin/incidents', icon: ExclamationTriangleIcon },
      ]
    },
    {
      title: 'Services',
      items: [
        { name: 'Services Config', href: '/admin/services-config', icon: ServerIcon },
        { name: 'Maintenance Windows', href: '/admin/maintenance-windows', icon: WrenchScrewdriverIcon },
        { name: 'Dependencies', href: '/admin/dependencies', icon: ArrowsRightLeftIcon },
      ]
    },
    {
      title: 'Users & Access',
      items: [
        { name: 'User Management', href: '/admin/users', icon: UsersIcon },
        { name: 'User Analytics', href: '/admin/users/analytics', icon: ChartBarIcon },
        {
          name: 'Account Requests',
          href: '/admin/account-requests',
          icon: UserPlusIcon,
          badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined
        },
      ]
    },
    {
      title: 'System',
      items: [
        { name: 'System Settings', href: '/admin/system-settings', icon: CogIcon },
        { name: 'Notifications', href: '/admin/notifications', icon: BellIcon },
        { name: 'Audit Logs', href: '/admin/audit-logs', icon: BookOpenIcon },
        { name: 'API Documentation', href: '/admin/api-docs', icon: DocumentTextIcon },
      ]
    }
  ]

  const isActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin'
    }
    return pathname.startsWith(href)
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`flex items-center justify-between p-4 border-b transition-colors duration-300 ${
        isDarkMode ? 'border-gray-700' : 'border-gray-200'
      }`}>
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <CubeIcon className={`h-6 w-6 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
            <h2 className={`text-lg font-bold transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>Admin Panel</h2>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-1.5 rounded-md transition-colors duration-300 ${
            isDarkMode
              ? 'hover:bg-gray-700 text-gray-400 hover:text-white'
              : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
          }`}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <Bars3Icon className="h-5 w-5" />
          ) : (
            <XMarkIcon className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {navSections.map((section) => (
          <div key={section.title}>
            {!isCollapsed && (
              <h3 className={`text-xs font-semibold uppercase tracking-wider mb-2 px-3 transition-colors duration-300 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {section.title}
              </h3>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = isActive(item.href)

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                      active
                        ? isDarkMode
                          ? 'bg-blue-900/20 text-blue-300'
                          : 'bg-blue-50 text-blue-700'
                        : isDarkMode
                          ? 'text-gray-400 hover:bg-gray-700 hover:text-white'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                    title={isCollapsed ? item.name : undefined}
                  >
                    <Icon className={`h-5 w-5 flex-shrink-0 ${active ? '' : 'opacity-75'}`} />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-sm font-medium truncate">{item.name}</span>
                        {item.badge && (
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            active
                              ? isDarkMode
                                ? 'bg-blue-800 text-blue-200'
                                : 'bg-blue-200 text-blue-800'
                              : isDarkMode
                                ? 'bg-gray-700 text-gray-300'
                                : 'bg-gray-200 text-gray-700'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <div className={`p-4 border-t transition-colors duration-300 ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className={`text-xs transition-colors duration-300 ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <p className="font-medium mb-1">Admin Access</p>
            <p>Manage your system</p>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${
          isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        } border-r ${className}`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className={`lg:hidden fixed top-4 left-4 z-40 p-2 rounded-lg transition-colors duration-300 ${
          isDarkMode
            ? 'bg-gray-800 text-white hover:bg-gray-700'
            : 'bg-white text-gray-900 hover:bg-gray-100'
        } shadow-lg`}
        aria-label="Open sidebar"
      >
        <Bars3Icon className="h-6 w-6" />
      </button>

      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50"
          onClick={() => setIsMobileOpen(false)}
        >
          <aside
            className={`fixed inset-y-0 left-0 w-64 transition-colors duration-300 ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            } shadow-xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  )
}
