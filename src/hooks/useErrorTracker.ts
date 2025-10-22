'use client'

import { useNotifications } from '@/contexts/NotificationContext'

export function useErrorTracker() {
  const { addToast } = useNotifications()

  const track = (error: unknown, context?: string) => {
    console.error('Error:', error)

    const message = error instanceof Error ? error.message : 'An unexpected error occurred'
    const title = context || 'Error'

    addToast({
      type: 'error',
      title,
      message,
      duration: 5000
    })

    // Here you could also send the error to an error tracking service
    // like Sentry, LogRocket, etc.
  }

  return { track }
}
