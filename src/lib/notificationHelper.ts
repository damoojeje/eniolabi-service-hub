/**
 * Notification Helper
 * Utility functions for creating system notifications
 */

import { db } from '@/lib/db'

export interface NotificationData {
  userId: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  priority?: 'low' | 'medium' | 'high' | 'critical'
  data?: any
}

/**
 * Create a notification for a user
 */
export async function createNotification(data: NotificationData) {
  try {
    await db.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        priority: data.priority || 'normal',
        metadata: data.data || {},
        isRead: false,
      }
    })
    console.log('✅ Notification created successfully:', data.title)
  } catch (error) {
    console.error('❌ Failed to create notification:', error)
  }
}

/**
 * Create login notification
 */
export async function notifyLogin(params: {
  userId: string
  ipAddress: string
  userAgent: string
  success: boolean
}) {
  const { userId, ipAddress, userAgent, success } = params

  // Extract browser and OS from user agent
  const getBrowserInfo = (ua: string) => {
    if (ua.includes('Chrome')) return 'Chrome'
    if (ua.includes('Firefox')) return 'Firefox'
    if (ua.includes('Safari')) return 'Safari'
    if (ua.includes('Edge')) return 'Edge'
    return 'Unknown Browser'
  }

  const getOSInfo = (ua: string) => {
    if (ua.includes('Windows')) return 'Windows'
    if (ua.includes('Mac')) return 'macOS'
    if (ua.includes('Linux')) return 'Linux'
    if (ua.includes('Android')) return 'Android'
    if (ua.includes('iOS')) return 'iOS'
    return 'Unknown OS'
  }

  const browser = getBrowserInfo(userAgent)
  const os = getOSInfo(userAgent)
  const location = ipAddress !== 'unknown' ? ipAddress : 'Unknown location'

  if (success) {
    await createNotification({
      userId,
      type: 'info',
      title: 'New Login Detected',
      message: `You logged in from ${browser} on ${os}. IP: ${location}`,
      priority: 'high',
      data: {
        ipAddress,
        userAgent,
        browser,
        os,
        timestamp: new Date().toISOString()
      }
    })
  } else {
    await createNotification({
      userId,
      type: 'warning',
      title: 'Failed Login Attempt',
      message: `Failed login attempt from ${browser} on ${os}. IP: ${location}`,
      priority: 'high',
      data: {
        ipAddress,
        userAgent,
        browser,
        os,
        timestamp: new Date().toISOString()
      }
    })
  }
}

/**
 * Create profile update notification
 */
export async function notifyProfileUpdate(params: {
  userId: string
  changes: string[]
  ipAddress?: string
}) {
  const { userId, changes, ipAddress } = params

  await createNotification({
    userId,
    type: 'success',
    title: 'Profile Updated',
    message: `Your profile was successfully updated. Changes: ${changes.join(', ')}`,
    priority: 'medium',
    data: {
      changes,
      ipAddress: ipAddress || 'unknown',
      timestamp: new Date().toISOString()
    }
  })
}

/**
 * Create password change notification
 */
export async function notifyPasswordChange(params: {
  userId: string
  ipAddress?: string
}) {
  const { userId, ipAddress } = params

  await createNotification({
    userId,
    type: 'warning',
    title: 'Password Changed',
    message: `Your password was successfully changed. If this wasn't you, please contact support immediately.`,
    priority: 'high',
    data: {
      ipAddress: ipAddress || 'unknown',
      timestamp: new Date().toISOString()
    }
  })
}

/**
 * Create 2FA status change notification
 */
export async function notify2FAChange(params: {
  userId: string
  enabled: boolean
  ipAddress?: string
}) {
  const { userId, enabled, ipAddress } = params

  await createNotification({
    userId,
    type: enabled ? 'success' : 'warning',
    title: enabled ? 'Two-Factor Authentication Enabled' : 'Two-Factor Authentication Disabled',
    message: enabled
      ? 'Two-factor authentication has been successfully enabled on your account.'
      : 'Two-factor authentication has been disabled. Your account security may be reduced.',
    priority: 'high',
    data: {
      enabled,
      ipAddress: ipAddress || 'unknown',
      timestamp: new Date().toISOString()
    }
  })
}

/**
 * Create session terminated notification
 */
export async function notifySessionTerminated(params: {
  userId: string
  reason: string
  ipAddress?: string
}) {
  const { userId, reason, ipAddress } = params

  await createNotification({
    userId,
    type: 'warning',
    title: 'Session Terminated',
    message: `Your session was terminated: ${reason}`,
    priority: 'high',
    data: {
      reason,
      ipAddress: ipAddress || 'unknown',
      timestamp: new Date().toISOString()
    }
  })
}
