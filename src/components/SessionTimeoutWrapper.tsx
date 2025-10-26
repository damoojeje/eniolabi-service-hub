'use client'

import { useSession } from 'next-auth/react'
import { useActivityTimeout } from '@/hooks/useActivityTimeout'
import SessionWarningModal from './SessionWarningModal'

interface SessionTimeoutWrapperProps {
  children: React.ReactNode
}

export default function SessionTimeoutWrapper({ children }: SessionTimeoutWrapperProps) {
  const { data: session, status } = useSession()

  // Only enable timeout for authenticated users
  const isAuthenticated = status === 'authenticated' && !!session

  const {
    showWarning,
    timeRemaining,
    extendSession,
    logoutNow
  } = useActivityTimeout({
    enabled: isAuthenticated,
    inactivityTimeout: 10 * 60 * 1000, // 10 minutes of inactivity
    warningTime: 5 * 60 * 1000 // 5 minutes warning
  })

  return (
    <>
      {children}

      {/* Session Warning Modal */}
      <SessionWarningModal
        isOpen={showWarning}
        timeRemaining={timeRemaining}
        onExtendSession={extendSession}
        onLogoutNow={logoutNow}
      />
    </>
  )
}
