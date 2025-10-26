'use client'

import { useEffect } from 'react'
import { ExclamationTriangleIcon, ClockIcon } from '@heroicons/react/24/outline'

interface SessionWarningModalProps {
  isOpen: boolean
  timeRemaining: number // in milliseconds
  onExtendSession: () => void
  onLogoutNow: () => void
}

export default function SessionWarningModal({
  isOpen,
  timeRemaining,
  onExtendSession,
  onLogoutNow
}: SessionWarningModalProps) {
  // Convert milliseconds to minutes and seconds
  const minutes = Math.floor(timeRemaining / 60000)
  const seconds = Math.floor((timeRemaining % 60000) / 1000)

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md transform overflow-hidden rounded-lg bg-white dark:bg-gray-800 shadow-2xl transition-all">
          {/* Header with icon */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 px-6 py-4 border-b border-yellow-200 dark:border-yellow-800">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Session Timeout Warning
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">
                  Your session is about to expire
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            <div className="mb-6">
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                You've been inactive for a while. For your security, you'll be automatically logged out soon.
              </p>

              {/* Countdown Timer */}
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                <div className="flex items-center justify-center space-x-3">
                  <ClockIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums">
                      {minutes}:{seconds.toString().padStart(2, '0')}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      time remaining
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900 dark:text-blue-200">
                <strong>Tip:</strong> Click "Stay Logged In" to continue your session, or any activity on the page will reset the timer.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col-reverse sm:flex-row sm:justify-end space-y-3 space-y-reverse sm:space-y-0 sm:space-x-3">
            <button
              onClick={onLogoutNow}
              className="inline-flex justify-center rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Log Out Now
            </button>
            <button
              onClick={onExtendSession}
              className="inline-flex justify-center rounded-lg border border-transparent bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Stay Logged In
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
