import { createTRPCRouter } from '../trpc'
import { servicesRouter } from './services'
import { usersRouter } from './users'
import { notificationsRouter } from './notifications'
import { notesRouter } from './notes'
import { analyticsRouter } from './analytics'
import { healthRouter } from './health'
import { systemSettingsRouter } from './systemSettings'
import { twoFactorRouter } from './twoFactor'
import { authRouter } from './auth'
import { auditLogsRouter } from './auditLogs'
import { gamesRouter } from './games'
import { accountRequestsRouter } from './accountRequests'

export const appRouter = createTRPCRouter({
  services: servicesRouter,
  users: usersRouter,
  notifications: notificationsRouter,
  notes: notesRouter,
  analytics: analyticsRouter,
  health: healthRouter,
  systemSettings: systemSettingsRouter,
  twoFactor: twoFactorRouter,
  auth: authRouter,
  auditLogs: auditLogsRouter,
  games: gamesRouter,
  accountRequests: accountRequestsRouter,
})

export type AppRouter = typeof appRouter