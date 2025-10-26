# 🤖 OPTIMIZED CLAUDE CLI PROMPT - ENIOLABI SERVICE HUB

**Last Updated:** October 24, 2025  
**Application:** Eniolabi Service Management Platform  
**Stack:** Next.js 14.2.32 + tRPC + Prisma + PostgreSQL + React 18  
**Mode:** PRODUCTION (PM2 on port 3003)

---

## 🎯 PROJECT CONTEXT & MISSION

### What This Application Does
Enterprise service monitoring and management platform that:
- Monitors backend services (Homeassistant, Node-RED, Uptimekuma, Plex, Portainer, Zigbee2MQTT, n8n, Mailchimp, Nginx, Docker)
- Provides real-time health dashboards and analytics
- Manages users with role-based access (ADMIN, POWER_USER, GUEST)
- Sends notifications for service status changes
- Tracks incidents and maintenance windows
- Provides audit logging for security compliance

### Critical Production Setup
```
Frontend:  http://localhost:3003 → https://eniolabi.com (Nginx)
Backend:   tRPC API on same server (port 3003)
Database:  PostgreSQL on port 5433
Cache:     Redis on port 6380
Process:   PM2 managed (eniolabi-service-hub)
```

### ⚠️ NEVER MODIFY THESE
- Port 3003 (Nginx configured)
- Database ports (5433, 6380)
- PM2 process name
- NextAuth configuration

---

## 🔴 CRITICAL ISSUES REQUIRING FIXES

### Issue #1: Analytics Dashboard - WRONG METRICS
**Location:** `/src/app/admin/analytics/page.tsx`  
**Symptoms:**
- Uptime showing "healthy" value of 0%
- Service uptime metrics all incorrect
- Response time metrics wrong
- Health scores not accurate
- Service Status Distribution empty

**Root Cause:** Data transformation logic in analytics.ts returning incorrect values or tRPC query not fetching correct data

**Backend Routes Involved:**
- `trpc.analytics.getSystemOverview.useQuery({})` 
- `trpc.analytics.getServiceMetrics.useQuery({timeRange})`
- `trpc.analytics.getAlertsOverview.useQuery({timeRange})`
- `trpc.analytics.getTimeSeriesData.useQuery({timeRange, metrics})`
- `trpc.analytics.getServiceHealthMetrics.useQuery({timeRange})`

**Testing Steps:**
1. Check database: `SELECT * FROM "service_status" ORDER BY "checkedAt" DESC LIMIT 10;`
2. Verify analytics router returns correct data via browser DevTools
3. Check if ServiceStatus table has proper data
4. Validate timeRange calculation in backend

---

### Issue #2: System Health - WRONG METRIC READINGS
**Location:** `/src/app/admin/health/page.tsx`  
**Symptoms:**
- System over-metric showing wrong values
- All components showing "major outage" even if healthy
- Trends chart has no plot data
- Health score calculation incorrect

**Root Cause:** `useHealthMonitoring` hook or backend health router returning bad data

**Affected Components:**
- `HealthOverview` - Health score, recent issues
- `ComponentsView` - Component status cards
- `TrendsView` - Health score and response time trends
- `HealthSettings` - Settings view

**Testing Steps:**
1. Check `useHealthMonitoring` hook: `/src/features/health-monitoring/hooks/useHealthMonitoring.ts`
2. Verify health router endpoint
3. Check if systemHealth data structure is correct
4. Test with curl to health endpoint

---

### Issue #3: System Health Settings - NO SAVE NOTIFICATION
**Location:** `/src/app/admin/health/page.tsx` - `HealthSettings` component  
**Symptoms:**
- Save Settings button exists but clicking doesn't show confirmation
- No success/error toast notification appears
- User doesn't know if settings saved

**Root Cause:** 
- Save button likely doesn't have mutation handler
- No integration with `useNotifications()` context
- Button not wired to `systemSettings.update` tRPC call

**Expected Behavior:**
- User clicks "Save Settings"
- Shows loading state on button
- On success: Green toast "Settings saved successfully"
- On error: Red toast with error message
- Button returns to normal state

---

### Issue #4: System Health/Maintenance - DUPLICATE FUNCTIONALITY
**Location:** 
- `/src/app/admin/health/page.tsx` - MaintenanceView tab
- `/src/app/admin/maintenance-windows/page.tsx`

**Symptoms:**
- Two pages do similar things
- Unclear which to use
- Maintenance data might sync incorrectly

**Action Required:**
- Move System Health/Maintenance tab functionality INTO `/admin/maintenance-windows/`
- Remove maintenance tab from health page
- Keep only health-specific tabs: Overview, Components, Incidents, Trends, Settings

