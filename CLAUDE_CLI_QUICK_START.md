# ⚡ CLAUDE CLI - QUICK START GUIDE

## 🎯 What to Do

You have **7 critical issues** to fix. Use the main prompt at `/var/www/eniolabi.com/CLAUDE_CLI_OPTIMIZED_PROMPT.md`

---

## 📋 ISSUES AT A GLANCE

| # | Issue | Location | Symptom | Priority |
|---|-------|----------|---------|----------|
| 1 | Audit Logs Error | `/src/app/admin/audit-logs/page.tsx` | Cannot read undefined 'auditLog' | 🔴 FIRST |
| 2 | System Settings - No Toast | `/src/app/admin/health/page.tsx` | Save button doesn't notify user | 🟠 SECOND |
| 3 | Toggle Buttons | `/src/app/admin/system-settings/page.tsx` | Maintenance/Debug mode don't work | 🟠 THIRD |
| 4 | Notification Toggles | `/src/app/notifications/settings/page.tsx` | All notification toggles broken | 🟠 FOURTH |
| 5 | Health Metrics Wrong | `/src/app/admin/health/page.tsx` | Shows major outage when healthy | 🟡 FIFTH |
| 6 | Analytics Wrong | `/src/app/admin/analytics/page.tsx` | All metrics incorrect | 🟡 SIXTH |
| 7 | Duplicate Features | `/src/app/admin/health/page.tsx` | Maintenance tab duplicates another page | 🟡 SEVENTH |

---

## 🚀 WORKFLOW

### For Each Issue:
1. **Read** the issue description in the main prompt
2. **Understand** what needs to be fixed
3. **Run** Claude CLI with specific instructions
4. **Test** on production (`https://eniolabi.com`)
5. **Confirm** with user before moving to next issue

### Example Commands

```bash
# Issue #1 - Audit Logs
claude run "Fix audit logs error. Backend: /src/server/routers/auditLogs.ts \
Frontend: /src/app/admin/audit-logs/page.tsx. The error 'Cannot read \
properties of undefined (reading auditLog)' suggests data structure mismatch. \
Verify backend returns flat array and includes user relationship."

# Issue #2 - Save Toast
claude run "Add success toast to HealthSettings save button in \
/src/app/admin/health/page.tsx. When user clicks 'Save Settings', call \
systemSettings.update mutation and show toast notification using \
useNotifications context."

# Issue #3 - Toggle Buttons
claude run "Wire up toggle buttons in /src/app/admin/system-settings/page.tsx. \
Maintenance Mode and Debug Mode toggles should call systemSettings.toggleMaintenanceMode \
and systemSettings.toggleDebugMode mutations respectively. Show toast on success/error."
```

---

## ✅ AFTER EACH FIX

```bash
# 1. Build
npm run build

# 2. Restart
pm2 restart eniolabi-service-hub

# 3. Verify
curl -I https://eniolabi.com

# 4. Check logs
pm2 logs eniolabi-service-hub --lines 20
```

---

## 🔧 KEY FILES BY ISSUE

### Issue #1: Audit Logs
- **Backend:** `/src/server/routers/auditLogs.ts` (line 46)
- **Frontend:** `/src/app/admin/audit-logs/page.tsx` (line 33)
- **Context:** Query expects array, backend may return object

### Issue #2: System Health Save
- **File:** `/src/app/admin/health/page.tsx` (line 887)
- **Component:** `HealthSettings` function
- **Need:** Wire up save button to mutation + toast

### Issue #3: Toggle Buttons
- **File:** `/src/app/admin/system-settings/page.tsx`
- **Toggles:** Maintenance Mode, Debug Mode
- **Backend:** `systemSettings.toggleMaintenanceMode()` exists

### Issue #4: Notification Toggles
- **File:** `/src/app/notifications/settings/page.tsx`
- **Toggles:** Email, Push, Slack, Webhook, etc.
- **Endpoint:** Check if `notifications.updatePreferences` exists

### Issue #5: Health Metrics
- **File:** `/src/app/admin/health/page.tsx`
- **Hook:** `useHealthMonitoring` from health-monitoring features
- **Problem:** Data transformation or backend calculation

### Issue #6: Analytics Metrics
- **File:** `/src/app/admin/analytics/page.tsx` (line 171)
- **Backend:** `/src/server/routers/analytics.ts` (line 44)
- **Problem:** Metrics calculations incorrect

### Issue #7: Duplicate Maintenance
- **Current:** `/src/app/admin/health/page.tsx` (MaintenanceView)
- **Target:** `/src/app/admin/maintenance-windows/page.tsx`
- **Action:** Move functionality, remove from health page

---

## 🎯 SUCCESS CHECKLIST

After each fix, verify on production:

```
Issue #1 - Audit Logs
  ✅ https://eniolabi.com/admin/audit-logs loads
  ✅ Shows audit log table with data
  ✅ No error message displayed
  ✅ Can filter and search logs

Issue #2 - System Health Save
  ✅ https://eniolabi.com/admin/health
  ✅ Settings tab visible
  ✅ Click "Save Settings" → Green toast appears
  ✅ Toast says "Settings saved successfully"

Issue #3 - Toggle Buttons
  ✅ https://eniolabi.com/admin/system-settings
  ✅ Maintenance Mode toggle works (changes state)
  ✅ Debug Mode toggle works (changes state)
  ✅ Green toast appears on success

Issue #4 - Notification Toggles
  ✅ https://eniolabi.com/notifications/settings
  ✅ All toggle buttons respond to clicks
  ✅ State changes immediately
  ✅ Success toast appears

Issue #5 - Health Metrics
  ✅ https://eniolabi.com/admin/health
  ✅ Health score not showing "MAJOR_OUTAGE"
  ✅ Component status cards show correct data
  ✅ Trends chart has data plot

Issue #6 - Analytics Metrics
  ✅ https://eniolabi.com/admin/analytics
  ✅ Uptime percentage shows correct value (not 0%)
  ✅ Service metrics accurate
  ✅ Charts display properly

Issue #7 - Duplicate Maintenance
  ✅ Health page has no Maintenance tab
  ✅ Maintenance-windows page has all features
  ✅ No data loss from consolidation
```

---

## 💾 IMPORTANT BEFORE PUSHING CHANGES

1. **Build succeeds:** `npm run build` (no errors)
2. **No linting issues:** Check for TypeScript/ESLint errors
3. **Tests pass:** If any exist
4. **Production domain works:** `https://eniolabi.com` loads
5. **PM2 healthy:** `pm2 status` shows "online"

---

## 🆘 IF SOMETHING BREAKS

```bash
# Check logs
pm2 logs eniolabi-service-hub --lines 100

# Restart
pm2 restart eniolabi-service-hub

# Check database connection
psql -h localhost -p 5433 -U [user] -d eniolabi_service_hub -c "SELECT 1;"

# Rebuild if needed
npm run build && pm2 restart eniolabi-service-hub
```

---

## 📞 KEY COMMANDS

```bash
# Check status
pm2 status

# View logs
pm2 logs eniolabi-service-hub --lines 50

# Restart
pm2 restart eniolabi-service-hub

# Full rebuild + restart
npm run build && pm2 restart eniolabi-service-hub

# Verify site
curl -I https://eniolabi.com
```

---

**Use the main prompt for detailed context on each issue.**

**File:** `/var/www/eniolabi.com/CLAUDE_CLI_OPTIMIZED_PROMPT.md`

---
