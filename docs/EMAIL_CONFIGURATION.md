# 📧 Email Configuration Guide

This guide explains how to configure email functionality for the Eniolabi Service Hub application.

## 📋 Email Addresses

The following email addresses are configured for the application:

| Email Address | Purpose | Cloudflare Forwarding |
|---------------|---------|----------------------|
| `admin@eniolabi.com` | Administrative notifications | → `damilareeniolabi@gmail.com` |
| `support@eniolabi.com` | User support requests | → `damilareeniolabi@gmail.com` |
| `request@eniolabi.com` | Service requests | → `damilareeniolabi@gmail.com` |
| `eniolabi@eniolabi.com` | General contact | → `damilareeniolabi@gmail.com` |

## 🔧 Configuration Steps

### 1. Gmail App Password Setup

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Copy the 16-character password

### 2. Update Environment Variables

Update the `ecosystem.config.js` file with your Gmail App Password:

```javascript
env: {
  // ... other variables
  SMTP_USER: 'damilareeniolabi@gmail.com',
  SMTP_PASS: 'your-16-character-app-password', // Replace this
  EMAIL_FROM: 'Eniolabi Service Hub <admin@eniolabi.com>',
  SUPPORT_EMAIL: 'support@eniolabi.com',
  REQUEST_EMAIL: 'request@eniolabi.com',
  ADMIN_EMAIL: 'admin@eniolabi.com',
  CONTACT_EMAIL: 'eniolabi@eniolabi.com'
}
```

### 3. Cloudflare Email Forwarding

The email forwarding is already configured in Cloudflare:

- **Domain**: `eniolabi.com`
- **Action**: Send to email
- **Destination**: `damilareeniolabi@gmail.com`
- **Status**: Active

## 🧪 Testing Email Functionality

### Test Email Sending

1. **Start the application**:
   ```bash
   pm2 start ecosystem.config.js
   ```

2. **Check logs**:
   ```bash
   pm2 logs eniolabi-service-hub
   ```

3. **Test service status notifications** by creating/updating services in the admin panel

### Test Email Receiving

1. **Send test email** to any of the configured addresses:
   - `admin@eniolabi.com`
   - `support@eniolabi.com`
   - `request@eniolabi.com`
   - `eniolabi@eniolabi.com`

2. **Check your Gmail** for forwarded emails

## 📧 Email Features

The application sends emails for:

- **Service Status Changes**: When services go online/offline
- **System Notifications**: Important system events
- **User Notifications**: Account-related notifications
- **Support Requests**: User support inquiries

## 🔒 Security Considerations

1. **App Password**: Never commit the Gmail App Password to version control
2. **Environment Variables**: Keep sensitive email credentials in environment variables
3. **Rate Limiting**: Gmail has rate limits for SMTP sending
4. **Spam Prevention**: Use proper email headers and content

## 🚨 Troubleshooting

### Common Issues

1. **"Invalid login" error**:
   - Check if 2FA is enabled
   - Verify the App Password is correct
   - Ensure the email address is correct

2. **"Connection timeout" error**:
   - Check firewall settings
   - Verify SMTP settings (smtp.gmail.com:587)
   - Check internet connectivity

3. **Emails not being received**:
   - Check Cloudflare email forwarding settings
   - Verify the destination email address
   - Check spam folder

### Debug Commands

```bash
# Check PM2 status
pm2 status

# View application logs
pm2 logs eniolabi-service-hub

# Restart application
pm2 restart eniolabi-service-hub

# Test email configuration
node -e "
const { createTransporter } = require('./src/lib/email.ts');
const transporter = createTransporter();
transporter.verify((error, success) => {
  if (error) console.log('Email config error:', error);
  else console.log('Email config OK:', success);
});
"
```

## 📞 Support

If you encounter issues with email configuration:

1. Check the application logs: `pm2 logs eniolabi-service-hub`
2. Verify Gmail App Password is correct
3. Test SMTP connection manually
4. Check Cloudflare email forwarding settings

---

**Last Updated**: October 6, 2025
**Status**: Production Ready
