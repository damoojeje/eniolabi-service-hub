import { Metadata } from 'next'
import { SystemSettings } from '@/features/system-settings/components/SystemSettings'
import { PageHeader } from '@/components/ui/PageHeader'
import { AdminLayout } from '@/components/layouts/AdminLayout'

export const metadata: Metadata = {
  title: 'System Settings | Eniolabi Service Hub',
  description: 'Configure system-wide settings and preferences',
}

export default function SystemSettingsPage() {
  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title="System Settings"
          description="Configure system-wide settings and preferences"
          backButton
        />
        
        <div className="mt-8">
          <SystemSettings />
        </div>
      </div>
    </AdminLayout>
  )
}