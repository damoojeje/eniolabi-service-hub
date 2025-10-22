# 📧 Outlook Email Setup Guide

This guide explains how to configure Outlook email for the Eniolabi Service Hub application using OAuth2 or SMTP authentication.

## 📋 Email Addresses (No Cloudflare Changes Needed)

Your Cloudflare email forwarding will work exactly the same:

| Email Address | Purpose | Cloudflare Forwarding |
|---------------|---------|----------------------|
| `admin@eniolabi.com` | Administrative notifications | → `damilareeniolabi@gmail.com` |
| `support@eniolabi.com` | User support requests | → `damilareeniolabi@gmail.com` |
| `request@eniolabi.com` | Service requests | → `damilareeniolabi@gmail.com` |
| `eniolabi@eniolabi.com` | General contact | → `damilareeniolabi@gmail.com` |

## 🔧 Option 1: Simple SMTP Setup (Recommended)

### Step 1: Enable SMTP Authentication

1. **Sign in to Outlook.com** with `eniolabidamilare@outlook.com`
2. **Go to Settings** → Mail → Sync email
3. **Enable "Less secure app access"** or **"Allow less secure apps"**
4. **Note your password** (the one you use to sign in)

### Step 2: Update Configuration

Update `ecosystem.config.js`:

```javascript
env: {
  // ... other variables
  SMTP_HOST: 'smtp-mail.outlook.com',
  SMTP_PORT: '587',
  SMTP_USER: 'eniolabidamilare@outlook.com',
  SMTP_PASS: 'your-outlook-password', // Your regular Outlook password
  SMTP_SECURE: 'false',
  EMAIL_FROM: 'Eniolabi Service Hub <admin@eniolabi.com>',
  // ... other email addresses
}
```

### Step 3: Test Configuration

```bash
# Test the email configuration
node -e "
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransporter({
  host: 'smtp-mail.outlook.com',
  port: 587,
  secure: false,
  auth: {
    user: 'eniolabidamilare@outlook.com',
    pass: 'your-outlook-password'
  },
  tls: {
    ciphers: 'SSLv3',
    rejectUnauthorized: false
  }
});

transporter.verify((error, success) => {
  if (error) {
    console.log('❌ Email config error:', error.message);
  } else {
    console.log('✅ Email config OK! Server is ready to send emails');
  }
});
"
```

## 🔐 Option 2: OAuth2 Setup (Advanced)

If you prefer OAuth2 for better security:

### Step 1: Register Azure App

1. **Go to Azure Portal** (portal.azure.com)
2. **Azure Active Directory** → App registrations → New registration
3. **Name**: "Eniolabi Service Hub"
4. **Redirect URI**: `http://localhost:3003/auth/outlook/callback`
5. **Note the Application ID and Directory ID**

### Step 2: Configure API Permissions

1. **API permissions** → Add a permission
2. **Microsoft Graph** → Application permissions
3. **Add**: `Mail.Send`, `User.Read`
4. **Grant admin consent**

### Step 3: Create Client Secret

1. **Certificates & secrets** → New client secret
2. **Description**: "Email Service Secret"
3. **Expires**: 24 months
4. **Copy the secret value**

### Step 4: Update Configuration

```javascript
env: {
  // ... other variables
  OUTLOOK_CLIENT_ID: 'your-application-id',
  OUTLOOK_CLIENT_SECRET: 'your-client-secret',
  OUTLOOK_TENANT_ID: 'your-tenant-id',
  OUTLOOK_REDIRECT_URI: 'http://localhost:3003/auth/outlook/callback',
  // ... other email addresses
}
```

## 🚀 Deployment Steps

### 1. Update Password

Edit `ecosystem.config.js` and replace:
```javascript
SMTP_PASS: 'your-outlook-password'
```
With your actual Outlook password.

### 2. Deploy to Production

```bash
# Run the production deployment script
./scripts/deploy-production.sh
```

### 3. Test Email Functionality

```bash
# Check if the application is running
pm2 status

# View logs
pm2 logs eniolabi-service-hub

# Test sending an email
curl -X POST https://eniolabi.com/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"to": "admin@eniolabi.com", "subject": "Test", "text": "Test email"}'
```

## 🧪 Testing Email Flow

1. **Send email to**: `admin@eniolabi.com`
2. **Check Cloudflare forwarding**: Email should arrive at `damilareeniolabi@gmail.com`
3. **Test from application**: Create/update services to trigger notifications

## 🔒 Security Considerations

1. **Password Security**: Use a strong, unique password for your Outlook account
2. **Environment Variables**: Never commit passwords to version control
3. **Rate Limiting**: Outlook has sending limits (300 emails/day for free accounts)
4. **Spam Prevention**: Use proper email headers and content

## 🚨 Troubleshooting

### Common Issues

1. **"Invalid login" error**:
   - Check if SMTP authentication is enabled
   - Verify the email address and password
   - Try using an App Password instead

2. **"Connection timeout" error**:
   - Check firewall settings
   - Verify SMTP settings (smtp-mail.outlook.com:587)
   - Check internet connectivity

3. **"Authentication failed" error**:
   - Enable "Less secure app access" in Outlook
   - Or use an App Password
   - Check if 2FA is enabled (may need App Password)

### Debug Commands

```bash
# Check PM2 status
pm2 status

# View application logs
pm2 logs eniolabi-service-hub --lines 50

# Restart application
pm2 restart eniolabi-service-hub

# Test SMTP connection
telnet smtp-mail.outlook.com 587
```

## 📞 Support

If you encounter issues:

1. **Check logs**: `pm2 logs eniolabi-service-hub`
2. **Verify Outlook settings**: Ensure SMTP is enabled
3. **Test connection**: Use the debug commands above
4. **Check Cloudflare**: Verify email forwarding is active

---

**Last Updated**: October 6, 2025
**Status**: Production Ready
**Outlook Account**: eniolabidamilare@outlook.com