---

### Issue #5: System Status - TOGGLE BUTTONS DON'T WORK
**Location:** `/src/app/admin/system-settings/page.tsx` or similar  
**Symptoms:**
- Maintenance Mode toggle doesn't toggle
- Debug Mode toggle doesn't work
- Other important toggle buttons unresponsive

**Affected Toggles:**
- Maintenance Mode (should call `systemSettings.toggleMaintenanceMode`)
- Debug Mode (should call `systemSettings.toggleDebugMode`)
- Auto Refresh toggle in health settings
- Email/Slack alert toggles

**Root Cause:** 
- Toggle handlers might not be calling mutation
- State might not be updating properly
- Missing error handling

**Testing:** Each toggle should:
1. Call the correct tRPC mutation
2. Update local state immediately
3. Show loading indicator while saving
4. Show toast on success/error

---

### Issue #6: Notification Preferences - ALL TOGGLES BROKEN
**Location:** `/src/app/notifications/settings/page.tsx`  
**Symptoms:**
- Toggle buttons don't work
- Notification Management action doesn't work
- View Notifications doesn't work
- Delete All doesn't work (nothing gets deleted)

**Expected Features:**
- Toggle notification types (email, push, slack, webhook)
- Toggle frequency (immediate, digest, scheduled)
- Manage notification sources
- View all notifications
- Delete all notifications
- Clear archive

**Root Cause:**
- No mutation handlers on buttons
- Missing integration with notifications router
- Possibly missing tRPC endpoints

**Required Endpoints (check if exist):**
- `notifications.updatePreferences` - Toggle notification settings
- `notifications.getAllNotifications` - List notifications
- `notifications.deleteAll` - Delete all notifications
- `notifications.clearArchive` - Clear archived notifications

---

### Issue #7: Audit Logs - "Cannot read properties of undefined (reading 'auditLog')"
**Location:** `/src/app/admin/audit-logs/page.tsx`  
**Error Details:** "Cannot read properties of undefined (reading 'auditLog')"  
**Symptoms:**
- Page shows "Error Loading Audit Logs"
- No audit logs display
- Query error from tRPC

**Root Cause:** 
- Data structure mismatch: backend returns `{ auditLog: [...] }` but frontend expects flat array
- OR backend query returning undefined
- OR missing `include` in Prisma query

**tRPC Endpoint:** `trpc.auditLogs.getAll.useQuery()`

**Fix Required:**
1. Check backend `/src/server/routers/auditLogs.ts` - `getAll` procedure
2. Verify Prisma query includes `user` relationship
3. Match data structure between frontend expectations and backend response
4. Frontend currently expects `auditLogs` array directly, not wrapped in object

**Testing:**
```bash
# In browser DevTools Network tab, check tRPC response structure
# Should be either:
# { result: { data: [{...}, ...] } }  # OR
# { result: { data: { auditLog: [{...}, ...] } } }
```

---

## 🏗️ CODEBASE ARCHITECTURE REFERENCE

### File Structure
```
/src/
├── app/                          # Next.js App Router pages
│   ├── admin/
│   │   ├── analytics/page.tsx    # ❌ BROKEN - analytics metrics
│   │   ├── health/page.tsx       # ❌ BROKEN - health metrics + maintenance
│   │   ├── system-settings/page.tsx  # ❌ BROKEN - toggle buttons
│   │   ├── audit-logs/page.tsx   # ❌ BROKEN - data undefined
│   │   └── notifications/page.tsx    # ❌ BROKEN - toggle buttons
│   ├── notifications/settings/page.tsx # ❌ BROKEN - all toggles
│   └── ...
├── server/routers/               # tRPC backend
│   ├── _app.ts                   # Main router (combines all)
│   ├── analytics.ts              # ⚠️ Metrics logic may be wrong
│   ├── auditLogs.ts              # ⚠️ Data structure issue
│   ├── health.ts                 # ⚠️ Health calculation issue
│   ├── systemSettings.ts         # ⚠️ Missing save notification
│   ├── notifications.ts          # ⚠️ Missing handlers
│   └── ...
├── components/                   # Reusable UI components
├── features/                     # Feature-specific components
├── hooks/                        # Custom React hooks
├── lib/                          # Utilities and helpers
├── contexts/                     # React contexts (NotificationContext)
└── shared/                       # Shared types
```

