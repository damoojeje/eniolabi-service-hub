# Backend tRPC Routers Documentation
**Generated:** October 10, 2025
**Location:** `/var/www/eniolabi.com/src/server/routers/`

---

## Overview

The Eniolabi Service Hub uses **tRPC v11.5** for type-safe API endpoints. All 9 routers are registered in `/src/server/routers/_app.ts`.

---

## 1. Analytics Router (`analytics.ts`)

**Registration:** `trpc.analytics.*`
**Access Level:** Protected (authenticated users)

### Endpoints (8+):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `getServiceUptime` | Query | `{ serviceId?, timeRange? }` | Uptime stats | Get service uptime percentage |
| `getResponseTimes` | Query | `{ serviceId?, timeRange? }` | Response data | Average response times |
| `getStatusDistribution` | Query | `{ timeRange? }` | Status counts | Distribution of service statuses |
| `getServiceHealth` | Query | `{ serviceId }` | Health metrics | Comprehensive health data |
| `getSystemMetrics` | Query | None | System stats | Overall system metrics |
| `getFailureRates` | Query | `{ timeRange? }` | Failure data | Service failure statistics |
| `getAvailabilityTrends` | Query | `{ serviceId?, timeRange? }` | Trend data | Historical availability |
| `getPerformanceMetrics` | Query | `{ serviceId? }` | Performance data | Response time analysis |

**Frontend Integration:** ✅ `/admin/analytics` page

---

## 2. Auth Router (`auth.ts`) - NEW!

**Registration:** `trpc.auth.*`
**Access Level:** Protected (authenticated users)

### Endpoints (4):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `getSessions` | Query | None | Session[] | Get all active user sessions |
| `terminateSession` | Mutation | `{ sessionId }` | Success | Terminate a specific session |
| `getAuditLog` | Query | `{ limit?, offset?, actions? }` | AuditLog[] | Get login/security history |
| `getAuditStats` | Query | None | Stats | Last 30 days statistics |

**Features:**
- Session tracking with IP, user agent, location
- Device/browser detection
- Audit logging for security events
- Failed login attempt tracking

**Frontend Integration:** ✅ `/settings/security` page (SessionsModal, LoginHistoryModal)

---

## 3. Health Router (`health.ts`) - 🚨 HIDDEN!

**Registration:** `trpc.health.*`
**Access Level:** Protected/Admin

### Endpoints (10+):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `getSystemHealth` | Query | `{ includeComponents?, timeRange? }` | SystemHealth | Overall system health score |
| `getComponentHealth` | Query | `{ componentId, timeRange? }` | ComponentHealth | Individual component details |
| `getHealthTrends` | Query | `{ timeRange?, components? }` | Trend[] | Historical health trends |
| `getActiveIncidents` | Query | None | Incident[] | Current active incidents |
| `createIncident` | Mutation | IncidentData | Incident | Create new incident (admin) |
| `getMaintenanceWindows` | Query | `{ upcoming?, limit? }` | MaintenanceWindow[] | Maintenance schedule |
| `scheduleMaintenanceWindow` | Mutation | MaintenanceData | MaintenanceWindow | Schedule maintenance (admin) |
| `getHealthIssues` | Query | Filters | Issue[] | System issues and alerts |
| `acknowledgeIssue` | Mutation | `{ issueId }` | Success | Acknowledge health issue |
| `getSystemUptime` | Query | `{ period }` | UptimeData[] | Uptime calculations |
| `getSystemMetrics` | Query | None | Metrics | Detailed system metrics |
| `getServiceHistory` | Query | `{ serviceId, timeRange?, limit? }` | History[] | Service health history |
| `checkAllServices` | Mutation | None | CheckResults | Manual health check (admin) |

**Features:**
- Health scoring algorithm (0-100)
- Component-level monitoring
- Incident management with severity levels
- Maintenance window scheduling
- Real-time health status
- Historical trend analysis
- Issue acknowledgment system

**Frontend Integration:** ⚠️ `/admin/health` page EXISTS but NO NAVIGATION!

