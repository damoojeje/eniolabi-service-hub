'use client'

import React from 'react'
import { useAdmin } from '@/contexts/AdminContext'
import { useSession } from 'next-auth/react'
import { useTheme } from '@/contexts/ThemeContext'
import {
  XMarkIcon,
  CogIcon,
  ChartBarIcon,
  ServerIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  BellIcon,
  UserGroupIcon,
  WrenchScrewdriverIcon,
  SignalIcon,
} from '@heroicons/react/24/outline'
import IncidentManagement from './admin/IncidentManagement'
import MaintenanceWindows from './admin/MaintenanceWindows'
import ReportGeneration from './admin/ReportGeneration'

export default function AdminPanel() {
  const { isOpen, activeSection, setActiveSection, closePanel } = useAdmin()
  const { data: session } = useSession()
  const { theme } = useTheme()
  const isDarkMode = theme === 'dark'

  // Only show to admin users
  if (!session || session.user.role !== 'ADMIN') {
    return null
  }

  if (!isOpen) {
    return null
  }

  const menuItems = [
    {
      category: 'Incident & Health',
      items: [
        { id: 'incidents', label: 'Active Incidents', icon: ExclamationTriangleIcon },
        { id: 'maintenance', label: 'Maintenance', icon: WrenchScrewdriverIcon },
      ]
    },
    {
      category: 'Analytics & Reports',
      items: [
        { id: 'reports', label: 'Generate Reports', icon: DocumentTextIcon },
      ]
    }
  ]

  const renderContent = () => {
    switch (activeSection) {
      case 'incidents':
        return <IncidentManagement />
      case 'maintenance':
        return <MaintenanceWindows />
      case 'reports':
        return <ReportGeneration />
      default:
        return (
          <div className="p-6">
            <h2 className={`text-2xl font-bold mb-4 transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Admin Control Panel
            </h2>
            <p className={`mb-6 transition-colors duration-300 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Select a section from the sidebar to manage your system.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.flatMap(category => category.items).map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id as any)}
                  className={`p-4 rounded-lg shadow-sm border hover:shadow-md transition-all duration-300 text-left ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' 
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className={`w-6 h-6 mb-2 transition-colors duration-300 ${
                    isDarkMode ? 'text-blue-400' : 'text-blue-600'
                  }`} />
                  <div className={`font-medium transition-colors duration-300 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>{item.label}</div>
                </button>
              ))}
            </div>
          </div>
        )
    }
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex">
      {/* Sidebar */}
      <div className={`w-80 shadow-xl overflow-y-auto transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-900' : 'bg-white'
      }`}>
        <div className={`p-4 border-b flex items-center justify-between transition-colors duration-300 ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <h2 className={`text-lg font-semibold transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            🛠️ Admin Panel
          </h2>
          <button
            onClick={closePanel}
            className={`p-2 rounded-lg transition-colors duration-300 ${
              isDarkMode 
                ? 'hover:bg-gray-800 text-gray-400 hover:text-gray-300' 
                : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'
            }`}
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-6">
          {menuItems.map(category => (
            <div key={category.category}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider mb-2 transition-colors duration-300 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {category.category}
              </h3>
              <div className="space-y-1">
                {category.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id as any)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      activeSection === item.id
                        ? isDarkMode
                          ? 'bg-blue-900/20 text-blue-300'
                          : 'bg-blue-50 text-blue-700'
                        : isDarkMode
                          ? 'text-gray-300 hover:bg-gray-800'
                          : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className={`flex-1 overflow-y-auto transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        {renderContent()}
      </div>
    </div>
  )
}