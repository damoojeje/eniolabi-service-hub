# 📚 HOW TO USE THE OPTIMIZED CLAUDE CLI PROMPT

## 🎯 Overview

This guide explains how to use the two optimized prompt documents to effectively fix all 7 critical issues in the Eniolabi Service Hub application using Claude CLI.

---

## 📄 TWO DOCUMENTS PROVIDED

### 1. **CLAUDE_CLI_OPTIMIZED_PROMPT.md** (Main)
   - **Purpose:** Comprehensive context and understanding
   - **Content:** 
     - Full project context and mission
     - All 7 issues with detailed descriptions
     - Architecture reference
     - Database schema
     - Code patterns and examples
     - Debugging tips
     - Testing procedures
   - **Use:** Read before starting work, reference during fixes

### 2. **CLAUDE_CLI_QUICK_START.md** (Reference)
   - **Purpose:** Quick lookup and commands
   - **Content:**
     - Issues at a glance (table)
     - Workflow steps
     - Example Claude CLI commands
     - Key files by issue
     - Success checklist
   - **Use:** Quick reference, copy commands, verify fixes

---

## 🚀 STEP-BY-STEP WORKFLOW

### PHASE 1: PREPARATION

**Step 1.1** - Review Project Understanding
```bash
# Read the main prompt to understand the full project
cat /var/www/eniolabi.com/CLAUDE_CLI_OPTIMIZED_PROMPT.md | head -100

# Keep this open in editor for reference
```

**Step 1.2** - Verify Production Status
```bash
# Check that production is running
pm2 status

# Verify site is accessible
curl -I https://eniolabi.com

# Check recent logs (look for errors)
pm2 logs eniolabi-service-hub --lines 20
```

**Step 1.3** - Understand Issue Priorities
```
Priority Order (ALWAYS follow this):
1. Audit Logs - Simplest, tests backend/frontend connection
2. System Settings Toast - Easy, adds notifications
3. Toggle Buttons - Medium, wires up mutatio...ns
4. Notification Toggles - Medium, similar to #3
5. Health Metrics - Complex, data transformations
6. Analytics Metrics - Complex, calculations
7. Duplicate Features - Complex, refactoring
```

---

### PHASE 2: FIX EACH ISSUE

**For EVERY issue, follow this process:**

#### Step A: UNDERSTAND
```bash
# 1. Open the main prompt document
# 2. Find the issue in the "CRITICAL ISSUES REQUIRING FIXES" section
# 3. Read:
#    - Symptoms (what's wrong)
#    - Root cause (why it's wrong)
#    - Backend routes involved
#    - Expected behavior
```

#### Step B: CREATE CLAUDE CLI COMMAND
```bash
# Use the template from CLAUDE_CLI_QUICK_START.md
# OR create custom command based on issue details

# Example for Issue #1:
claude run "Fix audit logs error. Backend: /src/server/routers/auditLogs.ts \
Frontend: /src/app/admin/audit-logs/page.tsx. The error 'Cannot read \
properties of undefined (reading auditLog)' suggests data structure mismatch. \
Verify backend returns flat array and includes user relationship."

# Key points to include:
# - Which files to look at
# - What the problem is
# - What should be done
# - Link it to specific lines if possible
```

#### Step C: RUN CLAUDE CLI
```bash
# Execute the command
claude run "Your prompt here"

# Claude will:
# - Analyze the code
# - Identify the issue
# - Propose fixes
# - Show code changes
```

#### Step D: TEST LOCALLY (if possible)
```bash
# If you can run locally:
npm run build

# Check for build errors
# Check for TypeScript errors
```

#### Step E: DEPLOY TO PRODUCTION
```bash
# 1. Build
npm run build

# 2. Restart PM2
pm2 restart eniolabi-service-hub

# 3. Verify
curl -I https://eniolabi.com

# 4. Check logs
pm2 logs eniolabi-service-hub --lines 30
```

