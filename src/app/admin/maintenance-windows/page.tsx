'use client'

/**
 * Admin Maintenance Windows Page
 * Schedule and manage maintenance windows for services
 */

import React from 'react'
import BackButton from '@/components/navigation/BackButton'
import MaintenanceWindows from '@/components/admin/MaintenanceWindows'

export default function MaintenanceWindowsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <BackButton href="/admin" label="Back to Admin" variant="minimal" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Maintenance Windows
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Schedule and manage maintenance windows for your services
          </p>
        </div>

        {/* Maintenance Windows Component */}
        <MaintenanceWindows />
      </div>
    </div>
  )
}
