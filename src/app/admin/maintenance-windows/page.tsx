'use client'

/**
 * Admin Maintenance Windows Page
 * Schedule and manage maintenance windows for services
 */

import React from 'react'
import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import MaintenanceWindows from '@/components/admin/MaintenanceWindows'

export default function MaintenanceWindowsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin"
            className="inline-flex items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors duration-200 mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to Admin
          </Link>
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
