import type { NextApiRequest, NextApiResponse } from 'next'
import { sendEmail } from '@/lib/email'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { email, subject, message } = req.body

    // Validate input
    if (!email || !subject || !message) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Send email to admin
    await sendEmail({
      to: process.env.SUPPORT_EMAIL || 'support@eniolabi.com',
      subject: `Support Request: ${subject}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
          <div style="max-width: 600px; margin: 40px auto; padding: 20px;">
            <div style="background: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">

              <!-- Header -->
              <div style="text-align: center; margin-bottom: 30px;">
                <div style="font-size: 48px; margin-bottom: 10px;">📧</div>
                <h1 style="color: #2563eb; margin: 0; font-size: 24px;">New Support Request</h1>
                <p style="color: #6b7280; margin-top: 10px; font-size: 14px;">
                  From: ${email}
                </p>
              </div>

              <!-- Subject -->
              <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="margin: 0 0 10px 0; color: #374151; font-size: 16px;">Subject</h3>
                <p style="margin: 0; color: #6b7280; font-size: 14px;">${subject}</p>
              </div>

              <!-- Message -->
              <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="margin: 0 0 10px 0; color: #374151; font-size: 16px;">Message</h3>
                <p style="margin: 0; color: #6b7280; font-size: 14px; white-space: pre-wrap;">${message}</p>
              </div>

              <!-- Reply Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="mailto:${email}?subject=Re: ${encodeURIComponent(subject)}"
                   style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px;
                          text-decoration: none; border-radius: 6px; font-weight: 600;">
                  Reply to ${email}
                </a>
              </div>

              <!-- Footer -->
              <div style="text-align: center; margin-top: 30px; padding-top: 20px;
                          border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px;">
                <p style="margin: 5px 0;">Eniolabi Service Hub - Support Request</p>
                <p style="margin: 5px 0;">Timestamp: ${new Date().toLocaleString()}</p>
              </div>

            </div>
          </div>
        </body>
        </html>
      `,
      text: `
New Support Request

From: ${email}
Subject: ${subject}

Message:
${message}

---
Timestamp: ${new Date().toLocaleString()}
Reply to: ${email}
      `
    })

    return res.status(200).json({ success: true, message: 'Support request sent successfully' })
  } catch (error) {
    console.error('Failed to send support request:', error)
    return res.status(500).json({
      error: 'Failed to send support request',
      details: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
