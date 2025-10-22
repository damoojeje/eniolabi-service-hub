# 🔍 Upload Troubleshooting Guide

## Current Status

The profile picture upload works on `localhost:3003` but fails on `https://eniolabi.com`.

## Diagnostics Performed

1. **Upload Endpoint**: ✅ Accessible at `/api/upload/avatar` (returns 401 as expected)
2. **File Storage**: ✅ Files exist in `/var/www/eniolabi.com/public/uploads/avatars/`
3. **File Serving**: ✅ Files are served correctly via HTTPS
4. **Nginx Config**: ✅ `client_max_body_size` set to 10M
5. **Directory Permissions**: ✅ Directories are writable
6. **PM2 Process**: ✅ Running as user `olabi`

## Potential Issues

### 1. **Authentication Cookie Domain Issue**
- Cookies are set with `secure: true` and `sameSite: 'lax'`
- The cookie might not be sent with the upload request due to domain differences

### 2. **CORS or Security Headers**
- The Content Security Policy might be blocking the upload
- Check browser console for errors

### 3. **FormData Handling**
- The multipart/form-data might not be processed correctly in production

## Immediate Actions

### 1. **Check Browser Console**
When trying to upload on `eniolabi.com`:
1. Open Browser Developer Tools (F12)
2. Go to Network tab
3. Try uploading a file
4. Look for the `/api/upload/avatar` request
5. Check:
   - Status code
   - Request headers (especially cookies)
   - Response body

### 2. **Monitor Production Logs**
```bash
# In one terminal, watch the logs:
pm2 logs eniolabi-service-hub --lines 0 -f

# In another terminal or browser, try uploading
```

### 3. **Test with cURL**
```bash
# Get your session cookie from browser DevTools
# Network tab -> any authenticated request -> Request Headers -> Cookie

# Test upload with your actual session cookie:
curl -X POST https://eniolabi.com/api/upload/avatar \
  -H "Cookie: next-auth.session-token=YOUR_SESSION_TOKEN" \
  -F "file=@/path/to/test-image.jpg" \
  -v
```

## Potential Fixes

### Fix 1: Update Cookie Configuration
If cookies aren't being sent, try updating the auth configuration:

```javascript
// In src/lib/auth.ts
cookies: {
  sessionToken: {
    name: `next-auth.session-token`,
    options: {
      httpOnly: true,
      sameSite: 'lax',  // Could try 'none' for testing
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      domain: '.eniolabi.com',  // Add explicit domain
    }
  }
}
```

### Fix 2: Add Debug Logging
Add logging to the upload route to see what's happening:

```javascript
// In src/app/api/upload/avatar/route.ts
export async function POST(request: NextRequest) {
  console.log('🔍 Upload Headers:', Object.fromEntries(request.headers.entries()))
  console.log('🔍 Cookies:', request.cookies.getAll())
  // ... rest of the code
}
```

### Fix 3: Check Cloudflare Settings
1. Go to Cloudflare Dashboard
2. Check **Security** → **WAF** for any rules blocking uploads
3. Check **Speed** → **Optimization** and disable:
   - Auto Minify for JavaScript
   - Rocket Loader

### Fix 4: Direct Server Test
Bypass Cloudflare temporarily:
1. Add your server IP to `/etc/hosts`:
   ```
   YOUR_SERVER_IP eniolabi.com
   ```
2. Test upload directly to server
3. If it works, the issue is with Cloudflare

## Next Steps

1. **Share Browser Console Errors**: Any errors when uploading?
2. **Share Network Tab Details**: What's the response from `/api/upload/avatar`?
3. **PM2 Logs**: Run `pm2 logs` while uploading and share any output

The issue is most likely related to authentication cookies or Cloudflare interference.
