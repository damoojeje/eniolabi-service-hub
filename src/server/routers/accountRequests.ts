import { z } from 'zod'
import { createTRPCRouter, protectedProcedure, publicProcedure } from '../trpc'
import { errors, errorHelpers } from '@/shared'
import { sendEmail, EMAIL_ADDRESSES } from '@/lib/email'
import { hashPassword } from '@/lib/auth'
import crypto from 'crypto'

// Input validation schemas
const submitRequestSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  organization: z.string().optional(),
  reason: z.string().min(20, 'Please provide at least 20 characters explaining your reason'),
  phoneNumber: z.string().optional(),
})

const updateRequestStatusSchema = z.object({
  requestId: z.string(),
  status: z.enum(['pending', 'approved', 'rejected']),
  notes: z.string().optional(),
})

export const accountRequestsRouter = createTRPCRouter({
  // Submit a new account request (public - no auth required)
  submitRequest: publicProcedure
    .input(submitRequestSchema)
    .mutation(async ({ ctx, input }) => {
      // Check if email already has a pending request
      const existingRequest = await ctx.db.accountRequest.findFirst({
        where: {
          email: input.email,
          status: 'pending'
        }
      })

      if (existingRequest) {
        throw errors.badRequest(
          'An account request with this email is already pending review'
        )
      }

      // Create the account request
      const accountRequest = await ctx.db.accountRequest.create({
        data: {
          fullName: input.fullName,
          email: input.email,
          organization: input.organization || null,
          reason: input.reason,
          phoneNumber: input.phoneNumber || null,
          status: 'pending',
        }
      })

      // Send email notification to admin
      await sendAccountRequestNotification(accountRequest)

      return {
        success: true,
        message: 'Your account request has been submitted successfully. You will receive an email when it is reviewed.'
      }
    }),

  // Get all account requests (admin only)
  getRequests: protectedProcedure
    .input(z.object({
      status: z.enum(['pending', 'approved', 'rejected', 'all']).optional().default('all'),
      limit: z.number().min(1).max(100).optional().default(50),
      offset: z.number().min(0).optional().default(0),
    }))
    .query(async ({ ctx, input }) => {
      // Only admins can view requests
      if (ctx.session.user.role !== 'ADMIN') {
        throw errors.forbidden('You do not have permission to view account requests')
      }

      const where = input.status === 'all' ? {} : { status: input.status }

      const [requests, total] = await Promise.all([
        ctx.db.accountRequest.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          take: input.limit,
          skip: input.offset,
        }),
        ctx.db.accountRequest.count({ where })
      ])

      return {
        requests,
        total,
        hasMore: total > input.offset + input.limit
      }
    }),

  // Update request status (admin only)
  updateStatus: protectedProcedure
    .input(updateRequestStatusSchema)
    .mutation(async ({ ctx, input }) => {
      // Only admins can update requests
      if (ctx.session.user.role !== 'ADMIN') {
        throw errors.forbidden('You do not have permission to update account requests')
      }

      const request = await ctx.db.accountRequest.findUnique({
        where: { id: input.requestId }
      })

      if (!request) {
        throw errors.notFound('Account request not found')
      }

      const updatedRequest = await ctx.db.accountRequest.update({
        where: { id: input.requestId },
        data: {
          status: input.status,
          reviewedAt: new Date(),
          reviewedBy: ctx.session.user.id,
          notes: input.notes || null,
        }
      })

      // If approved, create user account automatically
      let tempPassword: string | null = null
      if (input.status === 'approved') {
        // Check if user already exists
        const existingUser = await ctx.db.user.findUnique({
          where: { email: updatedRequest.email }
        })

        if (!existingUser) {
          // Generate temporary password (12 characters, alphanumeric)
          tempPassword = crypto.randomBytes(8).toString('base64').slice(0, 12).replace(/[^a-zA-Z0-9]/g, 'A')

          // Generate username from email
          const emailPrefix = updatedRequest.email.split('@')[0]
          let username = emailPrefix

          // Ensure username is unique
          let counter = 1
          while (await ctx.db.user.findUnique({ where: { username } })) {
            username = `${emailPrefix}${counter}`
            counter++
          }

          // Hash the temporary password
          const passwordHash = await hashPassword(tempPassword)

          // Create the user account
          await ctx.db.user.create({
            data: {
              email: updatedRequest.email,
              username,
              name: updatedRequest.fullName,
              passwordHash,
              role: 'GUEST', // Default role
              mustChangePassword: true, // Force password change on first login
              isActive: true
            }
          })
        }
      }

      // Send email notification to requester (with credentials if approved and account created)
      await sendStatusUpdateNotification(updatedRequest, input.status, tempPassword)

      return {
        success: true,
        request: updatedRequest
      }
    }),

  // Delete a request (admin only)
  deleteRequest: protectedProcedure
    .input(z.object({ requestId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Only admins can delete requests
      if (ctx.session.user.role !== 'ADMIN') {
        throw errors.forbidden('You do not have permission to delete account requests')
      }

      await ctx.db.accountRequest.delete({
        where: { id: input.requestId }
      })

      return { success: true }
    }),
})

