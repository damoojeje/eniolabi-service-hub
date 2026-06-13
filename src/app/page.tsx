'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import AppleClock from '@/components/ui/AppleClock'
import RequestAccessBanner from '@/components/landing/RequestAccessBanner'
import RequestAccessForm from '@/components/landing/RequestAccessForm'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [showRequestForm, setShowRequestForm] = useState(false)

  useEffect(() => {
    if (status === 'loading') return

    if (session?.user) {
      // User is logged in, redirect to dashboard
      router.push('/dashboard')
    }
  }, [session, status, router])

  // Show loading state while checking authentication
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center transition-colors duration-300">
        <div className="text-center animate-fade-in">
          <div className="mb-6">
            <AppleClock size="large" />
          </div>
          <div className="inline-flex items-center px-6 py-3 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#007AFF] mr-3"></div>
            <span className="text-gray-700 dark:text-gray-300 font-medium">Loading...</span>
          </div>
        </div>
      </div>
    )
  }

  // Show landing page for unauthenticated users
  return (
    <div>
      <RequestAccessBanner
        onRequestAccess={() => setShowRequestForm(true)}
        onSignIn={() => router.push('/auth/signin')}
      />

      {/* Request Access Form Modal */}
      <RequestAccessForm
        isOpen={showRequestForm}
        onClose={() => setShowRequestForm(false)}
      />
    </div>
  )
}