---

## 4. Notes Router (`notes.ts`)

**Registration:** `trpc.notes.*`
**Access Level:** Protected (authenticated users)

### Endpoints (6+):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `getAll` | Query | None | Note[] | Get all user notes |
| `getById` | Query | `{ id }` | Note | Get single note |
| `create` | Mutation | NoteData | Note | Create new note |
| `update` | Mutation | `{ id, ...data }` | Note | Update existing note |
| `delete` | Mutation | `{ id }` | Success | Delete note |
| `togglePin` | Mutation | `{ id }` | Note | Pin/unpin note |

**Features:**
- Markdown support
- Categories and tags
- Pin important notes
- Full-text search

**Frontend Integration:** ✅ `/notes` page

---

## 5. Notifications Router (`notifications.ts`)

**Registration:** `trpc.notifications.*`
**Access Level:** Protected (authenticated users)

### Endpoints (10+):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `getAll` | Query | None | Notification[] | Get all notifications |
| `getUnread` | Query | None | Notification[] | Get unread only |
| `getUnreadCount` | Query | None | Number | Count of unread |
| `getById` | Query | `{ id }` | Notification | Get single notification |
| `markAsRead` | Mutation | `{ id }` | Success | Mark notification read |
| `markAllAsRead` | Mutation | None | Success | Mark all read |
| `delete` | Mutation | `{ id }` | Success | Delete notification |
| `deleteAll` | Mutation | None | Success | Delete all notifications |
| `getPreferences` | Query | None | Preferences | Get user preferences |
| `updatePreferences` | Mutation | PreferenceData | Preferences | Update preferences |
| `create` | Mutation | NotificationData | Notification | Create notification (admin) |

**Features:**
- Real-time notifications via SSE
- Email notification support
- Customizable preferences
- Priority levels
- Auto-cleanup based on retention

**Frontend Integration:** ✅ `/notifications` + dropdown in header

---

## 6. Services Router (`services.ts`)

**Registration:** `trpc.services.*`
**Access Level:** Protected/Admin

### Endpoints (10+):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `getAll` | Query | None | Service[] | Get all services |
| `getById` | Query | `{ id }` | Service | Get single service |
| `getStats` | Query | None | Stats | Service statistics |
| `getSystemStats` | Query | None | SystemStats | System-wide stats |
| `create` | Mutation | ServiceData | Service | Create service (admin) |
| `update` | Mutation | `{ id, ...data }` | Service | Update service (admin) |
| `delete` | Mutation | `{ id }` | Success | Delete service (admin) |
| `startService` | Mutation | `{ serviceId }` | Success | Start service (simulated) |
| `stopService` | Mutation | `{ serviceId }` | Success | Stop service (simulated) |
| `restartService` | Mutation | `{ serviceId }` | Success | Restart service (simulated) |
| `checkHealth` | Mutation | `{ serviceId }` | HealthStatus | Manual health check |

**Features:**
- Service CRUD operations
- Health monitoring integration
- Status tracking
- Response time monitoring
- Service control (simulated)

**Frontend Integration:** ✅ `/dashboard`, `/admin/services-config`

---

## 7. System Settings Router (`systemSettings.ts`)

**Registration:** `trpc.systemSettings.*`
**Access Level:** Admin only

### Endpoints (5+):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `get` | Query | None | Settings | Get current settings |
| `update` | Mutation | SettingsData | Settings | Update settings |
| `toggleMaintenanceMode` | Mutation | None | Success | Toggle maintenance mode |
| `toggleDebugMode` | Mutation | None | Success | Toggle debug mode |
| `reset` | Mutation | None | Settings | Reset to defaults |

**Features:**
- Health check interval configuration
- Notification retention
- Max retry attempts
- Timeout thresholds
- Maintenance mode toggle
- Debug mode toggle

**Frontend Integration:** ✅ `/admin/system-settings`

---

## 8. Two Factor Router (`twoFactor.ts`)