// Email notification for new account request
async function sendAccountRequestNotification(request: any) {
  const subject = '🔔 New Account Request'

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>New Account Request</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f8f9fa;
        }
        .card {
          background: white;
          border-radius: 12px;
          padding: 30px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #e5e7eb;
        }
        .header h1 {
          color: #2563eb;
          margin: 0;
        }
        .details {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin: 10px 0;
          padding: 8px 0;
          border-bottom: 1px solid #e5e7eb;
        }
        .detail-row:last-child {
          border-bottom: none;
        }
        .reason-box {
          background: #fff;
          border-left: 4px solid #2563eb;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 12px;
        }
        .cta-button {
          display: inline-block;
          background: #2563eb;
          color: white;
          padding: 12px 24px;
          text-decoration: none;
          border-radius: 6px;
          margin: 20px 0;
          font-weight: 600;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>🔔 New Account Request</h1>
          <p style="margin: 10px 0 0 0; color: #6b7280;">
            Received on ${new Date(request.createdAt).toLocaleString()}
          </p>
        </div>

        <div class="details">
          <div class="detail-row">
            <strong>Full Name:</strong>
            <span>${request.fullName}</span>
          </div>
          <div class="detail-row">
            <strong>Email:</strong>
            <span>${request.email}</span>
          </div>
          ${request.organization ? `
          <div class="detail-row">
            <strong>Organization:</strong>
            <span>${request.organization}</span>
          </div>
          ` : ''}
          ${request.phoneNumber ? `
          <div class="detail-row">
            <strong>Phone:</strong>
            <span>${request.phoneNumber}</span>
          </div>
          ` : ''}
        </div>

        <div class="reason-box">
          <strong>Reason for Request:</strong>
          <p style="margin: 10px 0 0 0; white-space: pre-wrap;">${request.reason}</p>
        </div>

        <div style="text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://eniolabi.com'}/admin/account-requests" class="cta-button">
            Review Request
          </a>
        </div>

        <div class="footer">
          <p>This is an automated notification from Eniolabi Service Hub</p>
          <p>Designed by Damilare Eniolabi @damoojeje</p>
        </div>
      </div>
    </body>
    </html>
  `

  const text = `
New Account Request

Name: ${request.fullName}
Email: ${request.email}
${request.organization ? `Organization: ${request.organization}` : ''}
${request.phoneNumber ? `Phone: ${request.phoneNumber}` : ''}

Reason:
${request.reason}

Review at: ${process.env.NEXT_PUBLIC_APP_URL || 'https://eniolabi.com'}/admin/account-requests

---
Eniolabi Service Hub
  `

  await sendEmail({
    to: EMAIL_ADDRESSES.ADMIN,
    subject,
    html,
    text,
  })
}

// Email notification for status update
async function sendStatusUpdateNotification(request: any, status: string, tempPassword?: string | null) {
  const statusEmoji = {
    approved: '✅',
    rejected: '❌',
    pending: '⏳'
  }

  const statusColor = {
    approved: '#16a34a',
    rejected: '#dc2626',
    pending: '#ca8a04'
  }

  const subject = `${statusEmoji[status as keyof typeof statusEmoji]} Your Account Request has been ${status.charAt(0).toUpperCase() + status.slice(1)}`

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Account Request Update</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f8f9fa;
        }
        .card {
          background: white;
          border-radius: 12px;
          padding: 30px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .status-badge {
          display: inline-block;
          padding: 12px 24px;
          border-radius: 20px;
          color: white;
          font-weight: 600;
          font-size: 18px;
          background-color: ${statusColor[status as keyof typeof statusColor]};
          margin: 20px 0;
        }
        .message {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>Account Request Update</h1>
          <div class="status-badge">
            ${statusEmoji[status as keyof typeof statusEmoji]} ${status.toUpperCase()}
          </div>
        </div>

        <p>Hello ${request.fullName},</p>

        <div class="message">
          ${status === 'approved' ? `
            <p><strong>Great news!</strong> Your account request has been approved.</p>
            ${tempPassword ? `
              <p><strong>Your account has been created!</strong> Here are your login credentials:</p>
              <div style="background: #fff; border-left: 4px solid #16a34a; padding: 15px; margin: 20px 0; border-radius: 4px;">
                <p style="margin: 5px 0;"><strong>Login URL:</strong> <a href="https://eniolabi.com/auth/signin" style="color: #2563eb;">https://eniolabi.com/auth/signin</a></p>
                <p style="margin: 5px 0;"><strong>Username:</strong> ${request.email.split('@')[0]}</p>
                <p style="margin: 5px 0;"><strong>Temporary Password:</strong> <code style="background: #f3f4f6; padding: 4px 8px; border-radius: 4px; font-family: monospace;">${tempPassword}</code></p>
              </div>
              <p><strong>⚠️ Important:</strong> You will be required to change your password upon first login.</p>
              <p>Please keep these credentials secure and do not share them with anyone.</p>
            ` : `
              <p>You should receive further instructions via email on how to set up your account.</p>
            `}
          ` : status === 'rejected' ? `
            <p>Thank you for your interest in Eniolabi Service Hub.</p>
            <p>Unfortunately, your account request has not been approved at this time.</p>
            ${request.notes ? `<p><strong>Admin notes:</strong> ${request.notes}</p>` : ''}
          ` : `
            <p>Your account request is currently pending review.</p>
            <p>You will be notified once a decision has been made.</p>
          `}
        </div>

        <div class="footer">
          <p>If you have any questions, please contact us at ${EMAIL_ADDRESSES.ADMIN}</p>
          <p>Eniolabi Service Hub - Designed by Damilare Eniolabi @damoojeje</p>
        </div>
      </div>
    </body>
    </html>
  `

  await sendEmail({
    to: request.email,
    subject,
    html,
  })
}
