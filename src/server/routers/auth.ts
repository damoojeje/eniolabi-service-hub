import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '../trpc'
import { TRPCError } from '@trpc/server'

export const authRouter = createTRPCRouter({
  // Get user's active sessions
  getSessions: protectedProcedure
    .query(async ({ ctx }) => {
      const sessions = await ctx.db.session.findMany({
        where: {
          userId: ctx.session.user.id,
          expires: {
            gt: new Date(), // Only active (not expired) sessions
          },
        },
        orderBy: {
          lastActivity: 'desc',
        },
      })

      return sessions.map(session => ({
        id: session.id,
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        city: session.city,
        country: session.country,
        lastActivity: session.lastActivity,
        createdAt: session.createdAt,
        expires: session.expires,
        isCurrent: session.sessionToken === ctx.session.sessionToken,
      }))
    }),

  // Terminate a specific session
  terminateSession: protectedProcedure
    .input(z.object({
      sessionId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify the session belongs to the user
      const session = await ctx.db.session.findUnique({
        where: { id: input.sessionId },
      })

      if (!session) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Session not found',
        })
      }

      if (session.userId !== ctx.session.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only terminate your own sessions',
        })
      }

      // Don't allow terminating current session via this endpoint
      if (session.sessionToken === ctx.session.sessionToken) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot terminate current session. Please log out instead.',
        })
      }

      // Delete the session
      await ctx.db.session.delete({
        where: { id: input.sessionId },
      })

      // Log the action
      await ctx.db.auditLog.create({
        data: {
          userId: ctx.session.user.id,
          action: 'SESSION_TERMINATED',
          details: `Terminated session from ${session.ipAddress || 'unknown IP'}`,
          ipAddress: ctx.headers?.['x-forwarded-for']?.toString() || ctx.headers?.['x-real-ip']?.toString() || 'unknown',
          userAgent: ctx.headers?.['user-agent']?.toString(),
          metadata: {
            terminatedSessionId: session.id,
          },
        },
      })

      return { success: true }
    }),

  // Get user's audit log (login history)
  getAuditLog: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).optional().default(50),
      offset: z.number().min(0).optional().default(0),
      actions: z.array(z.enum([
        'LOGIN',
        'LOGOUT',
        'LOGIN_FAILED',
        'PASSWORD_CHANGE',
        'PASSWORD_CHANGE_FAILED',
        'PROFILE_UPDATE',
        'TWO_FACTOR_ENABLED',
        'TWO_FACTOR_DISABLED',
        'SESSION_TERMINATED',
        'PERMISSION_CHANGE',
      ])).optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where: any = {
        userId: ctx.session.user.id,
      }

      if (input.actions && input.actions.length > 0) {
        where.action = {
          in: input.actions,
        }
      }

      const [logs, total] = await Promise.all([
        ctx.db.auditLog.findMany({
          where,
          orderBy: {
            createdAt: 'desc',
          },
          take: input.limit,
          skip: input.offset,
        }),
        ctx.db.auditLog.count({ where }),
      ])

      return {
        logs,
        total,
        hasMore: total > input.offset + input.limit,
      }
    }),

  // Get audit log statistics
  getAuditStats: protectedProcedure
    .query(async ({ ctx }) => {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const [
        totalLogins,
        failedLogins,
        recentActivity,
      ] = await Promise.all([
        ctx.db.auditLog.count({
          where: {
            userId: ctx.session.user.id,
            action: 'LOGIN',
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
        ctx.db.auditLog.count({
          where: {
            userId: ctx.session.user.id,
            action: 'LOGIN_FAILED',
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
        ctx.db.auditLog.findMany({
          where: {
            userId: ctx.session.user.id,
            createdAt: { gte: thirtyDaysAgo },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        }),
      ])

      return {
        totalLogins,
        failedLogins,
        recentActivity,
      }
    }),
})
