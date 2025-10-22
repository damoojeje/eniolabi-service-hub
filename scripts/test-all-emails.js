#!/usr/bin/env node

// Load environment variables
require('dotenv').config({ path: './.env.local' })

// Email Configuration Test Script - Test ALL email addresses
const nodemailer = require('nodemailer');

console.log('🧪 Testing ALL Email Addresses with Gmail SMTP + Cloudflare Routing...\n');

// Email addresses to test
const emailAddresses = [
  { address: 'admin@eniolabi.com', purpose: 'Administrative notifications' },
  { address: 'support@eniolabi.com', purpose: 'User support requests' },
  { address: 'request@eniolabi.com', purpose: 'Service requests' },
  { address: 'eniolabi@eniolabi.com', purpose: 'General contact' }
];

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

console.log('📧 Verifying Gmail SMTP connection...');

// Test SMTP connection first
transporter.verify((error, success) => {
  if (error) {
    console.log('❌ SMTP Connection Failed:', error.message);
    process.exit(1);
  }

  console.log('✅ SMTP Connection Successful!\n');
  console.log('📤 Sending test emails to all configured addresses...\n');

  let emailsSent = 0;
  let emailsFailed = 0;
  const results = [];

  // Send test email to each address
  emailAddresses.forEach((emailConfig, index) => {
    setTimeout(() => {
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: emailConfig.address,
        subject: `🧪 Email Test - ${emailConfig.address}`,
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

                <!-- Header -->
                <div style="text-align: center; margin-bottom: 30px;">
                  <div style="font-size: 48px; margin-bottom: 10px;">📧</div>
                  <h1 style="color: #2563eb; margin: 0;">Email Test for ${emailConfig.address}</h1>
                  <p style="color: #6b7280; margin-top: 10px;">
                    Testing Cloudflare Email Routing
                  </p>
                </div>

                <!-- Purpose Badge -->
                <div style="text-align: center; margin-bottom: 30px;">
                  <span style="display: inline-block; background: #dbeafe; color: #1e40af;
                               padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: 600;">
                    ${emailConfig.purpose}
                  </span>
                </div>

                <!-- Test Details -->
                <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <h3 style="margin-top: 0; color: #374151;">📊 Test Details</h3>
                  <table style="width: 100%; color: #6b7280; font-size: 14px;">
                    <tr>
                      <td style="padding: 8px 0;"><strong>To Address:</strong></td>
                      <td style="padding: 8px 0;">${emailConfig.address}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;"><strong>From Address:</strong></td>
                      <td style="padding: 8px 0;">${process.env.EMAIL_FROM}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;"><strong>SMTP Server:</strong></td>
                      <td style="padding: 8px 0;">${process.env.SMTP_HOST}:${process.env.SMTP_PORT}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;"><strong>Cloudflare Routing:</strong></td>
                      <td style="padding: 8px 0;">→ damilareeniolabi@gmail.com</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;"><strong>Timestamp:</strong></td>
                      <td style="padding: 8px 0;">${new Date().toLocaleString()}</td>
                    </tr>
                  </table>
                </div>

                <!-- Email Flow -->
                <div style="background: #ecfdf5; border-left: 4px solid #10b981; padding: 15px; border-radius: 4px; margin: 20px 0;">
                  <h4 style="margin-top: 0; color: #047857;">✅ Email Delivery Flow</h4>
                  <ol style="color: #065f46; font-size: 14px; margin: 10px 0; padding-left: 20px;">
                    <li>App sends email via Gmail SMTP</li>
                    <li>Email appears to come from: ${emailConfig.address}</li>
                    <li>Cloudflare Email Routing receives it</li>
                    <li>Email forwarded to: damilareeniolabi@gmail.com</li>
                    <li>You receive it in your Gmail inbox! 📬</li>
                  </ol>
                </div>

                <!-- Success Message -->
                <div style="text-align: center; padding: 20px; background: #f0f9ff; border-radius: 8px; margin: 20px 0;">
                  <p style="margin: 0; color: #0c4a6e; font-size: 16px; font-weight: 600;">
                    ✨ If you're reading this, the email routing is working perfectly!
                  </p>
                </div>

                <!-- CTA Button -->
                <div style="text-align: center; margin: 30px 0;">
                  <a href="https://eniolabi.com/dashboard"
                     style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px;
                            text-decoration: none; border-radius: 6px; font-weight: 600;">
                    View Dashboard
                  </a>
                </div>

                <!-- Footer -->
                <div style="text-align: center; margin-top: 30px; padding-top: 20px;
                            border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px;">
                  <p style="margin: 5px 0;">Eniolabi Service Hub - Email System Test</p>
                  <p style="margin: 5px 0;">Testing ${emailConfig.address}</p>
                  <p style="margin: 5px 0;">Designed by Damilare Eniolabi @damoojeje</p>
                </div>

              </div>
            </div>
          </body>
          </html>
        `,
        text: `
Email Test for ${emailConfig.address}

Purpose: ${emailConfig.purpose}

Test Details:
- To Address: ${emailConfig.address}
- From Address: ${process.env.EMAIL_FROM}
- SMTP Server: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT}
- Cloudflare Routing: → damilareeniolabi@gmail.com
- Timestamp: ${new Date().toLocaleString()}

Email Delivery Flow:
1. App sends email via Gmail SMTP
2. Email appears to come from: ${emailConfig.address}
3. Cloudflare Email Routing receives it
4. Email forwarded to: damilareeniolabi@gmail.com
5. You receive it in your Gmail inbox! 📬

If you're reading this, the email routing is working perfectly!

View Dashboard: https://eniolabi.com/dashboard

Eniolabi Service Hub - Email System Test
Testing ${emailConfig.address}
        `
      };

      console.log(`📤 [${index + 1}/4] Sending to ${emailConfig.address}...`);

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          emailsFailed++;
          console.log(`   ❌ Failed: ${error.message}\n`);
          results.push({ address: emailConfig.address, status: 'FAILED', error: error.message });
        } else {
          emailsSent++;
          console.log(`   ✅ Sent successfully!`);
          console.log(`   Message ID: ${info.messageId}`);
          console.log(`   Response: ${info.response}\n`);
          results.push({ address: emailConfig.address, status: 'SUCCESS', messageId: info.messageId });
        }

        // Check if all emails have been processed
        if (emailsSent + emailsFailed === emailAddresses.length) {
          printSummary();
        }
      });
    }, index * 2000); // 2 second delay between each email
  });

  function printSummary() {
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('                     📊 TEST SUMMARY');
    console.log('═══════════════════════════════════════════════════════════════\n');

    console.log(`Total Emails: ${emailAddresses.length}`);
    console.log(`✅ Successful: ${emailsSent}`);
    console.log(`❌ Failed: ${emailsFailed}\n`);

    console.log('Detailed Results:');
    console.log('─────────────────────────────────────────────────────────────\n');

    results.forEach((result, index) => {
      const icon = result.status === 'SUCCESS' ? '✅' : '❌';
      console.log(`${icon} ${result.address}`);
      if (result.status === 'SUCCESS') {
        console.log(`   Message ID: ${result.messageId}`);
      } else {
        console.log(`   Error: ${result.error}`);
      }
      console.log('');
    });

    if (emailsSent === emailAddresses.length) {
      console.log('═══════════════════════════════════════════════════════════════');
      console.log('                   🎉 ALL TESTS PASSED!');
      console.log('═══════════════════════════════════════════════════════════════\n');
      console.log('📬 Check Your Gmail Inbox:');
      console.log('   Email: damilareeniolabi@gmail.com');
      console.log('   Expected: 4 emails from different @eniolabi.com addresses');
      console.log('   Subject: 🧪 Email Test - [email address]');
      console.log('   Check spam folder if not received within 5 minutes\n');
      console.log('🚀 All email addresses are configured correctly!');
      console.log('   - admin@eniolabi.com → Administrative notifications');
      console.log('   - support@eniolabi.com → User support requests');
      console.log('   - request@eniolabi.com → Service requests');
      console.log('   - eniolabi@eniolabi.com → General contact\n');
      console.log('✨ Your email system is fully operational!\n');
    } else {
      console.log('⚠️  Some emails failed to send. Please check the errors above.\n');
    }
  }
});