#### Step F: VERIFY FIX
```bash
# Use the checklist from CLAUDE_CLI_QUICK_START.md
# For each issue, there's a verification checklist

# Example for Issue #1 (Audit Logs):
✅ https://eniolabi.com/admin/audit-logs loads
✅ Shows audit log table with data
✅ No error message displayed
✅ Can filter and search logs

# Do NOT proceed to next issue until ALL items checked
```

#### Step G: CONFIRM WITH USER
```
Message to user:
"Issue #X FIXED ✅

What was done:
- [Brief description of fix]

Verification:
- [Show URL to test]
- [Show what user should see]
- [Mention any new features/behaviors]

Ready for next issue?"
```

---

## 📋 EXAMPLE: FIXING ISSUE #1 (AUDIT LOGS)

### Command
```bash
claude run "Fix audit logs error in /src/app/admin/audit-logs/page.tsx. \
Error: 'Cannot read properties of undefined (reading auditLog)'. \
Root cause: Data structure mismatch. Check /src/server/routers/auditLogs.ts \
line 46 - verify backend returns flat array not object. Frontend expects \
direct array but may be getting { auditLog: [...] }. Also ensure user \
relationship is included in Prisma query with 'include: { user: ... }'. \
Match data structures exactly."
```

### What Claude Will Do
1. Read both frontend and backend files
2. Compare data structures
3. Identify the mismatch
4. Show the fix
5. Explain the changes

### Testing
```bash
npm run build && pm2 restart eniolabi-service-hub
# Then visit: https://eniolabi.com/admin/audit-logs
# Should see table with audit logs, no errors
```

### User Confirmation
```
✅ Issue #1 Complete

Frontend: /src/app/admin/audit-logs/page.tsx fixed
Backend: /src/server/routers/auditLogs.ts updated
Status: Data structure corrected, query includes user

Test: https://eniolabi.com/admin/audit-logs
Expected: Audit log table displays with data
```

---

## 🔧 COMMON PATTERNS TO WATCH FOR

### Pattern 1: Toast Notifications
```typescript
// Always add this for user feedback
import { useNotifications } from '@/contexts/NotificationContext'

const { addToast } = useNotifications()

// After successful mutation:
addToast({
  type: 'success',
  title: 'Success',
  message: 'Operation completed'
})

// After error:
addToast({
  type: 'error',
  title: 'Error',
  message: error.message
})
```

### Pattern 2: tRPC Mutations
```typescript
// Wire up mutations with error handling
const { mutate, isPending } = trpc.someRouter.action.useMutation({
  onSuccess: (data) => {
    // Update state
    // Show success toast
  },
  onError: (error) => {
    // Show error toast
  }
})
```

### Pattern 3: Toggle Buttons
```typescript
// Toggle buttons need:
// 1. State management
// 2. Mutation handler
// 3. Loading indicator
// 4. Toast notification

const [isEnabled, setIsEnabled] = useState(false)
const { mutate, isPending } = trpc.router.toggle.useMutation({
  onSuccess: (data) => setIsEnabled(data.isEnabled)
})

<button onClick={() => mutate()} disabled={isPending}>
  {isPending ? 'Loading...' : 'Toggle'}
</button>
```

---

## 🎯 DEBUGGING CHECKLIST

If a fix isn't working:

```bash
# 1. Check TypeScript compilation
npm run build

# 2. Check PM2 logs for errors
pm2 logs eniolabi-service-hub --lines 100 | grep -i error

# 3. Check frontend console errors (F12 → Console)
# Look for network errors, type errors, etc.

# 4. Check network requests (F12 → Network)
# Filter for "trpc" to see API calls
# Look at Response tab to see data structure

# 5. Check database
psql -h localhost -p 5433 -U [user] -d eniolabi_service_hub
# Run queries from CLAUDE_CLI_OPTIMIZED_PROMPT.md

# 6. Restart everything
npm run build && pm2 restart eniolabi-service-hub && sleep 5 && curl -I https://eniolabi.com
```

