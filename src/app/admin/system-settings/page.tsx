import { Metadata } from 'next'
import { SystemSettings } from '@/features/system-settings/components/SystemSettings'
import BackButton from '@/components/navigation/BackButton'

export const metadata: Metadata = {
  title: 'System Settings | Eniolabi Service Hub',
  description: 'Configure system-wide settings and preferences',
}

export default function SystemSettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <BackButton href="/admin" label="Back to Admin Dashboard" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              System Settings
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Configure system-wide settings and preferences
            </p>
          </div>
        </div>

        <SystemSettings />
      </div>
    </div>
  )
}