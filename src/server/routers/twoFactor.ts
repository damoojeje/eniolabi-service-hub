import { z } from 'zod'
import { createTRPCRouter, protectedProcedure, publicProcedure } from '../trpc'
import {
  prepareTwoFactorSetup,
  finalizeTwoFactorSetup,
  verifyTwoFactorLogin,
  isValidTokenFormat,
  removeBackupCode,
  decrypt,
  verifyToken,
} from '@/shared/twoFactorUtils'
import { errors } from '@/shared/errorUtils'
import { auditHelpers } from '@/shared/auditUtils'

export const twoFactorRouter = createTRPCRouter({
  /**
   * Check if user has 2FA enabled
   */
  getStatus: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { id: ctx.session.user.id },
      select: {
        twoFactorEnabled: true,
        twoFactorBackupCodes: true,
      },
    })

    if (!user) {
      throw errors.userNotFound(ctx.session.user.id)
    }

    return {
      enabled: user.twoFactorEnabled,
      backupCodesCount: user.twoFactorBackupCodes.length,
    }
  }),

  /**
   * Initialize 2FA setup - generate secret and QR code
   * Returns temporary data for user to scan with authenticator app
   */
  initializeSetup: protectedProcedure.mutation(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { id: ctx.session.user.id },
      select: {
        username: true,
        email: true,
        twoFactorEnabled: true,
      },
    })

    if (!user) {
      throw errors.userNotFound(ctx.session.user.id)
    }

    if (user.twoFactorEnabled) {
      throw new Error('Two-factor authentication is already enabled')
    }

    // Generate secret and QR code
    const setup = await prepareTwoFactorSetup(user.username, user.email)

    // Store temporary secret in session/cache (not in database yet)
    // For now, we'll return it and expect frontend to pass it back for verification
    return {
      qrCode: setup.qrCode,
      secret: setup.secret, // Temporary - will be encrypted after verification
      backupCodes: setup.backupCodes, // Show to user for saving
    }
  }),

  /**
   * Verify and enable 2FA
   * User provides token from authenticator app to confirm setup
   */
  enableTwoFactor: protectedProcedure
    .input(
      z.object({
        token: z.string().length(6),
        secret: z.string(), // The temporary secret from initializeSetup
        backupCodes: z.array(z.string()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Validate token format
      if (!isValidTokenFormat(input.token)) {
        throw new Error('Invalid token format. Must be 6 digits.')
      }

      // Verify token against secret
      const isValid = verifyToken(input.token, input.secret)
      if (!isValid) {
        throw new Error('Invalid verification code. Please try again.')
      }

      // Finalize setup: encrypt secret and hash backup codes
      const { encryptedSecret, hashedBackupCodes } = await finalizeTwoFactorSetup(
        input.secret,
        input.backupCodes
      )

      // Save to database
      await ctx.db.user.update({
        where: { id: ctx.session.user.id },
        data: {
          twoFactorEnabled: true,
          twoFactorSecret: encryptedSecret,
          twoFactorBackupCodes: hashedBackupCodes,
        },
      })

      // Audit log
      await auditHelpers.log2FAEnabled(
        ctx.session.user.id,
        ctx.session.user.username
      )

      return {
        success: true,
        message: 'Two-factor authentication has been enabled successfully',
      }
    }),

  /**
   * Disable 2FA
   * Requires current verification code
   */
  disableTwoFactor: protectedProcedure
    .input(
      z.object({
        token: z.string().length(6),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({
        where: { id: ctx.session.user.id },
        select: {
          twoFactorEnabled: true,
          twoFactorSecret: true,
        },
      })

      if (!user) {
        throw errors.userNotFound(ctx.session.user.id)
      }

      if (!user.twoFactorEnabled || !user.twoFactorSecret) {
        throw new Error('Two-factor authentication is not enabled')
      }

      // Verify current token
      const secret = decrypt(user.twoFactorSecret)
      const isValid = verifyToken(input.token, secret)

      if (!isValid) {
        throw new Error('Invalid verification code. Cannot disable 2FA.')
      }

      // Disable 2FA
      await ctx.db.user.update({
        where: { id: ctx.session.user.id },
        data: {
          twoFactorEnabled: false,
          twoFactorSecret: null,
          twoFactorBackupCodes: [],
        },
      })

      // Audit log
      await auditHelpers.log2FADisabled(
        ctx.session.user.id,
        ctx.session.user.username
      )

      return {
        success: true,
        message: 'Two-factor authentication has been disabled',
      }
    }),

  /**
   * Verify 2FA token during login
   * Public procedure - called before session is fully established
   */
  verifyLoginToken: publicProcedure
    .input(
      z.object({
        token: z.string().min(6).max(8), // 6 digits for TOTP, 8 for backup code
        userId: z.string(), // User ID passed from frontend
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({
        where: { id: input.userId },
        select: {
          id: true,
          twoFactorEnabled: true,
          twoFactorSecret: true,
          twoFactorBackupCodes: true,
        },
      })

      if (!user) {
        throw errors.userNotFound(input.userId)
      }

      if (!user.twoFactorEnabled) {
        throw new Error('Two-factor authentication is not enabled')
      }

      // Verify token (TOTP or backup code)
      const result = await verifyTwoFactorLogin(
        input.token,
        user.twoFactorSecret,
        user.twoFactorBackupCodes
      )

      if (!result.valid) {
        // Audit failed attempt
        await auditHelpers.log2FAFailed(
          user.id,
          ctx.session.user.username
        )
        throw new Error('Invalid verification code')
      }

      // If backup code was used, remove it
      if (result.usedBackupCode && result.backupCodeIndex !== undefined) {
        const updatedBackupCodes = removeBackupCode(
          user.twoFactorBackupCodes,
          result.backupCodeIndex
        )

        await ctx.db.user.update({
          where: { id: user.id },
          data: {
            twoFactorBackupCodes: updatedBackupCodes,
          },
        })

        // Audit backup code usage
        await auditHelpers.log2FAVerified(
          user.id,
          ctx.session.user.username,
          undefined,
          true
        )

        return {
          success: true,
          usedBackupCode: true,
          remainingBackupCodes: updatedBackupCodes.length,
          message: 'Backup code accepted. You have ' + updatedBackupCodes.length + ' backup codes remaining.',
        }
      }

      // Audit successful 2FA verification
      await auditHelpers.log2FAVerified(
        user.id,
        ctx.session.user.username,
        undefined,
        false
      )

      return {
        success: true,
        usedBackupCode: false,
        message: 'Two-factor authentication successful',
      }
    }),

  /**
   * Regenerate backup codes
   * Requires current verification code
   */
  regenerateBackupCodes: protectedProcedure
    .input(
      z.object({
        token: z.string().length(6),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({
        where: { id: ctx.session.user.id },
        select: {
          twoFactorEnabled: true,
          twoFactorSecret: true,
        },
      })

      if (!user) {
        throw errors.userNotFound(ctx.session.user.id)
      }

      if (!user.twoFactorEnabled || !user.twoFactorSecret) {
        throw new Error('Two-factor authentication is not enabled')
      }

      // Verify current token
      const secret = decrypt(user.twoFactorSecret)
      const isValid = verifyToken(input.token, secret)

      if (!isValid) {
        throw new Error('Invalid verification code')
      }

      // Generate new backup codes
      const { generateBackupCodes, hashBackupCodes } = await import('@/shared/twoFactorUtils')
      const newBackupCodes = generateBackupCodes(10)
      const hashedBackupCodes = await hashBackupCodes(newBackupCodes)

      // Update database
      await ctx.db.user.update({
        where: { id: ctx.session.user.id },
        data: {
          twoFactorBackupCodes: hashedBackupCodes,
        },
      })

      // Audit log
      await auditHelpers.logBackupCodesRegenerated(
        ctx.session.user.id,
        ctx.session.user.username
      )

      return {
        success: true,
        backupCodes: newBackupCodes, // Return plaintext codes to show user
        message: 'Backup codes have been regenerated. Please save them securely.',
      }
    }),
})
