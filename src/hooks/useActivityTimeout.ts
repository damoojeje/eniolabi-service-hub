import { useEffect, useRef, useState, useCallback } from 'react'
import { signOut } from 'next-auth/react'

interface UseActivityTimeoutOptions {
  /**
   * Time of inactivity (in ms) before showing warning
   * Default: 10 minutes (600000ms)
   */
  inactivityTimeout?: number

  /**
   * Time (in ms) to show warning before auto-logout
   * Default: 5 minutes (300000ms)
   */
  warningTime?: number

  /**
   * Whether to enable the timeout
   * Default: true
   */
  enabled?: boolean
}

export function useActivityTimeout(options: UseActivityTimeoutOptions = {}) {
  const {
    inactivityTimeout = 10 * 60 * 1000, // 10 minutes
    warningTime = 5 * 60 * 1000, // 5 minutes
    enabled = true
  } = options

  const [showWarning, setShowWarning] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(warningTime)

  const warningTimerRef = useRef<NodeJS.Timeout | null>(null)
  const logoutTimerRef = useRef<NodeJS.Timeout | null>(null)
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastActivityRef = useRef<number>(Date.now())

  // Clear all timers
  const clearTimers = useCallback(() => {
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current)
      warningTimerRef.current = null
    }
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current)
      logoutTimerRef.current = null
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current)
      countdownIntervalRef.current = null
    }
  }, [])

  // Handle auto-logout
  const handleAutoLogout = useCallback(async () => {
    clearTimers()
    setShowWarning(false)

    // Sign out and redirect to login with message
    await signOut({
      callbackUrl: '/auth/signin?expired=true',
      redirect: true
    })
  }, [clearTimers])

  // Reset activity timer
  const resetTimer = useCallback(() => {
    if (!enabled) return

    lastActivityRef.current = Date.now()
    clearTimers()
    setShowWarning(false)
    setTimeRemaining(warningTime)

    // Set warning timer
    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true)
      setTimeRemaining(warningTime)

      // Start countdown
      countdownIntervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          const newTime = prev - 1000
          if (newTime <= 0) {
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current)
            }
            return 0
          }
          return newTime
        })
      }, 1000)

      // Set logout timer
      logoutTimerRef.current = setTimeout(() => {
        handleAutoLogout()
      }, warningTime)
    }, inactivityTimeout)
  }, [enabled, inactivityTimeout, warningTime, handleAutoLogout, clearTimers])

  // Handle user activity
  const handleActivity = useCallback(() => {
    const now = Date.now()
    const timeSinceLastActivity = now - lastActivityRef.current

    // Only reset if enough time has passed (debounce - 1 second)
    if (timeSinceLastActivity > 1000) {
      resetTimer()
    }
  }, [resetTimer])

  // Extend session (user clicked "Stay Logged In")
  const extendSession = useCallback(() => {
    resetTimer()
  }, [resetTimer])

  // Logout now (user clicked "Log Out Now")
  const logoutNow = useCallback(() => {
    handleAutoLogout()
  }, [handleAutoLogout])

  // Set up activity listeners
  useEffect(() => {
    if (!enabled) {
      clearTimers()
      return
    }

    // Events to track
    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click']

    // Add event listeners
    events.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true })
    })

    // Initial timer setup
    resetTimer()

    // Cleanup
    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity)
      })
      clearTimers()
    }
  }, [enabled, handleActivity, resetTimer, clearTimers])

  return {
    showWarning,
    timeRemaining,
    extendSession,
    logoutNow,
    isEnabled: enabled
  }
}