### Key Backend Routers (tRPC)
| Router | File | Purpose | Status |
|--------|------|---------|--------|
| `analytics` | `analytics.ts` | System metrics, charts data | ⚠️ Data wrong |
| `health` | `health.ts` | System health monitoring | ⚠️ Data wrong |
| `auditLogs` | `auditLogs.ts` | Audit trail | ⚠️ Data structure |
| `systemSettings` | `systemSettings.ts` | Global config | ⚠️ Missing handlers |
| `notifications` | `notifications.ts` | Alert system | ⚠️ Incomplete |
| `users` | `users.ts` | User management | ✅ Working |
| `notes` | `notes.ts` | User notes | ✅ Working |

### Key Contexts
- `NotificationContext` (`/src/contexts/NotificationContext.tsx`) - Toast notifications
  - **Method:** `addToast({ type, title, message })`
  - **Types:** 'success' | 'error' | 'info' | 'warning'

### Critical Hooks
- `useHealthMonitoring` - Fetch health data and sync
- `useNotifications` - Access notification context
- `trpc.*` - tRPC hooks for mutations and queries

---

## 📊 DATABASE SCHEMA KEY TABLES

### SystemSettings (Configuration)
```sql
CREATE TABLE "system_settings" (
  id TEXT PRIMARY KEY,
  "healthCheckInterval" INT DEFAULT 300,
  "notificationRetention" INT DEFAULT 30,
  "maxRetryAttempts" INT DEFAULT 3,
  "timeoutThreshold" INT DEFAULT 5000,
  "maintenanceMode" BOOLEAN DEFAULT false,
  "debugMode" BOOLEAN DEFAULT false,
  "updatedAt" TIMESTAMP,
  "updatedBy" TEXT
);
```

### AuditLog (Security)
```sql
CREATE TABLE "audit_logs" (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  action TEXT,        -- LOGIN, LOGOUT, etc.
  details TEXT,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  success BOOLEAN DEFAULT true,
  metadata JSONB,
  "createdAt" TIMESTAMP DEFAULT now()
);
```

### Service + ServiceStatus (Monitoring)
```sql
-- Time-series health checks
CREATE TABLE "service_status" (
  id TEXT PRIMARY KEY,
  "serviceId" TEXT,
  status TEXT,        -- ONLINE|WARNING|ERROR|OFFLINE
  "responseTime" INT,
  "statusCode" INT,
  "errorMessage" TEXT,
  "checkedAt" TIMESTAMP
);
```

---

## 🔄 COMMON PATTERNS IN CODEBASE

### Toast Notification Pattern
```typescript
import { useNotifications } from '@/contexts/NotificationContext'

function MyComponent() {
  const { addToast } = useNotifications()
  
  const handleSave = async () => {
    try {
      await mutation()
      addToast({
        type: 'success',
        title: 'Success',
        message: 'Settings saved successfully'
      })
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message
      })
    }
  }
}
```

### tRPC Mutation Pattern
```typescript
import { trpc } from '@/lib/trpc'

function MyComponent() {
  const { mutate, isPending } = trpc.systemSettings.update.useMutation({
    onSuccess: () => {
      addToast({ type: 'success', title: 'Saved', message: 'Settings saved' })
    },
    onError: (error) => {
      addToast({ type: 'error', title: 'Error', message: error.message })
    }
  })
  
  return (
    <button onClick={() => mutate(data)} disabled={isPending}>
      {isPending ? 'Saving...' : 'Save'}
    </button>
  )
}
```

### Toggle Button Pattern
```typescript
const [isEnabled, setIsEnabled] = useState(false)
const { mutate, isPending } = trpc.someRouter.toggle.useMutation({
  onSuccess: (data) => setIsEnabled(data.isEnabled)
})

<button
  onClick={() => mutate()}
  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
    isEnabled ? 'bg-blue-600' : 'bg-gray-200'
  }`}
  disabled={isPending}
>
  <span className={`inline-block h-4 w-4 rounded-full bg-white transform transition ${
    isEnabled ? 'translate-x-6' : 'translate-x-1'
  }`} />
</button>
```

---

## ✅ DEVELOPMENT WORKFLOW

### Before Starting Work
```bash
# 1. Check current status
pm2 status

# 2. Verify domain is up
curl -I https://eniolabi.com

# 3. Check logs for errors
pm2 logs eniolabi-service-hub --lines 20
```

### After Making Changes
```bash
# 1. Build production assets
npm run build

# 2. Restart PM2 process
pm2 restart eniolabi-service-hub

# 3. Verify site loads
curl -I https://eniolabi.com