---

## ✅ QUALITY CHECKLIST (BEFORE MOVING TO NEXT ISSUE)

For each fix, verify:

```
Code Quality:
  ✅ No TypeScript errors
  ✅ No ESLint warnings
  ✅ Code follows existing patterns
  ✅ Proper error handling
  ✅ User feedback (toast) included

Functionality:
  ✅ Feature works as expected
  ✅ No console errors
  ✅ No network 500 errors
  ✅ Loads on production domain

Testing:
  ✅ Tested on https://eniolabi.com (not localhost)
  ✅ Works in both light and dark themes
  ✅ Works on mobile viewport
  ✅ No regressions to other features

Production Safety:
  ✅ Build succeeds without errors
  ✅ PM2 status shows "online"
  ✅ Site still accessible after restart
  ✅ No data loss
```

---

## 🚦 STOP SIGNALS

**STOP and investigate if:**

```
🛑 Build fails with errors
🛑 PM2 shows "errored" or "stopped" status
🛑 https://eniolabi.com returns 5xx error
🛑 Browser shows persistent JavaScript errors
🛑 Database connection fails
🛑 Previous fixes stopped working

What to do:
1. Check PM2 logs: pm2 logs eniolabi-service-hub --lines 100
2. Check build output: npm run build
3. Restart: pm2 restart eniolabi-service-hub
4. If still broken: Restore previous version and investigate
```

---

## 📞 QUICK REFERENCE

### Files to Keep Open/Reference
- Main prompt: `/var/www/eniolabi.com/CLAUDE_CLI_OPTIMIZED_PROMPT.md`
- Quick reference: `/var/www/eniolabi.com/CLAUDE_CLI_QUICK_START.md`
- Component: `/src/app/admin/analytics/page.tsx`
- Backend: `/src/server/routers/`
- Context: `/src/contexts/NotificationContext.tsx`

### Commands to Memorize
```bash
# Build
npm run build

# Restart production
pm2 restart eniolabi-service-hub

# Check status
pm2 status

# View logs
pm2 logs eniolabi-service-hub --lines 50

# Verify site
curl -I https://eniolabi.com
```

---

## 🎓 LEARNING PATH

1. **Start** → Read CLAUDE_CLI_OPTIMIZED_PROMPT.md (all sections)
2. **Understand** → Review CLAUDE_CLI_QUICK_START.md (skim)
3. **Issue #1** → Follow Step-by-Step Workflow above
4. **Issue #2-7** → Repeat workflow for each issue
5. **Consolidate** → Refactor if needed (Issue #7)
6. **Test** → Full end-to-end testing
7. **Done** → All issues fixed! 🎉

---

## 💡 PRO TIPS

1. **Keep Claude prompt visible** - Reference architecture while coding
2. **Test after EVERY fix** - Don't batch too many changes
3. **Use git** - Commit after each working fix: `git commit -m "fix: issue X"`
4. **Document changes** - Note what you changed and why
5. **Ask questions** - If unclear, Claude can explain patterns
6. **Check existing code** - Similar patterns exist elsewhere
7. **Read error messages carefully** - They usually point to solution

---

## 🎯 SUCCESS = ALL 7 ISSUES FIXED ✅

```
Issue #1: Audit Logs ........................ ✅ DONE
Issue #2: System Health Save Toast ......... ✅ DONE
Issue #3: Toggle Buttons ................... ✅ DONE
Issue #4: Notification Toggles ............ ✅ DONE
Issue #5: Health Metrics .................. ✅ DONE
Issue #6: Analytics Metrics ............... ✅ DONE
Issue #7: Duplicate Features .............. ✅ DONE

Production Status: ✅ FULLY FUNCTIONAL
User Testing: ✅ PASSED
```

---

**Last Updated:** October 24, 2025  
**Status:** Ready to Use  
**Next Step:** Begin with Issue #1 using the workflow above

