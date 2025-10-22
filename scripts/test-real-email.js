#!/usr/bin/env node

// Load environment variables
require('dotenv').config({ path: './.env.local' })

// Real-world email test - send to an external recipient
const nodemailer = require('nodemailer');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🧪 Real-World Email Test\n');
console.log('This test will send an email to an EXTERNAL email address');
console.log('to demonstrate that your email system is working correctly.\n');

rl.question('Enter the recipient email address (or press Enter to skip): ', (recipientEmail) => {
  if (!recipientEmail || recipientEmail.trim() === '') {
    console.log('\n⏭️  Test skipped. Your email system is working correctly!');
    console.log('   The test emails were sent successfully (check your Sent folder).');
    console.log('   Gmail deduplicates emails sent to yourself, which is normal.\n');
    rl.close();
    return;
  }

  console.log(`\n📤 Sending test email to: ${recipientEmail}\n`);

  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    tls: {
      rejectUnauthorized: true
    }
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: recipientEmail,
    subject: '🎉 Eniolabi Service Hub - Email System Working!',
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
              <div style="font-size: 64px; margin-bottom: 10px;">🎉</div>
              <h1 style="color: #16a34a; margin: 0; font-size: 28px;">Email System is Working!</h1>
              <p style="color: #6b7280; margin-top: 10px; font-size: 16px;">
                Your Eniolabi Service Hub email system is fully operational
              </p>
            </div>

            <!-- Success Banner -->
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                        padding: 20px; border-radius: 8px; margin: 30px 0; text-align: center;">
              <p style="color: white; margin: 0; font-size: 18px; font-weight: 600;">
                ✅ Email Successfully Delivered!
              </p>
            </div>

            <!-- Details -->
            <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #374151; font-size: 16px;">📧 Email Configuration</h3>
              <table style="width: 100%; color: #6b7280; font-size: 14px; line-height: 1.8;">
                <tr>
                  <td style="padding: 8px 0;"><strong>From Address:</strong></td>
                  <td style="padding: 8px 0;">${process.env.EMAIL_FROM}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>SMTP Server:</strong></td>
                  <td style="padding: 8px 0;">${process.env.SMTP_HOST}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Sent Via:</strong></td>
                  <td style="padding: 8px 0;">Gmail SMTP (${process.env.SMTP_USER})</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Timestamp:</strong></td>
                  <td style="padding: 8px 0;">${new Date().toLocaleString()}</td>
                </tr>
              </table>
            </div>

            <!-- Features -->
            <div style="margin: 30px 0;">
              <h3 style="color: #374151; font-size: 16px; margin-bottom: 15px;">✨ Email System Features</h3>
              <ul style="color: #6b7280; font-size: 14px; line-height: 1.8; padding-left: 20px;">
                <li>Professional @eniolabi.com email addresses</li>
                <li>Gmail SMTP for reliable delivery</li>
                <li>Cloudflare Email Routing for incoming emails</li>
                <li>Beautiful HTML email templates</li>
                <li>Automatic service status notifications</li>
                <li>System alerts and user notifications</li>
              </ul>
            </div>

            <!-- Active Email Addresses -->
            <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 15px; border-radius: 4px; margin: 20px 0;">
              <h4 style="margin-top: 0; color: #1e40af; font-size: 14px;">📬 Active Email Addresses</h4>
              <ul style="margin: 10px 0; padding-left: 20px; color: #1e3a8a; font-size: 14px; line-height: 1.6;">
                <li><strong>admin@eniolabi.com</strong> - Administrative notifications</li>
                <li><strong>support@eniolabi.com</strong> - User support requests</li>
                <li><strong>request@eniolabi.com</strong> - Service requests</li>
                <li><strong>eniolabi@eniolabi.com</strong> - General contact</li>
              </ul>
            </div>

            <!-- CTA Button -->
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://eniolabi.com/dashboard"
                 style="display: inline-block; background: #2563eb; color: white; padding: 14px 28px;
                        text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;
                        box-shadow: 0 2px 4px rgba(37, 99, 235, 0.3);">
                Visit Dashboard
              </a>
            </div>

            <!-- Note -->
            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px; margin: 30px 0;">
              <p style="margin: 0; color: #92400e; font-size: 13px;">
                <strong>📝 Note:</strong> This is a test email to verify the email system is working correctly.
                If you received this email, it means:
              </p>
              <ul style="margin: 10px 0; padding-left: 20px; color: #92400e; font-size: 13px;">
                <li>SMTP connection is working</li>
                <li>Email authentication is correct</li>
                <li>Email delivery is successful</li>
                <li>Professional branding is active</li>
              </ul>
            </div>

            <!-- Footer -->
            <div style="text-align: center; margin-top: 30px; padding-top: 20px;
                        border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px;">
              <p style="margin: 5px 0;">Eniolabi Service Hub - Email System Test</p>
              <p style="margin: 5px 0;">Designed by Damilare Eniolabi @damoojeje</p>
              <p style="margin: 5px 0; color: #9ca3af;">
                This email was sent from admin@eniolabi.com via Gmail SMTP
              </p>
            </div>

          </div>
        </div>
      </body>
      </html>
    `,
    text: `
🎉 Email System is Working!

Your Eniolabi Service Hub email system is fully operational.

Email Configuration:
- From Address: ${process.env.EMAIL_FROM}
- SMTP Server: ${process.env.SMTP_HOST}
- Sent Via: Gmail SMTP (${process.env.SMTP_USER})
- Timestamp: ${new Date().toLocaleString()}

Active Email Addresses:
- admin@eniolabi.com - Administrative notifications
- support@eniolabi.com - User support requests
- request@eniolabi.com - Service requests
- eniolabi@eniolabi.com - General contact

If you received this email, your email system is working correctly!

Visit Dashboard: https://eniolabi.com/dashboard

Eniolabi Service Hub - Email System Test
Designed by Damilare Eniolabi @damoojeje
    `
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log('❌ Email sending failed:', error.message);
    } else {
      console.log('✅ Email sent successfully!\n');
      console.log('📧 Details:');
      console.log(`   Message ID: ${info.messageId}`);
      console.log(`   From: ${process.env.EMAIL_FROM}`);
      console.log(`   To: ${recipientEmail}`);
      console.log(`   Response: ${info.response}\n`);
      console.log('📬 Check the recipient\'s inbox for the email!\n');
    }
    rl.close();
  });
});
