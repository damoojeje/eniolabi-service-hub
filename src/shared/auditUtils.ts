/**
 * Audit Logging Utilities
 * Track security-sensitive operations for compliance and forensics
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * Audit event types
 */
export enum AuditEventType {
  // Authentication events
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILURE = 'LOGIN_FAILURE',
  LOGOUT = 'LOGOUT',
  SESSION_EXPIRED = 'SESSION_EXPIRED',

  // 2FA events
  TWO_FACTOR_ENABLED = 'TWO_FACTOR_ENABLED',
  TWO_FACTOR_DISABLED = 'TWO_FACTOR_DISABLED',
  TWO_FACTOR_VERIFIED = 'TWO_FACTOR_VERIFIED',
  TWO_FACTOR_FAILED = 'TWO_FACTOR_FAILED',
  BACKUP_CODE_USED = 'BACKUP_CODE_USED',
  BACKUP_CODES_REGENERATED = 'BACKUP_CODES_REGENERATED',

  // User management events
  USER_CREATED = 'USER_CREATED',
  USER_UPDATED = 'USER_UPDATED',
  USER_DELETED = 'USER_DELETED',
  USER_ROLE_CHANGED = 'USER_ROLE_CHANGED',
  PASSWORD_CHANGED = 'PASSWORD_CHANGED',
  PASSWORD_RESET = 'PASSWORD_RESET',

  // Service management events
  SERVICE_CREATED = 'SERVICE_CREATED',
  SERVICE_UPDATED = 'SERVICE_UPDATED',
  SERVICE_DELETED = 'SERVICE_DELETED',
  SERVICE_STARTED = 'SERVICE_STARTED',
  SERVICE_STOPPED = 'SERVICE_STOPPED',
  SERVICE_RESTARTED = 'SERVICE_RESTARTED',

  // System events
  SYSTEM_SETTINGS_CHANGED = 'SYSTEM_SETTINGS_CHANGED',
  MAINTENANCE_MODE_ENABLED = 'MAINTENANCE_MODE_ENABLED',
  MAINTENANCE_MODE_DISABLED = 'MAINTENANCE_MODE_DISABLED',

  // Security events
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  UNAUTHORIZED_ACCESS_ATTEMPT = 'UNAUTHORIZED_ACCESS_ATTEMPT',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
}

/**
 * Audit event severity levels
 */
export enum AuditSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL',
}

/**
 * Audit log entry interface
 */
export interface AuditLog {
  eventType: AuditEventType
  severity: AuditSeverity
  userId?: string
  username?: string
  ipAddress?: string
  userAgent?: string
  resource?: string
  resourceId?: string
  action?: string
  details?: Record<string, any>
  success: boolean
  errorMessage?: string
  timestamp: Date
}

/**
 * Log an audit event
 * In production, this would write to a dedicated audit table or external service
 */
export async function logAuditEvent(event: Omit<AuditLog, 'timestamp'>): Promise<void> {
  const auditEntry = {
    ...event,
    timestamp: new Date(),
  }

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log('🔒 AUDIT LOG:', JSON.stringify(auditEntry, null, 2))
  }

  // TODO: In production, write to:
  // 1. Dedicated audit_logs table in database
  // 2. External logging service (e.g., CloudWatch, Datadog, Splunk)
  // 3. SIEM system for security monitoring

  // For now, we'll log critical security events to console
  if (event.severity === AuditSeverity.CRITICAL || event.severity === AuditSeverity.ERROR) {
    console.error('🚨 SECURITY EVENT:', {
      type: event.eventType,
      severity: event.severity,
      user: event.username || event.userId,
      ip: event.ipAddress,
      resource: event.resource,
      timestamp: auditEntry.timestamp.toISOString(),
    })
  }
}

/**
 * Helper functions for common audit events
 */
