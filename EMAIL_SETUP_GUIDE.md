# 📧 Cloudflare Email Routing + Gmail SMTP Setup Guide

**Last Updated:** October 16, 2025
**Status:** Configuration Complete - Awaiting Gmail App Password

---

## 🎯 Overview

This application uses a **hybrid email solution**:
- **Outgoing Emails** (SMTP): Gmail SMTP server (`damilareeniolabi@gmail.com`)
- **Incoming Emails** (Routing): Cloudflare Email Routing → `damilareeniolabi@gmail.com`
- **From Addresses**: Professional `@eniolabi.com` addresses

### Email Flow Diagram
```
┌─────────────────────────────────────────────────────────────┐
│                  OUTGOING EMAILS (SMTP)                     │
├─────────────────────────────────────────────────────────────┤
│  App → Gmail SMTP (damilareeniolabi@gmail.com)             │
│     → FROM: admin@eniolabi.com                              │
│     → TO: User's email                                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  INCOMING EMAILS (Routing)                  │
├─────────────────────────────────────────────────────────────┤
│  User → admin@eniolabi.com                                  │
│     → Cloudflare Email Routing                              │
│     → damilareeniolabi@gmail.com (your inbox)               │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ Cloudflare Email Routing Configuration (COMPLETE)

Your Cloudflare Email Routing is **already configured** perfectly:

### Active Custom Addresses
| Email Address | Action | Destination | Status |
|---------------|--------|-------------|--------|
| `admin@eniolabi.com` | Send to email | damilareeniolabi@gmail.com | ✅ Active |
| `support@eniolabi.com` | Send to email | damilareeniolabi@gmail.com | ✅ Active |
| `request@eniolabi.com` | Send to email | damilareeniolabi@gmail.com | ✅ Active |
| `eniolabi@eniolabi.com` | Send to email | damilareeniolabi@gmail.com | ✅ Active |

**Catch-all:** Disabled (as configured)

---

## 🔧 Gmail App Password Setup (ACTION REQUIRED)

To send emails FROM `admin@eniolabi.com` using Gmail SMTP, you need a Gmail App Password.

### Step 1: Enable 2-Factor Authentication
1. Go to: https://myaccount.google.com/security
2. Find "2-Step Verification"
3. Enable if not already enabled

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. **App name:** Enter "Eniolabi Service Hub"
3. Click **"Create"**
4. Copy the **16-character password** (format: `xxxx xxxx xxxx xxxx`)

### Step 3: Update Environment Variables

**Edit `/var/www/eniolabi.com/.env.local`:**

Find this line:
```env
SMTP_PASS=YOUR_GMAIL_APP_PASSWORD_HERE
```

Replace with your actual app password (remove spaces):
```env
SMTP_PASS=xxxxxxxxxxxxxxxx
```

**IMPORTANT:** Keep the spaces in the password when copying, but remove them in the .env file!

---

## 📝 Current Environment Configuration

Your `.env.local` file is already configured with:

```env
# Email Configuration (Gmail SMTP + Cloudflare Email Routing)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=damilareeniolabi@gmail.com
SMTP_PASS=YOUR_GMAIL_APP_PASSWORD_HERE  # ← UPDATE THIS!
SMTP_FROM=admin@eniolabi.com

