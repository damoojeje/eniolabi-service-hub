#!/usr/bin/env node

// Load environment variables
require('dotenv').config({ path: './.env.local' })

// Email Configuration Test Script for Gmail SMTP + Cloudflare Email Routing
const nodemailer = require('nodemailer');

console.log('🧪 Testing Gmail SMTP + Cloudflare Email Configuration...\n');

// Validate required environment variables
const requiredVars = {
  'SMTP_HOST': process.env.SMTP_HOST,
  'SMTP_PORT': process.env.SMTP_PORT,
  'SMTP_USER': process.env.SMTP_USER,
  'SMTP_PASS': process.env.SMTP_PASS,
  'EMAIL_FROM': process.env.EMAIL_FROM
};

console.log('📋 Checking environment variables...');
let hasErrors = false;
for (const [key, value] of Object.entries(requiredVars)) {
  if (!value || value.includes('YOUR_')) {
    console.log(`❌ ${key}: Not configured`);
    hasErrors = true;
  } else {
    const displayValue = key === 'SMTP_PASS' ? '********' : value;
    console.log(`✅ ${key}: ${displayValue}`);
  }
}

if (hasErrors) {
  console.log('\n⚠️  Please update your .env.local file with the correct values.');
  console.log('   See EMAIL_SETUP_GUIDE.md for instructions.\n');
  process.exit(1);
}

// Create transporter with Gmail SMTP settings
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true', // false for 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  tls: {
    rejectUnauthorized: true // Use secure TLS
  }
});

console.log('\n📧 Testing SMTP connection to Gmail...');

// Test the connection
transporter.verify((error, success) => {
  if (error) {
    console.log('\n❌ SMTP Connection Failed:');
    console.log(`   Error: ${error.message}`);
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Verify Gmail 2FA is enabled: https://myaccount.google.com/security');
    console.log('   2. Generate App Password: https://myaccount.google.com/apppasswords');
    console.log('   3. Update .env.local with the 16-character App Password');
    console.log('   4. Remove all spaces from the App Password');
    console.log('   5. Restart the application: pm2 restart eniolabi.com\n');
    process.exit(1);
  } else {
    console.log('✅ SMTP Connection Successful!');
    console.log('   Gmail SMTP server is ready to send emails\n');

    // Test sending an email
    console.log('📤 Sending test email...');

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: process.env.ADMIN_EMAIL || 'admin@eniolabi.com',
      subject: '🧪 Email Test - Eniolabi Service Hub',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="max-width: 600px; margin: 40px auto; padding: 20px;">
            <div style="background: white; border-radius: 12px; padding: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
              <div style="text-align: center; margin-bottom: 30px;">
                <div style="font-size: 48px; margin-bottom: 10px;">✅</div>
                <h1 style="color: #16a34a; margin: 0;">Email Test Successful!</h1>
                <p style="color: #6b7280; margin-top: 10px;">
                  Your email configuration is working correctly
                </p>
              </div>

              <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="margin-top: 0; color: #374151;">📧 Configuration Details</h3>
                <table style="width: 100%; color: #6b7280; font-size: 14px;">
                  <tr>
                    <td style="padding: 8px 0;"><strong>SMTP Host:</strong></td>
                    <td style="padding: 8px 0;">${process.env.SMTP_HOST}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;"><strong>SMTP Port:</strong></td>
                    <td style="padding: 8px 0;">${process.env.SMTP_PORT}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;"><strong>SMTP User:</strong></td>
                    <td style="padding: 8px 0;">${process.env.SMTP_USER}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;"><strong>From Address:</strong></td>
                    <td style="padding: 8px 0;">${process.env.EMAIL_FROM}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;"><strong>To Address:</strong></td>
                    <td style="padding: 8px 0;">${process.env.ADMIN_EMAIL}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;"><strong>Cloudflare Routing:</strong></td>
                    <td style="padding: 8px 0;">→ damilareeniolabi@gmail.com</td>
                  </tr>
                </table>
              </div>

              <div style="background: #dbeafe; border-left: 4px solid #2563eb; padding: 15px; border-radius: 4px; margin: 20px 0;">
                <p style="margin: 0; color: #1e40af; font-size: 14px;">
                  <strong>ℹ️ Note:</strong> This email was sent from <code>admin@eniolabi.com</code> via Gmail SMTP.
                  When you reply, it will be routed through Cloudflare Email Routing to your Gmail inbox.
                </p>
              </div>

              <div style="text-align: center; margin-top: 30px;">
                <a href="https://eniolabi.com/dashboard"
                   style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px;
                          text-decoration: none; border-radius: 6px; font-weight: 600;">
                  View Dashboard
                </a>
              </div>

              <div style="text-align: center; margin-top: 30px; padding-top: 20px;
                          border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px;">
                <p style="margin: 5px 0;">Eniolabi Service Hub - Email System Test</p>
                <p style="margin: 5px 0;">Timestamp: ${new Date().toLocaleString()}</p>
                <p style="margin: 5px 0;">Designed by Damilare Eniolabi @damoojeje</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Email Test Successful!

Your email configuration is working correctly.

Configuration Details:
- SMTP Host: ${process.env.SMTP_HOST}
- SMTP Port: ${process.env.SMTP_PORT}
- SMTP User: ${process.env.SMTP_USER}
- From Address: ${process.env.EMAIL_FROM}
- To Address: ${process.env.ADMIN_EMAIL}
- Cloudflare Routing: → damilareeniolabi@gmail.com

This email was sent from admin@eniolabi.com via Gmail SMTP.
When you reply, it will be routed through Cloudflare Email Routing to your Gmail inbox.

View Dashboard: https://eniolabi.com/dashboard

Eniolabi Service Hub - Email System Test
Timestamp: ${new Date().toLocaleString()}
      `
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log('\n❌ Email Sending Failed:');
        console.log(`   Error: ${error.message}\n`);
        process.exit(1);
      } else {
        console.log('✅ Email Sent Successfully!\n');
        console.log('📧 Email Details:');
        console.log(`   Message ID: ${info.messageId}`);
        console.log(`   From: ${process.env.EMAIL_FROM}`);
        console.log(`   To: ${process.env.ADMIN_EMAIL}`);
        console.log(`   Response: ${info.response}`);
        console.log('\n📬 Email Delivery Path:');
        console.log('   1. Sent via Gmail SMTP (damilareeniolabi@gmail.com)');
        console.log('   2. FROM address: admin@eniolabi.com');
        console.log('   3. TO address: admin@eniolabi.com');
        console.log('   4. Cloudflare Email Routing forwards to: damilareeniolabi@gmail.com');
        console.log('\n✨ Check Your Inbox:');
        console.log('   - Open Gmail: damilareeniolabi@gmail.com');
        console.log('   - Look for email from: Eniolabi Service Hub <admin@eniolabi.com>');
        console.log('   - Subject: 🧪 Email Test - Eniolabi Service Hub');
        console.log('   - Check spam folder if not received within 5 minutes');
        console.log('\n🚀 Email system is fully operational and ready for production!\n');
      }
    });
  }
});
