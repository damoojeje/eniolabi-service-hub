import { z } from 'zod'
import { createTRPCRouter, protectedProcedure, adminProcedure } from '../trpc'
import { TRPCError } from '@trpc/server'

export const auditLogsRouter = createTRPCRouter({
  // Get all audit logs (admin only)
  getAll: adminProcedure
    .input(z.object({
      limit: z.number().min(1).max(1000).default(100),
      filter: z.enum(['login', 'security', 'profile', 'permissions']).optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      const { limit = 100, filter } = input || {}

      let whereClause: any = {}

      if (filter) {
        switch (filter) {
          case 'login':
            whereClause = {
              action: {
                in: ['LOGIN', 'LOGOUT', 'LOGIN_FAILED']
              }
            }
            break
          case 'security':
            whereClause = {
              action: {
                in: ['TWO_FACTOR_ENABLED', 'TWO_FACTOR_DISABLED', 'PASSWORD_CHANGE', 'PASSWORD_CHANGE_FAILED', 'SESSION_TERMINATED']
              }
            }
            break
          case 'profile':
            whereClause = {
              action: 'PROFILE_UPDATE'
            }
            break
          case 'permissions':
            whereClause = {
              action: 'PERMISSION_CHANGE'
            }
            break
        }
      }

      const logs = await ctx.db.auditLog.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              role: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: limit
      })

      return logs
    }),

  // Get audit logs for a specific user
  getUserLogs: protectedProcedure
    .input(z.object({
      userId: z.string().optional(), // If not provided, use current user
      limit: z.number().min(1).max(100).default(50),
    }))
    .query(async ({ ctx, input }) => {
      const userId = input.userId || ctx.session.user.id

      // Only allow users to see their own logs unless they're admin
      if (userId !== ctx.session.user.id && ctx.session.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only view your own audit logs'
        })
      }

      const logs = await ctx.db.auditLog.findMany({
        where: {
          userId
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: input.limit
      })

      return logs
    }),

  // Create audit log entry
  create: protectedProcedure
    .input(z.object({
      action: z.enum([
        'LOGIN',
        'LOGOUT',
        'LOGIN_FAILED',
        'PASSWORD_CHANGE',
        'PASSWORD_CHANGE_FAILED',
        'PROFILE_UPDATE',
        'TWO_FACTOR_ENABLED',
        'TWO_FACTOR_DISABLED',
        'SESSION_TERMINATED',
        'PERMISSION_CHANGE'
      ]),
      details: z.string().optional(),
      ipAddress: z.string().optional(),
      userAgent: z.string().optional(),
      success: z.boolean().default(true),
      metadata: z.any().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const log = await ctx.db.auditLog.create({
        data: {
          userId: ctx.session.user.id,
          action: input.action,
          details: input.details,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent,
          success: input.success,
          metadata: input.metadata,
        }
      })

      return log
    }),

  // Get statistics
  getStats: adminProcedure
    .query(async ({ ctx }) => {
      const [
        totalLogs,
        successfulLogs,
        failedLogs,
        loginAttempts,
        failedLogins,
        uniqueUsers
      ] = await Promise.all([
        ctx.db.auditLog.count(),
        ctx.db.auditLog.count({ where: { success: true } }),
        ctx.db.auditLog.count({ where: { success: false } }),
        ctx.db.auditLog.count({ where: { action: { in: ['LOGIN', 'LOGIN_FAILED'] } } }),
        ctx.db.auditLog.count({ where: { action: 'LOGIN_FAILED' } }),
        ctx.db.auditLog.findMany({
          select: { userId: true },
          distinct: ['userId']
        })
      ])

      return {
        totalLogs,
        successfulLogs,
        failedLogs,
        loginAttempts,
        failedLogins,
        uniqueUsers: uniqueUsers.length
      }
    }),
})