# 4. Check logs for new errors
pm2 logs eniolabi-service-hub --lines 50
```

### Testing Checklist (After Each Fix)
```
✅ Homepage loads (https://eniolabi.com)
✅ Dashboard loads (https://eniolabi.com/dashboard)
✅ Analytics dashboard shows correct metrics
✅ System health shows correct metrics
✅ Health settings save button shows toast
✅ Toggle buttons work (maintenance, debug, alerts)
✅ Notification preferences toggles work
✅ Audit logs load without error
✅ No console errors (F12 → Console tab)
✅ No network 500 errors
```

---

## 🎯 FIX PRIORITY ORDER

**Do these fixes in this order:**

1. ✅ **FIRST:** Audit Logs - Fix data structure error (easiest, will show if backend is working)
2. ✅ **SECOND:** System Settings - Add toast notifications on save
3. ✅ **THIRD:** Toggle Buttons - Wire up maintenance/debug mode toggles
4. ✅ **FOURTH:** Notification Preferences - Fix all toggles and actions
5. ✅ **FIFTH:** System Health - Fix health metrics calculations
6. ✅ **SIXTH:** Analytics Dashboard - Fix metrics and charts
7. ✅ **SEVENTH:** Consolidate - Move maintenance from health page to maintenance-windows page

**After each fix:** Test on production (https://eniolabi.com) and request user to verify

---

## 📝 INSTRUCTIONS FOR CLAUDE CLI

When using Claude CLI to fix these issues:

1. **Read the file first** - Understand current implementation
2. **Identify the problem** - Find what's causing the issue
3. **Check backend** - Verify tRPC endpoint returns correct data
4. **Fix frontend** - Update component to handle data correctly
5. **Add notifications** - Use NotificationContext for user feedback
6. **Test thoroughly** - Build and restart PM2, then verify on https://eniolabi.com
7. **Report results** - Tell user which fix is complete and ready for testing

### Example CLI Command
```bash
claude run "Fix audit logs - data structure error. Check backend response in \
/src/server/routers/auditLogs.ts getAll procedure. Frontend expects flat array \
but backend may return wrapped object. Also check if user relationship is included."
```

---

## 🔍 DEBUGGING TIPS

### Check Backend Data
Open browser DevTools → Network tab → filter "trpc" → click request → Response tab

### Check Frontend State
```javascript
// In browser console:
// Check what tRPC query returned
window.__TRPC_DEBUG__ // May have debug info
```

### Check Database Directly
```bash
# SSH to server and connect to PostgreSQL
psql -h localhost -p 5433 -U your_user -d eniolabi_service_hub

# Sample queries
SELECT COUNT(*) FROM "service_status";
SELECT * FROM "audit_logs" ORDER BY "createdAt" DESC LIMIT 5;
SELECT * FROM "system_settings" ORDER BY "updatedAt" DESC LIMIT 1;
```

### Check PM2 Logs
```bash
pm2 logs eniolabi-service-hub --lines 100 | grep -i error
pm2 logs eniolabi-service-hub --lines 100 | grep -i "trpc\|mutation"
```

---

## 🚀 SUCCESS METRICS

Fix is complete when:
1. ✅ No error messages in browser console
2. ✅ No network 500 errors in DevTools
3. ✅ Data displays correctly on page
4. ✅ User interactions work (toggles, saves, etc.)
5. ✅ Toast notifications appear as expected
6. ✅ PM2 logs show no errors
7. ✅ Page still loads after PM2 restart
8. ✅ Production domain remains functional (https://eniolabi.com)

---

## 📞 KEY FILES TO REFERENCE

**Frontend Pages:**
- `/src/app/admin/analytics/page.tsx` - Analytics page
- `/src/app/admin/health/page.tsx` - Health monitoring page
- `/src/app/admin/system-settings/page.tsx` - System settings
- `/src/app/admin/audit-logs/page.tsx` - Audit logs
- `/src/app/notifications/settings/page.tsx` - Notification settings

**Backend Routers:**
- `/src/server/routers/analytics.ts` - Analytics data
- `/src/server/routers/health.ts` - Health calculations
- `/src/server/routers/systemSettings.ts` - Settings mutations
- `/src/server/routers/auditLogs.ts` - Audit log queries
- `/src/server/routers/notifications.ts` - Notification logic

**Utilities:**
- `/src/contexts/NotificationContext.tsx` - Toast context
- `/src/lib/trpc.ts` - tRPC client setup
- `/src/features/health-monitoring/hooks/useHealthMonitoring.ts` - Health hook

---

**END OF PROMPT**

This prompt has been optimized for Claude CLI and includes:
- Complete codebase context
- All 7 critical issues with detailed symptoms and root causes
- File locations and line numbers
- Database schema reference
- Code patterns and examples
- Testing procedures
- Priority order for fixes
- Debugging tips
- Success metrics