export const auditHelpers = {
  /**
   * Log successful login
   */
  logLogin: (userId: string, username: string, ipAddress?: string, userAgent?: string) => {
    return logAuditEvent({
      eventType: AuditEventType.LOGIN_SUCCESS,
      severity: AuditSeverity.INFO,
      userId,
      username,
      ipAddress,
      userAgent,
      action: 'login',
      success: true,
    })
  },

  /**
   * Log failed login attempt
   */
  logLoginFailure: (username: string, ipAddress?: string, userAgent?: string, reason?: string) => {
    return logAuditEvent({
      eventType: AuditEventType.LOGIN_FAILURE,
      severity: AuditSeverity.WARNING,
      username,
      ipAddress,
      userAgent,
      action: 'login',
      success: false,
      errorMessage: reason,
    })
  },

  /**
   * Log 2FA enabled
   */
  log2FAEnabled: (userId: string, username: string, ipAddress?: string) => {
    return logAuditEvent({
      eventType: AuditEventType.TWO_FACTOR_ENABLED,
      severity: AuditSeverity.INFO,
      userId,
      username,
      ipAddress,
      action: 'enable_2fa',
      success: true,
    })
  },

  /**
   * Log 2FA disabled
   */
  log2FADisabled: (userId: string, username: string, ipAddress?: string) => {
    return logAuditEvent({
      eventType: AuditEventType.TWO_FACTOR_DISABLED,
      severity: AuditSeverity.WARNING,
      userId,
      username,
      ipAddress,
      action: 'disable_2fa',
      success: true,
    })
  },

  /**
   * Log 2FA verification success
   */
  log2FAVerified: (userId: string, username: string, ipAddress?: string, usedBackupCode: boolean = false) => {
    return logAuditEvent({
      eventType: usedBackupCode ? AuditEventType.BACKUP_CODE_USED : AuditEventType.TWO_FACTOR_VERIFIED,
      severity: AuditSeverity.INFO,
      userId,
      username,
      ipAddress,
      action: '2fa_verify',
      success: true,
      details: { usedBackupCode },
    })
  },

  /**
   * Log 2FA verification failure
   */
  log2FAFailed: (userId: string, username: string, ipAddress?: string) => {
    return logAuditEvent({
      eventType: AuditEventType.TWO_FACTOR_FAILED,
      severity: AuditSeverity.WARNING,
      userId,
      username,
      ipAddress,
      action: '2fa_verify',
      success: false,
    })
  },

  /**
   * Log backup codes regenerated
   */
  logBackupCodesRegenerated: (userId: string, username: string, ipAddress?: string) => {
    return logAuditEvent({
      eventType: AuditEventType.BACKUP_CODES_REGENERATED,
      severity: AuditSeverity.INFO,
      userId,
      username,
      ipAddress,
      action: 'regenerate_backup_codes',
      success: true,
    })
  },

  /**
   * Log user role change
   */
  logRoleChange: (
    actorId: string,
    actorUsername: string,
    targetUserId: string,
    targetUsername: string,
    oldRole: string,
    newRole: string,
    ipAddress?: string
  ) => {
    return logAuditEvent({
      eventType: AuditEventType.USER_ROLE_CHANGED,
      severity: AuditSeverity.WARNING,
      userId: actorId,
      username: actorUsername,
      ipAddress,
      resource: 'user',
      resourceId: targetUserId,
      action: 'change_role',
      success: true,
      details: {
        targetUsername,
        oldRole,
        newRole,
      },
    })
  },

  /**
   * Log user deletion
   */
  logUserDeletion: (
    actorId: string,
    actorUsername: string,
    targetUserId: string,
    targetUsername: string,
    ipAddress?: string
  ) => {
    return logAuditEvent({
      eventType: AuditEventType.USER_DELETED,
      severity: AuditSeverity.WARNING,
      userId: actorId,
      username: actorUsername,
      ipAddress,
      resource: 'user',
      resourceId: targetUserId,
      action: 'delete_user',
      success: true,
      details: { targetUsername },
    })
  },

  /**
   * Log password change
   */
  logPasswordChange: (userId: string, username: string, ipAddress?: string) => {
    return logAuditEvent({
      eventType: AuditEventType.PASSWORD_CHANGED,
      severity: AuditSeverity.INFO,
      userId,
      username,
      ipAddress,
      action: 'change_password',
      success: true,
    })
  },

  /**
   * Log unauthorized access attempt
   */
  logUnauthorizedAccess: (
    userId: string | undefined,
    username: string | undefined,
    resource: string,
    action: string,
    ipAddress?: string
  ) => {
    return logAuditEvent({
      eventType: AuditEventType.UNAUTHORIZED_ACCESS_ATTEMPT,
      severity: AuditSeverity.ERROR,
      userId,
      username,
      ipAddress,
      resource,
      action,
      success: false,
    })
  },

  /**
   * Log rate limit exceeded
   */
  logRateLimitExceeded: (identifier: string, endpoint: string, ipAddress?: string) => {
    return logAuditEvent({
      eventType: AuditEventType.RATE_LIMIT_EXCEEDED,
      severity: AuditSeverity.WARNING,
      username: identifier,
      ipAddress,
      resource: endpoint,
      action: 'api_request',
      success: false,
    })
  },

  /**
   * Log system settings change
   */
  logSystemSettingsChange: (
    userId: string,
    username: string,
    setting: string,
    oldValue: any,
    newValue: any,
    ipAddress?: string
  ) => {
    return logAuditEvent({
      eventType: AuditEventType.SYSTEM_SETTINGS_CHANGED,
      severity: AuditSeverity.WARNING,
      userId,
      username,
      ipAddress,
      resource: 'system_settings',
      action: 'update_setting',
      success: true,
      details: {
        setting,
        oldValue,
        newValue,
      },
    })
  },
}

/**
 * Get client IP address from request headers
 */
export function getClientIP(headers: Headers): string | undefined {
  return (
    headers.get('x-forwarded-for')?.split(',')[0] ||
    headers.get('x-real-ip') ||
    headers.get('cf-connecting-ip') ||
    undefined
  )
}

/**
 * Get user agent from request headers
 */
export function getUserAgent(headers: Headers): string | undefined {
  return headers.get('user-agent') || undefined
}