# Email Addresses (Cloudflare Email Routing → damilareeniolabi@gmail.com)
ADMIN_EMAIL=admin@eniolabi.com
SUPPORT_EMAIL=support@eniolabi.com
REQUEST_EMAIL=request@eniolabi.com
CONTACT_EMAIL=eniolabi@eniolabi.com
EMAIL_FROM=Eniolabi Service Hub <admin@eniolabi.com>
```

**Only action needed:** Replace `YOUR_GMAIL_APP_PASSWORD_HERE` with your Gmail App Password

---

## 🧪 Testing Email Functionality

### Step 1: Update Environment Variable
```bash
nano /var/www/eniolabi.com/.env.local
# Update SMTP_PASS with your Gmail App Password
# Save and exit (Ctrl+X, Y, Enter)
```

### Step 2: Restart Application
```bash
pm2 restart eniolabi.com
```

### Step 3: Test Email Sending
```bash
cd /var/www/eniolabi.com
node scripts/test-email.js
```

### Step 4: Check Logs
```bash
pm2 logs eniolabi.com --lines 50
```

Look for:
- ✅ `📧 Email sent successfully: <message-id>`
- ❌ `📧 Email sending failed:` (if error)

---

## 📧 Email Features in the Application

### Automatic Notifications

1. **Service Status Changes**
   - When a service goes ONLINE/OFFLINE
   - Sent to admin email
   - Beautiful HTML email with status badge

2. **System Alerts**
   - Critical system events
   - Warning notifications
   - Error alerts

3. **User Notifications** (via tRPC)
   - Account notifications
   - Security alerts
   - General updates

### Manual Email Sending

All emails are sent through the `sendServiceStatusNotification()` and `sendSystemAlert()` functions in `/src/lib/email.ts`.

---

## 🔍 Verification Checklist

### Outgoing Email Verification
- [ ] Gmail App Password generated
- [ ] `.env.local` updated with app password
- [ ] Application restarted (`pm2 restart eniolabi.com`)
- [ ] Test email sent successfully
- [ ] Email received in user's inbox
- [ ] FROM address shows as `admin@eniolabi.com`

### Incoming Email Verification
- [ ] Send test email TO `admin@eniolabi.com`
- [ ] Email appears in `damilareeniolabi@gmail.com` inbox
- [ ] Send test email TO `support@eniolabi.com`
- [ ] Email appears in `damilareeniolabi@gmail.com` inbox

---

## 🚨 Troubleshooting

### Error: "Invalid login: 535-5.7.8 Username and Password not accepted"
**Solution:**
1. Verify 2FA is enabled on Gmail
2. Generate a NEW App Password
3. Remove ALL spaces from the password
4. Update `.env.local` file
5. Restart application: `pm2 restart eniolabi.com`

### Error: "Connection timeout"
**Solution:**
1. Check firewall: `sudo ufw status`
2. Verify SMTP port 587 is open
3. Test connection: `telnet smtp.gmail.com 587`

### Error: "Self signed certificate"
**Solution:**
Already fixed! The code uses `rejectUnauthorized: true` for secure TLS.

### Emails being sent but not received
**Solution:**
1. Check spam folder
2. Verify Cloudflare Email Routing is active
3. Test with a different recipient email

---

## 📊 Email Sending Limits

### Gmail SMTP Limits
- **Daily limit:** 500 emails per day
- **Per minute:** ~20 emails
- **Recommendation:** Implement rate limiting if sending bulk emails

### Best Practices
1. **Don't send spam** - Only send necessary notifications
2. **Use templates** - Keep email content professional
3. **Monitor logs** - Check for delivery failures
4. **Handle bounces** - Implement bounce handling

---

## 🔐 Security Best Practices

### ✅ Already Implemented
- App Password instead of actual Gmail password
- Environment variables for sensitive data
- Secure TLS connection
- Professional FROM addresses

### 🚨 IMPORTANT
1. **Never commit** `.env.local` to git
2. **Never share** your Gmail App Password
3. **Rotate passwords** periodically (every 90 days)
4. **Monitor access** - Check Gmail account activity regularly

---

## 📞 Quick Reference

### Email Addresses
```
Admin:    admin@eniolabi.com
Support:  support@eniolabi.com
Request:  request@eniolabi.com
Contact:  eniolabi@eniolabi.com
```

### Configuration Files
```
Environment:  /var/www/eniolabi.com/.env.local
Email Lib:    /src/lib/email.ts
Test Script:  /scripts/test-email.js
```

### Useful Commands
```bash
# Restart application
pm2 restart eniolabi.com

# Check logs
pm2 logs eniolabi.com

# Test email
node scripts/test-email.js

# Verify SMTP
telnet smtp.gmail.com 587
```

---

## ✨ Next Steps

1. **Generate Gmail App Password** (5 minutes)
2. **Update `.env.local`** (1 minute)
3. **Restart application** (`pm2 restart eniolabi.com`)
4. **Test email sending** (`node scripts/test-email.js`)
5. **Verify emails received** (check your Gmail inbox)

Once complete, your email system will be **fully operational**! 🎉

---

**Support:** If you encounter issues, check PM2 logs and verify all credentials are correct.