**Registration:** `trpc.twoFactor.*`
**Access Level:** Protected (authenticated users)

### Endpoints (6+):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `getStatus` | Query | None | 2FA Status | Check if 2FA enabled |
| `enable` | Mutation | None | Secret + QR | Generate 2FA secret |
| `verify` | Mutation | `{ token }` | Success | Verify and activate 2FA |
| `disable` | Mutation | `{ token }` | Success | Disable 2FA |
| `generateBackupCodes` | Mutation | None | Codes[] | Generate backup codes |
| `verifyBackupCode` | Mutation | `{ code }` | Success | Use backup code |

**Features:**
- TOTP (Time-based One-Time Password)
- QR code generation
- Backup codes (10 codes)
- Encrypted secret storage
- Audit logging for 2FA events

**Frontend Integration:** ✅ `/settings/security` page

---

## 9. Users Router (`users.ts`)

**Registration:** `trpc.users.*`
**Access Level:** Admin only (except getCurrentUser)

### Endpoints (10+):

| Endpoint | Type | Input | Returns | Description |
|----------|------|-------|---------|-------------|
| `getCurrentUser` | Query | None | User | Get current logged-in user |
| `getAll` | Query | None | User[] | Get all users (admin) |
| `getById` | Query | `{ id }` | User | Get single user (admin) |
| `create` | Mutation | UserData | User | Create user (admin) |
| `update` | Mutation | `{ id, ...data }` | User | Update user (admin) |
| `delete` | Mutation | `{ id }` | Success | Delete user (admin) |
| `updateRole` | Mutation | `{ userId, role }` | Success | Change user role (admin) |
| `resetPassword` | Mutation | `{ id, newPassword }` | Success | Reset password (admin) |
| `toggleActive` | Mutation | `{ id }` | Success | Activate/deactivate (admin) |
| `updateProfile` | Mutation | ProfileData | User | Update own profile |
| `changePassword` | Mutation | `{ oldPassword, newPassword }` | Success | Change own password |

**Features:**
- Role-based access control (ADMIN, POWER_USER, GUEST)
- Profile image upload
- Password management
- Account activation/deactivation
- Last login tracking

**Frontend Integration:** ✅ `/admin/users`, `/profile`

---

## Router Access Summary

| Router | Total Endpoints | Access Level | Page Integration | Status |
|--------|----------------|--------------|------------------|--------|
| Analytics | 8+ | Protected | ✅ `/admin/analytics` | Working |
| Auth | 4 | Protected | ✅ `/settings/security` | NEW! |
| **Health** | **10+** | **Protected/Admin** | **⚠️ `/admin/health`** | **HIDDEN** |
| Notes | 6+ | Protected | ✅ `/notes` | Working |
| Notifications | 10+ | Protected | ✅ `/notifications` | Working |
| Services | 10+ | Protected/Admin | ✅ `/dashboard`, `/admin/services-config` | Working |
| System Settings | 5+ | Admin | ✅ `/admin/system-settings` | Working |
| Two Factor | 6+ | Protected | ✅ `/settings/security` | Working |
| Users | 10+ | Admin (mostly) | ✅ `/admin/users`, `/profile` | Working |

**Total Endpoints:** 70+ across all routers

---

## Key Findings

### ✅ Well Integrated:
- All routers except Health have proper UI integration
- Auth router just implemented with Sessions and Login History
- Comprehensive backend coverage for all features

### ⚠️ Critical Issue:
- **Health Router** has 10+ sophisticated endpoints
- Fully functional frontend at `/admin/health`
- **NO NAVIGATION ACCESS** - users can't discover it!

### 📊 Backend Quality:
- Type-safe with Zod validation
- Proper error handling
- Role-based access control
- Audit logging where needed
- Real-time updates via SSE

---

## Next Steps

1. **Add Health link to navigation** (user dropdown menu)
2. **Consolidate duplicate health pages**
3. **Add health widget to dashboard**
4. **Document health monitoring for users**

---

**Report Generated:** Claude Code
**Last Updated:** October 10, 2025
