# 📚 ENIOLABI SERVICE HUB - MASTER KNOWLEDGE BASE

**Last Updated:** October 2, 2025
**Application Version:** 0.1.0
**Developer:** Claude AI Assistant
**Purpose:** Complete understanding of application before implementing fixes

---

## 📋 TABLE OF CONTENTS

1. [System Architecture](#system-architecture)
2. [Database Schema Deep Dive](#database-schema)
3. [Authentication & Authorization](#authentication)
4. [tRPC API Architecture](#trpc-api)
5. [Real-Time Features](#real-time)
6. [Frontend Architecture](#frontend)
7. [Key Business Flows](#business-flows)
8. [Development Workflow](#development)
9. [Known Issues from Audit](#known-issues)
10. [Quick Reference](#quick-reference)

---

## 🏗️ SYSTEM ARCHITECTURE

### Technology Stack
```
Frontend:  Next.js 14.2 (App Router) + React 18 + TypeScript 5
API:       tRPC v11.5 + Zod v4 validation
Auth:      NextAuth v4 (JWT strategy)
Database:  PostgreSQL + Prisma ORM v6.14
Cache:     Redis v5.8 (Pub/Sub + SSE)
UI:        Tailwind CSS + Heroicons + Headless UI
```

### Application Purpose
**Enterprise service monitoring and management platform** that provides:
- Real-time health monitoring of backend services
- User management with RBAC (Admin, Power User, Guest)
- Notification system for service status changes
- Analytics and reporting
- Personal note-taking for operational docs
- Incident and maintenance tracking (partial)

### Architecture Diagram
```
┌─────────────────────────────────────────────────────────────┐
│  NEXT.JS FRONTEND (Port 3003)                                │
│  - App Router pages                                          │
│  - tRPC React Query hooks                                    │
│  - Real-time SSE connections                                 │
└─────────────────────────────────────────────────────────────┘
                         ↓ HTTP/SSE
┌─────────────────────────────────────────────────────────────┐
│  tRPC API LAYER                                              │
│  - 7 routers, ~80 procedures                                 │
│  - Zod validation, type safety                               │
│  - Role-based middleware                                     │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  NEXTAUTH (JWT Strategy)                                     │
│  - Credentials provider                                      │
│  - Session management                                        │
│  - bcrypt password hashing                                   │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  PRISMA ORM → POSTGRESQL                                     │
│  - 12 models, 7 enums                                        │
│  - Cascading relationships                                   │
│  - Time-series ServiceStatus                                 │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  REDIS (Port 6380)                                           │
│  - Pub/Sub for real-time updates                            │
│  - 3 channels: status, health check, user activity          │
│  - SSE connection management                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🗄️ DATABASE SCHEMA

### Core Models Summary

| Model | Purpose | Key Relationships | Notes |
|-------|---------|-------------------|-------|
| **User** | Authentication & profiles | → Notes, Notifications, Preferences | Role: ADMIN\|POWER_USER\|GUEST |
| **Service** | Monitored services | → ServiceStatus (1:M) | Soft delete via `isActive` |
| **ServiceStatus** | Time-series health data | ← Service | One record per health check |
| **Note** | User notes | ← User | Tags as String[], categories |
| **Notification** | Alert system | ← User | JSON metadata for extensibility |
| **NotificationPreference** | User alert settings | ← User (1:1) | Granular on/off switches |
| **Incident** | Issue tracking | ← User (creator/assignee) | **Partially implemented UI** |
| **MaintenanceWindow** | Scheduled downtime | ← User (creator) | **Partially implemented UI** |
| **NotificationRule** | Alert automation | ← User (creator) | **No UI implementation** |
| **SystemSettings** | Global config | None (singleton pattern) | Latest record used |

### Critical Schema Details

**User Model:**
```prisma
model User {
  id                  String   @id @default(cuid())
  username            String   @unique
  email               String   @unique
  passwordHash        String?
  role                Role     @default(GUEST)
  isActive            Boolean  @default(true)
  mustChangePassword  Boolean  @default(false)
  lastLogin           DateTime?

  // Relations (10 total)
  notes    Note[]
  notifications Notification[]
  notificationPreferences NotificationPreference?
  createdIncidents Incident[] @relation("IncidentCreator")
  // ... more
}
```

**Service + ServiceStatus Pattern:**
```prisma
model Service {
  id              String         @id @default(cuid())
  name            String
  url             String
  healthEndpoint  String?
  timeoutSeconds  Int            @default(10)
  isActive        Boolean        @default(true)

  serviceStatus ServiceStatus[]  // Time-series data
}

model ServiceStatus {
  id           String   @id @default(cuid())
  serviceId    String
  status       Status   // ONLINE|WARNING|ERROR|OFFLINE
  responseTime Int?
  statusCode   Int?
  errorMessage String?
  checkedAt    DateTime @default(now())

  service Service @relation(fields: [serviceId], references: [id], onDelete: Cascade)
}
```

**Key Design Decisions:**
1. **CUID over UUID** - Shorter, more readable IDs
2. **Soft deletes** - `isActive` flag preserves data
3. **Time-series ServiceStatus** - Detailed historical tracking
4. **JSON fields** - Flexibility (metadata, conditions, actions)
5. **String arrays** - Denormalized tags, affected services (no FK overhead)

---

## 🔐 AUTHENTICATION & AUTHORIZATION

### NextAuth Configuration

**File:** `/src/lib/auth.ts`

**Strategy:** JWT (stateless)
- **Session Duration:** 24 hours
- **Update Interval:** 1 hour
- **Provider:** Credentials (username + password)

**Authentication Flow:**
```
1. User submits credentials → /api/auth/callback/credentials
2. authorize() function queries User by username
3. bcrypt.compare(password, passwordHash) - 12 rounds
4. Check user.isActive === true
5. Update user.lastLogin timestamp
6. Return user object (id, username, email, role, ...)
7. JWT callback: Encode user data in token
8. Session callback: Attach to ctx.session.user
9. Client receives session cookie
```

### Role-Based Access Control (RBAC)

**Role Hierarchy:**
```
ADMIN (2)         - Full system access
  ↓
POWER_USER (1)    - Service management
  ↓
GUEST (0)         - View only
```

**tRPC Middleware Implementation:**
```typescript
// src/server/trpc.ts

export const publicProcedure = t.procedure.use(debugMiddleware)

export const protectedProcedure = publicProcedure.use(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  return next({ ctx: { ...ctx, session: { ...ctx.session, user: ctx.session.user } } })
})

export const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.session.user.role !== 'ADMIN') {
    throw new TRPCError({ code: 'FORBIDDEN' })
  }
  return next({ ctx })
})
```

**Permission Matrix:**

| Action | ADMIN | POWER_USER | GUEST |
|--------|-------|------------|-------|
| View services | ✅ | ✅ | ✅ |
| Health check | ✅ | ✅ | ❌ |
| Start/Stop service | ✅ | ✅ | ❌ |
| Create/Delete service | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ |
| System settings | ✅ | ❌ | ❌ |
| Own profile | ✅ | ✅ | ✅ |
| Own notes | ✅ | ✅ | ✅ |

---

## 🔌 tRPC API ARCHITECTURE

### Router Overview

**File:** `/src/server/routers/_app.ts`

```typescript
export const appRouter = createTRPCRouter({
  services: servicesRouter,         // 18 procedures
  users: usersRouter,                // 9 procedures
  notifications: notificationsRouter,// 17 procedures
  notes: notesRouter,                // 8 procedures
  analytics: analyticsRouter,        // 6 procedures
  health: healthRouter,              // 15 procedures
  systemSettings: systemSettingsRouter, // 4 procedures
})
```

### Key Procedures by Router

**Services Router** (`services.ts`):
```typescript
// Queries
getAll()              // All services with latest status
getById(id)           // Service + 48 status records
getStats()            // Count by status
getSystemStats()      // System-wide metrics
getStatusHistory()    // Status over time range
getMetrics()          // Uptime & response times
getTemplates()        // Predefined service types (ADMIN)
getGroups()           // Service grouping (PLACEHOLDER - returns [])

// Mutations
checkHealth(id)       // Perform health check
checkAllHealth()      // Check all services
create()              // Create service (ADMIN)
update()              // Update service (ADMIN)
delete()              // Soft delete (ADMIN)
startService()        // ⚠️ SIMULATED - doesn't actually start
stopService()         // ⚠️ SIMULATED - doesn't actually stop
restartService()      // ⚠️ SIMULATED - doesn't actually restart
createGroup()         // PLACEHOLDER
bulkUpdate()          // Bulk operations (ADMIN)
```

**Health Check Algorithm:**
```typescript
// File: src/server/routers/services.ts:16-112

async function checkServiceHealth(url, healthEndpoint, timeoutSeconds) {
  const startTime = Date.now()
  const fullUrl = healthEndpoint ? `${url}${healthEndpoint}` : url

  try {
    const response = await fetch(fullUrl, {
      signal: AbortSignal.timeout(timeoutSeconds * 1000),
      headers: { 'User-Agent': 'Eniolabi-Service-Hub/1.0' }
    })

    const responseTime = Date.now() - startTime

    // Status determination logic
    if (response.ok) return { status: 'ONLINE', responseTime, statusCode }
    if (response.status === 405 || 401) return { status: 'ONLINE', ... } // Service running
    if (response.status === 404) return { status: 'WARNING', ... }
    if (response.status >= 400 && < 500) return { status: 'ERROR', ... }
    return { status: 'WARNING', ... }

  } catch (error) {
    if (error.name === 'AbortError') {
      return { status: 'OFFLINE', errorMessage: 'Timeout' }
    }
    return { status: 'OFFLINE', errorMessage: error.message }
  }
}
```

**Notifications Router** (`notifications.ts`):
```typescript
// ⚠️ CRITICAL: These procedures have NO frontend UI
getRules()            // Get notification rules
createRule()          // Create rule
updateRule()          // Update rule
deleteRule()          // Delete rule
testRule()            // Test rule

// These are implemented
getPreferences()      // User preferences
updatePreferences()   // Update preferences
getAll()              // User notifications
markAsRead()          // Mark read
bulkAction()          // Mark/delete multiple
markAllAsRead()       // Mark all read
deleteAllRead()       // Clean read notifications
deleteOldNotifications() // 30-day cleanup (ADMIN)
```

**Users Router** (`users.ts`):
```typescript
// ⚠️ These have NO frontend buttons
exportUsers()         // Export as CSV/JSON
bulkDeleteUsers()     // Delete multiple users

// These are implemented
me()                  // Current user
updateProfile()       // Own profile
getAll()              // All users (ADMIN)
create()              // Create user (ADMIN)
update()              // Update user (ADMIN)
updateRole()          // Change role (ADMIN)
resetPassword()       // Reset password (ADMIN)
delete()              // Delete user (ADMIN)
changePassword()      // Own password
getStats()            // User statistics (ADMIN)
```

---

## ⚡ REAL-TIME FEATURES

### Redis Pub/Sub Architecture

**File:** `/src/lib/redis.ts`

**3 Separate Clients:**
```typescript
export const redis = createClient(config)       // General operations
export const publisher = createClient(config)   // Publishing events
export const subscriber = createClient(config)  // Subscribing to events
```

**Channels:**
```typescript
REDIS_CHANNELS = {
  SERVICE_STATUS_UPDATE: 'service_status_update',
  SERVICE_HEALTH_CHECK: 'service_health_check',
  USER_ACTIVITY: 'user_activity',
}
```

**Publishing Flow:**
```typescript
// After health check in services.checkHealth()
await publishServiceStatusUpdate(serviceId, {
  ...statusRecord,
  serviceName: service.name,
  serviceIcon: service.icon,
  timestamp: new Date().toISOString()
})

// Triggers to all subscribers via SSE
```

### Server-Sent Events (SSE)

**Endpoint:** `/api/events/route.ts`

**Connection Flow:**
```
1. Client: new EventSource('/api/events')
2. Server: Verify NextAuth session
3. Server: Subscribe to Redis channels
4. Server: Send connection message
5. Server: Start 15s heartbeat
6. Redis: Publish service status update
7. Server: Stream to client via SSE
8. Client: Update UI in real-time
```

**Critical nginx Configuration:**
```nginx
location /api/events {
    proxy_pass http://localhost:3003;
    proxy_buffering off;           # CRITICAL!
    proxy_cache off;
    proxy_read_timeout 120s;
    chunked_transfer_encoding on;
    proxy_set_header X-Accel-Buffering no;  # Disable nginx buffering
}
```

**SSE Message Format:**
```typescript
// Service status update
data: {
  type: 'service_status_update',
  data: {
    serviceId, serviceName, serviceIcon,
    status, responseTime, statusCode,
    errorMessage, timestamp
  }
}

// Heartbeat (every 15s)
data: { type: 'heartbeat', timestamp }
```

---

## 🎨 FRONTEND ARCHITECTURE

### Next.js App Router Structure

```
src/app/
├── page.tsx                      # Landing → redirects to /dashboard or /signin
├── layout.tsx                    # Root layout with Providers + footer
├── dashboard/page.tsx            # Main dashboard
├── admin/page.tsx                # Admin panel (tabs: services, users, settings, analytics)
├── admin/
│   ├── users/page.tsx            # User management
│   ├── users/[id]/edit/page.tsx  # Edit user
│   ├── users/create/page.tsx     # Create user
│   ├── analytics/page.tsx        # Analytics dashboard
│   ├── health/page.tsx           # Health monitoring
│   ├── incidents/page.tsx        # Incidents (partial)
│   ├── notifications/page.tsx    # Notifications
│   ├── services-config/page.tsx  # Advanced service config
│   ├── system-settings/page.tsx  # System settings
│   └── services/                 # ⚠️ EMPTY - causes 404
├── auth/signin/page.tsx          # Login page
├── notes/page.tsx                # Notes list
├── notes/[id]/page.tsx           # Note detail
├── service/[id]/page.tsx         # Service detail
├── profile/page.tsx              # User profile
└── api/
    ├── auth/[...nextauth]/       # NextAuth endpoints
    ├── trpc/[trpc]/              # tRPC endpoint
    └── events/                   # SSE endpoint
```

### Component Organization

```
src/components/
├── Providers.tsx                 # React Query + tRPC + Session provider
├── ui/                           # Reusable UI (buttons, modals, charts)
├── admin/                        # Admin components
│   ├── NotificationRules.tsx     # ⚠️ ORPHANED - never imported
│   ├── ReportGeneration.tsx      # ⚠️ ORPHANED - never imported
│   ├── MaintenanceWindows.tsx    # ⚠️ ORPHANED - never imported
│   └── ...
└── ...

src/features/                     # Feature-based organization
├── services/
├── users/
├── notifications/
└── ...
```

### tRPC Client Usage

**Setup:**
```typescript
// src/lib/trpc.ts
export const trpc = createTRPCReact<AppRouter>()

// Providers wrapper
<trpc.Provider client={trpcClient} queryClient={queryClient}>
  <QueryClientProvider client={queryClient}>
    {children}
  </QueryClientProvider>
</trpc.Provider>
```

**In Components:**
```typescript
// Query
const { data, isLoading } = trpc.services.getAll.useQuery()

// Mutation
const { mutate } = trpc.services.checkHealth.useMutation({
  onSuccess: (data) => {
    // Invalidate cache to refetch
    utils.services.getAll.invalidate()
  }
})

// Call mutation
mutate({ id: serviceId })
```

---

## 🔄 KEY BUSINESS FLOWS

### 1. Service Health Monitoring Flow

```
TRIGGER: Manual or scheduled health check
    ↓
1. User calls trpc.services.checkHealth({ serviceId })
    ↓
2. Backend: Fetch service config from database
    ↓
3. checkServiceHealth(url, healthEndpoint, timeout)
   - HTTP fetch with AbortController
   - Determine status from response code
   - Calculate response time
    ↓
4. Query previous status for comparison
    ↓
5. Create new ServiceStatus record
    ↓
6. Publish to Redis: SERVICE_STATUS_UPDATE channel
    ↓
7. Process notifications (if status changed significantly)
   - shouldSendNotification(oldStatus, newStatus)
   - Get recipients based on preferences
   - Send email via sendServiceStatusNotification()
    ↓
8. Return result to frontend
    ↓
9. SSE pushes update to ALL connected clients
    ↓
10. Frontend updates UI + shows toast if critical
```

### 2. User Creation Flow

```
1. Admin fills user form (username, email, password, role)
    ↓
2. trpc.users.create.useMutation()
    ↓
3. Backend validates (Zod schema)
    ↓
4. Check username/email uniqueness
    ↓
5. bcrypt.hash(password, 12) - 12 rounds
    ↓
6. Create User record
    ↓
7. Auto-create NotificationPreference with role-based defaults
    ↓
8. Return user object
    ↓
9. Frontend shows success toast
    ↓
10. New user can login immediately
```

### 3. Real-Time Dashboard Updates

```
1. User opens dashboard
    ↓
2. Frontend: new EventSource('/api/events')
    ↓
3. Backend: Verify NextAuth session
    ↓
4. Subscribe to Redis channels (status_update, health_check, user_activity)
    ↓
5. Send connection confirmation message
    ↓
6. Start 15s heartbeat interval
    ↓
7. [Meanwhile] Service health check executes
    ↓
8. Backend publishes to Redis: service_status_update
    ↓
9. Redis subscriber receives message
    ↓
10. SSE stream sends to client: data: {type: 'service_status_update', ...}
    ↓
11. Frontend EventSource.onmessage receives event
    ↓
12. React state updated → UI re-renders
    ↓
13. Toast shown if critical status change
```

---

## 🛠️ DEVELOPMENT WORKFLOW

### Initial Setup

```bash
# 1. Clone and install
git clone <repo>
cd eniolabi-service-hub
npm install

# 2. Environment setup
cp env.template .env.local
# Edit DATABASE_URL, REDIS_URL, NEXTAUTH_SECRET

# 3. Database setup
npx prisma db push           # Apply schema
npx prisma db seed           # Seed initial data
npx prisma studio            # View database (optional)

# 4. Start development
npm run dev                  # Port 3003
```

### Database Seeding

**File:** `prisma/seed.ts`

**Creates:**
- **1 Admin User**
  - Username: `admin`
  - Password: `ADMIN_PASSWORD` env var or `replaceme123`
  - Email: `admin@eniolabi.com`
  - Role: ADMIN

- **12 Services** (from existing infrastructure)
  - Home Assistant (http://192.168.0.26:8123)
  - Portainer (http://192.168.0.26:9443)
  - n8n, Media Dashboard, Node-RED, Wiki.js, VS Code, etc.

### Common Development Tasks

```bash
# Database operations
npx prisma db push           # Apply schema changes
npx prisma generate          # Regenerate Prisma client
npx prisma studio            # Visual database browser
npx prisma migrate dev       # Create migration (not used currently)

# Build and deploy
npm run build                # Production build
npm run start                # Start production server (port 3003)

# Linting
npm run lint                 # ESLint check

# Process management (production)
pm2 start npm --name "eniolabi" -- start
pm2 save
pm2 startup
```

---

## ⚠️ KNOWN ISSUES FROM AUDIT

### CRITICAL (Fix Immediately)

1. **Broken Admin Navigation**
   - **File:** `/src/app/admin/page.tsx:388-400`
   - **Issue:** Link to `/admin/services` but directory is empty (no page.tsx)
   - **Error:** Users get 404
   - **Fix:** Create page OR redirect to `/admin/services-config`

2. **Simulated Service Control**
   - **Files:** `/src/server/routers/services.ts:346-460`
   - **Issue:** Start/Stop/Restart buttons DON'T actually control services
   - **Evidence:** Line 358-359 comments say "In a real implementation..."
   - **User Impact:** False sense of control
   - **Fix:** Integrate Docker API OR add prominent disclaimer

### HIGH PRIORITY (Unused Backend)

3. **Notification Rules System (Complete, No UI)**
   - **Backend:** `notifications.getRules`, `createRule`, `updateRule`, `deleteRule`, `testRule`
   - **Component:** `/src/components/admin/NotificationRules.tsx` exists but never imported
   - **Database:** NotificationRule model exists
   - **Fix:** Import component into `/admin/notifications/page.tsx`

4. **User Export Feature (No Button)**
   - **Endpoint:** `users.exportUsers` (CSV/JSON)
   - **Issue:** No UI button to trigger
   - **Fix:** Add export button to `/admin/users/page.tsx`

5. **Bulk User Delete (No UI)**
   - **Endpoint:** `users.bulkDeleteUsers`
   - **Issue:** No checkboxes or bulk delete button
   - **Fix:** Add selection UI to user management

### MEDIUM PRIORITY (Orphaned Components)

6. **6 Orphaned Components**
   - `NotificationRules.tsx` - Full notification rules UI
   - `ReportGeneration.tsx` - Analytics report generator
   - `MaintenanceWindows.tsx` - Maintenance scheduler
   - `IncidentManagement.tsx` - Incident tracker
   - `UserAnalytics.tsx` - User analytics dashboard
   - `SystemConfiguration.tsx` - System config (possible duplicate)

   **Action:** Integrate OR delete

7. **Service Groups (Placeholder)**
   - **Backend:** Returns empty array (line 660-662)
   - **Frontend:** UI expects data
   - **Fix:** Complete implementation OR remove feature

---

## 📝 QUICK REFERENCE

### Environment Variables

```bash
# Database
DATABASE_URL="postgresql://user:pass@localhost:5433/eniolabi_service_hub"

# Redis
REDIS_URL="redis://:password@localhost:6380"
REDIS_HOST="localhost"
REDIS_PORT="6380"
REDIS_PASSWORD="password"

# NextAuth
NEXTAUTH_SECRET="<32+ byte secret>"
NEXTAUTH_URL="https://eniolabi.com"

# Email (optional)
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT="587"
EMAIL_SERVER_USER="email@gmail.com"
EMAIL_SERVER_PASSWORD="app-password"
```

### Key File Locations

```
/var/www/eniolabi.com/
├── src/
│   ├── server/routers/          # tRPC backend
│   ├── app/                     # Next.js pages
│   ├── components/              # React components
│   ├── lib/                     # Utilities (auth, db, redis)
│   └── shared/                  # Shared utilities
├── prisma/
│   ├── schema.prisma            # Database schema
│   └── seed.ts                  # Seed data
├── dev_docs/                    # Developer documentation
└── package.json                 # Dependencies
```

### Default Credentials (After Seeding)

```
Username: admin
Password: replaceme123 (or ADMIN_PASSWORD env var)
Role:     ADMIN
```

### Port Usage

```
Application:  3003 (PM2 managed)
Database:     5433 (PostgreSQL)
Redis:        6380
Nginx:        80, 443 (reverse proxy)
```

### Common Commands

```bash
# Development
npm run dev                      # Start dev server

# Production
npm run build                    # Build for production
npm run start                    # Start production
pm2 start npm --name "eniolabi" -- start

# Database
npx prisma studio                # Database browser
npx prisma db push               # Apply schema
npx prisma db seed               # Seed data

# Redis
redis-cli -h localhost -p 6380 -a <password> ping
```

---

## 🎯 NEXT STEPS FOR DEVELOPMENT

### Before Fixing Issues

1. ✅ Read this knowledge base thoroughly
2. ✅ Review audit report at `/home/olabi/Documents/ENIOLABI_WEB_APP_COMPREHENSIVE_AUDIT_REPORT.md`
3. ✅ Understand data flows and dependencies
4. ✅ Check git status and uncommitted changes

### Priority Order for Fixes

1. **Fix broken navigation** (5 min)
2. **Add service control disclaimer** (30 min) OR implement real control (8+ hours)
3. **Integrate notification rules UI** (3 hours)
4. **Add user export button** (2 hours)
5. **Add bulk user operations** (4 hours)
6. **Clean up orphaned components** (4 hours delete OR 12 hours integrate)
7. **Complete service groups** (8 hours) OR remove (1 hour)
8. **Add testing infrastructure** (16+ hours)

---

**Document Status:** Complete and verified
**Last Review:** October 2, 2025
**Confidence Level:** High (based on 130+ file audit)
