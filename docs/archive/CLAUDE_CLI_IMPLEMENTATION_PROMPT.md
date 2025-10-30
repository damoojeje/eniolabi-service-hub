# 🤖 CLAUDE CLI - COMPREHENSIVE IMPLEMENTATION PROMPT

**Based On:** Full Application Audit Report  
**Date:** October 24, 2025  
**Status:** Ready for Implementation  
**Scope:** All audit findings and recommendations

---

## 📋 INTRODUCTION

This is a comprehensive Claude CLI prompt that implements ALL findings from the Comprehensive Audit Report for the Eniolabi Service Hub. Use this prompt with `claude run` to systematically address all issues identified in the audit.

The implementation is organized into 5 phases with specific, actionable tasks in each phase.

---

## 🔄 GIT STRATEGY & PROGRESS TRACKING

### ⚠️ CRITICAL: Read This Before Starting!

This guide uses **Git checkpoints** to ensure you can recover from any failures. Follow these rules STRICTLY.

---

## 📍 GIT CHECKPOINT STRATEGY

### Before You Start:
```bash
# 1. Ensure all uncommitted changes are committed
git status
git add .
git commit -m "checkpoint: before audit implementation"

# 2. Create a branch for this work
git checkout -b feature/audit-implementation-phase1

# 3. Verify branch
git branch -v
```

### After EACH Task Completion:

**Commit immediately after successful task:**

```bash
# Phase 1 Commits:
git commit -m "fix(buttons): wire non-functional buttons to mutations"
git commit -m "fix(audit-logs): correct data structure mismatch"
git commit -m "feat(notifications): add toast to all mutations"
git commit -m "feat(ui): add loading states to buttons"
git commit -m "feat(security): implement auto-logout session management"

# Phase 2 Commits:
git commit -m "feat(database): add games schema and models"
git commit -m "feat(api): create games tRPC router"
git commit -m "feat(ui): create games routes and layouts"
git commit -m "feat(games): implement draughts game logic"
git commit -m "feat(games): implement ludo game logic"
git commit -m "feat(realtime): add websocket game sync"

# Phase 3 Commits:
git commit -m "fix(analytics): correct metrics calculations"
git commit -m "fix(health): correct health score calculations"

# Phase 4 Commits:
git commit -m "refactor: remove debug and mock data"
git commit -m "refactor: consolidate duplicate maintenance features"

# Phase 5 Commits:
git commit -m "refactor: add error boundaries"
git commit -m "refactor: improve mobile responsiveness"
git commit -m "refactor: fix dark mode compatibility"
git commit -m "refactor: add pagination to lists"
```

### If Something Goes Wrong:

```bash
# 1. See what commits were made
git log --oneline -10

# 2. Go back to last working point
git reset --hard <commit-hash>

# 3. Or view diffs to see what changed
git diff <commit-hash>

# 4. Continue from where you left off (see progress file below)
```

---

## 📊 PROGRESS TRACKING FILE

### Create Progress File:
```bash
# Before starting, create this file at project root
cat > IMPLEMENTATION_PROGRESS.md << 'EOF'
# Implementation Progress Tracker

## Phase 1: Critical Fixes
- [ ] Task 1.1: Fix 8 non-functional buttons
- [ ] Task 1.2: Fix audit logs data structure
- [ ] Task 1.3: Add toast notifications
- [ ] Task 1.4: Add loading states
- [ ] Task 1.5: Implement auto-logout
- [ ] Phase 1 Testing: PENDING

## Phase 2: Games Feature
- [ ] Task 2.1: Create database schema
- [ ] Task 2.2: Create games tRPC router
- [ ] Task 2.3: Create game UI routes
- [ ] Task 2.4: Implement Draughts game
- [ ] Task 2.5: Implement Ludo game
- [ ] Task 2.6: Real-time game sync
- [ ] Phase 2 Testing: PENDING

## Phase 3: Fix Metrics
- [ ] Task 3.1: Fix analytics metrics
- [ ] Task 3.2: Fix health metrics
- [ ] Phase 3 Testing: PENDING

## Phase 4: Cleanup
- [ ] Task 4.1: Remove mock/debug code
- [ ] Task 4.2: Consolidate duplicates
- [ ] Phase 4 Testing: PENDING

## Phase 5: Polish
- [ ] Task 5.1: Add error boundaries
- [ ] Task 5.2: Mobile responsiveness
- [ ] Task 5.3: Dark mode compatibility
- [ ] Task 5.4: Add pagination
- [ ] Phase 5 Testing: PENDING

## Deployment
- [ ] Final build check
- [ ] Production restart
- [ ] Final verification

Last Updated: [TIMESTAMP]
Current Phase: Phase 1 (Starting)
EOF

# Track it in git
git add IMPLEMENTATION_PROGRESS.md
git commit -m "docs: add implementation progress tracker"
```

### Update Progress After Each Task:

```bash
# After completing a task:
1. Update IMPLEMENTATION_PROGRESS.md
   - Mark task as [x] DONE
   - Update "Last Updated" timestamp
   - Update "Current Phase"

2. Commit the progress
   git add IMPLEMENTATION_PROGRESS.md
   git commit -m "docs: progress - completed task X.Y"

3. Continue to next task
```

---

## 🔍 HOW TO RESUME AFTER INTERRUPTION

If work is interrupted or you need to resume later:

```bash
# 1. Check progress file
cat IMPLEMENTATION_PROGRESS.md

# 2. See what's been completed
git log --oneline | grep "fix\|feat\|refactor"

# 3. Identify next incomplete task
# (From progress file, look for first [ ] item)

# 4. Go to that task in this prompt
# (Find the task number in sections below)

# 5. Continue from where you left off
# If git was clean, you can safely resume

# 6. If something broke, use the git commit hash to recover
git reset --hard <last-working-commit>
```

---

## ✅ PRODUCTION SAFETY PROTOCOL

Before starting ANY phase:

```bash
# 1. Create backup commit
git commit -m "backup: before phase X"

# 2. Check current status
pm2 status
curl -I https://eniolabi.com

# 3. View current logs (to establish baseline)
pm2 logs eniolabi-service-hub --lines 20

# 4. Only then start implementation
```

After finishing ANY phase:

```bash
# 1. Build and test locally
npm run build

# 2. If build succeeds, deploy
pm2 restart eniolabi-service-hub

# 3. Verify
sleep 5
curl -I https://eniolabi.com

# 4. Check for errors
pm2 logs eniolabi-service-hub --lines 50

# 5. If all good, create success commit
git commit -m "deploy: phase X completed and verified"

# 6. If error, use git to rollback
git reset --hard <last-working-commit>
pm2 restart eniolabi-service-hub
```

---

## 🎯 PHASE COMPLETION TEMPLATE

After completing each phase, follow this template:

```
PHASE X COMPLETION REPORT
========================

Tasks Completed:
✅ Task X.1: [What was done]
✅ Task X.2: [What was done]
✅ Task X.3: [What was done]

Files Modified:
- /src/app/...
- /src/server/...
- /prisma/schema.prisma

Git Commits:
- [commit hash] - [message]
- [commit hash] - [message]

Build Status: ✅ SUCCESS / ❌ FAILED
Deployment Status: ✅ SUCCESS / ❌ FAILED

Testing Results:
- [See Testing Checklist below]

Notes:
- Any issues encountered
- Any workarounds needed
- Any additional insights

Ready for Phase X+1? YES / NO
```

---

## 🧪 TESTING PROCEDURES & PROMPTS

### CRITICAL: Testing Prompts

After EACH phase, you will be PROMPTED to test. The prompt will list exactly what to test.

**DO NOT SKIP TESTING!** If any test fails, use git to rollback before proceeding.

---

## 🎯 PHASE 1: CRITICAL FIXES (High Priority - 12-16 hours)

### Phase 1 Overview
This phase fixes the most critical issues that prevent core functionality from working. These are blocking issues that affect production reliability.

---

### Task 1.1: Fix Non-Functional Buttons (8 buttons total)

**Files to Fix:**
1. `/src/app/admin/system-settings/page.tsx` - Save Settings button
2. `/src/app/admin/health/page.tsx` - All alert toggles
3. `/src/app/notifications/settings/page.tsx` - All preference toggles
4. `/src/app/admin/maintenance-windows/page.tsx` - Creation buttons (if exists)

**What to Do:**

For each button, implement:
1. Click handler connected to tRPC mutation
2. Loading state (isPending) on button
3. Button text changes during load ("Saving..." etc)
4. Button disabled during submission
5. Success toast notification on completion
6. Error toast notification on failure
7. Proper error handling with user-friendly messages

**Pattern to Follow:**

```typescript
// Import
import { trpc } from '@/lib/trpc'
import { useNotifications } from '@/contexts/NotificationContext'

// Hook
const { mutate, isPending } = trpc.systemSettings.update.useMutation({
  onSuccess: () => {
    addToast({
      type: 'success',
      title: 'Success',
      message: 'Settings saved successfully'
    })
  },
  onError: (error) => {
    addToast({
      type: 'error',
      title: 'Error',
      message: error.message || 'Failed to save settings'
    })
  }
})

// Handler
const handleClick = () => {
  mutate(formData)
}

// Button
<button 
  onClick={handleClick}
  disabled={isPending}
  className="..."
>
  {isPending ? 'Saving...' : 'Save'}
</button>
```

**Specific Buttons to Fix:**

1. **Save Settings** - System Settings Page
   - Location: `/src/app/admin/system-settings/page.tsx`
   - Mutation: `trpc.systemSettings.update`
   - Data: healthCheckInterval, notificationRetention, maxRetryAttempts, timeoutThreshold

2. **Maintenance Mode Toggle** - System Settings Page
   - Location: `/src/app/admin/system-settings/page.tsx`
   - Mutation: `trpc.systemSettings.toggleMaintenanceMode`
   - Data: No input needed

3. **Debug Mode Toggle** - System Settings Page
   - Location: `/src/app/admin/system-settings/page.tsx`
   - Mutation: `trpc.systemSettings.toggleDebugMode`
   - Data: No input needed

4. **Email Alerts Toggle** - Health Settings
   - Location: `/src/app/admin/health/page.tsx` (HealthSettings component)
   - Mutation: Need to create or check `notifications.updatePreferences`
   - Data: { emailAlerts: boolean }

5. **Slack Alerts Toggle** - Health Settings
   - Location: `/src/app/admin/health/page.tsx` (HealthSettings component)
   - Mutation: `notifications.updatePreferences`
   - Data: { slackAlerts: boolean }

6. **All Notification Preference Toggles** - Notifications Settings
   - Location: `/src/app/notifications/settings/page.tsx`
   - Mutation: `notifications.updatePreferences`
   - Data: Varies by toggle (email, push, slack, webhook, etc)

7. **Delete All Notifications Button**
   - Location: `/src/app/notifications/settings/page.tsx`
   - Mutation: `notifications.deleteAll`
   - Data: Add confirmation modal first
   - After delete: Show success toast and refresh notifications list

8. **Clear Archive Button**
   - Location: `/src/app/notifications/settings/page.tsx`
   - Mutation: `notifications.clearArchive`
   - Data: No input
   - Feedback: Success toast

**Deliverables for Task 1.1:**
- ✅ All 8 buttons have click handlers
- ✅ All buttons show loading states
- ✅ All buttons display appropriate messages
- ✅ Success notifications shown
- ✅ Error handling implemented
- ✅ Form data properly collected
- ✅ Confirm modals for destructive actions

---

### Task 1.2: Fix Audit Logs Data Structure Error

**File:** `/src/app/admin/audit-logs/page.tsx`  
**Error:** "Cannot read properties of undefined (reading 'auditLog')"

**Investigation:**

1. Check backend response structure in `/src/server/routers/auditLogs.ts`
   - Verify `getAll` procedure returns flat array: `[{...}, {...}]`
   - Ensure `include: { user: {...} }` is in query
   - Confirm return type matches

2. Check frontend query in `/src/app/admin/audit-logs/page.tsx`
   - Line 33: `trpc.auditLogs.getAll.useQuery()`
   - Verify data structure expectations
   - Check filteredLogs transformation

**Fix:**

1. If backend returns wrapped object `{ auditLog: [...] }`:
   - Change backend to return flat array directly

2. If backend is correct but frontend expects wrong structure:
   - Update frontend variable names
   - Fix data transformation logic

3. Ensure user relationship is loaded:
   ```typescript
   include: {
     user: {
       select: {
         id: true,
         username: true,
         email: true,
         role: true
       }
     }
   }
   ```

4. Verify frontend handles the correct structure:
   ```typescript
   const logs = data || []  // Not { auditLog: data }
   ```

**Deliverables for Task 1.2:**
- ✅ Backend returns `auditLog[]` (flat array)
- ✅ User relationship included
- ✅ Frontend correctly accesses data
- ✅ No "undefined" errors
- ✅ Audit logs display with user info

**Testing:**
- Visit `https://eniolabi.com/admin/audit-logs`
- Should see table with audit log data
- No error messages
- Can filter and search logs
- User column shows username not undefined

---

### Task 1.3: Add Toast Notifications to All Mutations

**Scope:** All pages that perform mutations but don't show notifications

**Files to Update:**
- `/src/app/admin/system-settings/page.tsx`
- `/src/app/admin/health/page.tsx`
- `/src/app/notifications/settings/page.tsx`
- `/src/app/admin/maintenance-windows/page.tsx` (if mutations exist)

**Implementation:**

For each mutation without notifications:
1. Import: `import { useNotifications } from '@/contexts/NotificationContext'`
2. Get hook: `const { addToast } = useNotifications()`
3. Add callbacks to mutation:
   ```typescript
   const { mutate, isPending } = trpc.something.useMutation({
     onSuccess: () => {
       addToast({
         type: 'success',
         title: 'Success',
         message: 'Operation completed successfully'
       })
       // Optionally refetch or update local state
     },
     onError: (error) => {
       addToast({
         type: 'error',
         title: 'Error',
         message: error.message || 'Operation failed'
       })
     }
   })
   ```

**Toast Types Available:**
- `success` - Green toast for successful operations
- `error` - Red toast for errors
- `info` - Blue toast for information
- `warning` - Yellow toast for warnings

**Message Guidelines:**
- Success: "Settings saved successfully"
- Error: Show specific error message from backend
- Keep messages concise (< 80 chars)
- Include what action was performed

**Deliverables for Task 1.3:**
- ✅ Every mutation shows success toast
- ✅ Every mutation shows error toast with message
- ✅ Notifications appear immediately after operation
- ✅ Multiple operations show multiple toasts
- ✅ Toasts auto-dismiss after 3-4 seconds

---

### Task 1.4: Add Loading States to All Async Operations

**Scope:** All buttons and forms that perform async operations

**Pattern:**

```typescript
// When mutation is pending
<button disabled={isPending}>
  {isPending ? 'Loading...' : 'Save'}
</button>

// For form submissions
<div>
  {isSubmitting && <Spinner />}
  <form onSubmit={handleSubmit}>
    ...
  </form>
</div>
```

**Files to Update:**
- All admin pages
- All settings pages
- All modal forms

**Visual Indicators Needed:**

1. Disabled button state (opacity, cursor: not-allowed)
2. Text change ("Saving...", "Deleting...", etc)
3. Spinner/loader indicator (optional but nice)
4. Prevent double-submission

**Deliverables for Task 1.4:**
- ✅ All async buttons show loading state
- ✅ Buttons disabled while loading
- ✅ Loading text changes dynamically
- ✅ Double-submission prevented
- ✅ Users can't navigate away during submission

---

### Task 1.5: Implement Auto-Logout Session Management

**What to Build:**

A complete session inactivity system that:
1. Detects user inactivity (mouse/keyboard)
2. Shows warning at 5 minutes remaining
3. Auto-logs out at timeout
4. Redirects to login page
5. Shows login screen on inactivity

**New Files to Create:**

1. `/src/hooks/useActivityTimeout.ts`
   - Hook to track activity
   - Detect mouse/keyboard events
   - Manage timeout logic

2. `/src/components/SessionWarningModal.tsx`
   - Modal showing time remaining
   - "Stay Logged In" button
   - "Log Out Now" button

3. Update `/src/app/layout.tsx`
   - Add SessionWarningModal
   - Add useActivityTimeout hook
   - Wrap protected pages

**Implementation Details:**

**useActivityTimeout Hook:**
```typescript
export function useActivityTimeout(options?: {
  inactivityTimeout?: number  // ms, default 15 * 60 * 1000 (15 min)
  warningTime?: number        // ms before timeout, default 5 * 60 * 1000 (5 min)
}) {
  // Track activity
  // Show warning at 5 min
  // Auto-logout at timeout
  // Reset on activity
}
```

**Features:**
- Listen for: mousemove, keydown, click, touchstart
- Show warning modal with remaining time
- Auto-hide modal on activity
- Disable warning on logout
- Resume on login

**Configuration:**
- Default inactivity: 15 minutes
- Warning: 5 minutes before logout
- Update session maxAge in `/src/lib/auth.ts` from 24h to 15m OR use separate client-side timeout

**Flow:**
1. User logs in → start activity timer
2. No activity for 10 min → timer running silently
3. No activity for 15 min total → show warning modal
4. Warning shows → 5 minutes left
5. User can click "Stay Logged In" (resets timer)
6. Or auto-logout after warning expires
7. On logout → redirect to login page
8. Login page shows message: "Session expired. Please log in again."

**Deliverables for Task 1.5:**
- ✅ Activity detection working
- ✅ Warning modal appears at 5 min
- ✅ Countdown timer in modal
- ✅ "Stay Logged In" extends session
- ✅ Auto-logout at timeout
- ✅ Redirect to login on timeout
- ✅ Works across all pages
- ✅ No timeout during inactivity (grace period)

**Testing:**
1. Log in
2. Don't interact for 10 minutes (set shorter timeout for testing)
3. Warning should appear
4. Should show remaining time
5. Click "Stay Logged In" → resets
6. Or wait for auto-logout → redirects to login
7. Test on production

---

## 🎮 PHASE 2: ADD GAMES FEATURE (24-32 hours)

### Phase 2 Overview
This phase adds game functionality including Draughts (checkers) and Ludo. This is a significant feature addition.

---

### Task 2.1: Create Database Schema for Games

**File:** `/prisma/schema.prisma`

**Add Models:**

```prisma
enum GameType {
  DRAUGHTS
  LUDO
}

enum GameStatus {
  WAITING_FOR_PLAYERS
  IN_PROGRESS
  COMPLETED
  ABANDONED
}

model Game {
  id String @id @default(cuid())
  gameType GameType
  status GameStatus @default(WAITING_FOR_PLAYERS)
  
  // Players
  players GamePlayer[]
  
  // Current state
  currentPlayerIndex Int @default(0)
  gameState Json  // Board state, pieces, etc
  moves GameMove[]
  
  // Metadata
  title String?
  description String?
  isPublic Boolean @default(true)
  
  // Results
  winnerId String?
  winner User? @relation("GameWinner", fields: [winnerId], references: [id], onDelete: SetNull)
  createdById String
  createdBy User @relation("GameCreator", fields: [createdById], references: [id], onDelete: Cascade)
  
  // Timestamps
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  completedAt DateTime?
  
  @@index([status])
  @@index([createdById])
  @@map("games")
}

model GamePlayer {
  id String @id @default(cuid())
  gameId String
  game Game @relation(fields: [gameId], references: [id], onDelete: Cascade)
  
  userId String
  user User @relation("GamePlayer", fields: [userId], references: [id], onDelete: Cascade)
  
  playerNumber Int  // 1 or 2 for two-player games
  color String  // "white" or "black" for draughts
  score Int @default(0)
  isReady Boolean @default(false)
  
  createdAt DateTime @default(now())
  
  @@unique([gameId, userId])
  @@unique([gameId, playerNumber])
  @@map("game_players")
}

model GameMove {
  id String @id @default(cuid())
  gameId String
  game Game @relation(fields: [gameId], references: [id], onDelete: Cascade)
  
  playerNumber Int  // Which player made this move
  moveData Json  // { from: {x,y}, to: {x,y}, captures: [...] }
  moveNumber Int
  
  createdAt DateTime @default(now())
  
  @@map("game_moves")
}

model PlayerStats {
  id String @id @default(cuid())
  userId String @unique
  user User @relation("PlayerStats", fields: [userId], references: [id], onDelete: Cascade)
  
  draught_gamesPlayed Int @default(0)
  draught_gamesWon Int @default(0)
  draught_gamesLost Int @default(0)
  draught_rating Int @default(1200)
  
  ludo_gamesPlayed Int @default(0)
  ludo_gamesWon Int @default(0)
  ludo_gamesLost Int @default(0)
  ludo_rating Int @default(1200)
  
  totalGames Int @default(0)
  totalWins Int @default(0)
  winRate Float @default(0)
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@map("player_stats")
}

// Update User model to include game relations
// Add these to existing User model:
// games GamePlayer[] @relation("GamePlayer")
// createdGames Game[] @relation("GameCreator")
// wonGames Game[] @relation("GameWinner")
// playerStats PlayerStats? @relation("PlayerStats")
```

**User Model Updates:**
Add to existing User model in schema.prisma:
```prisma
// In User model
games GamePlayer[] @relation("GamePlayer")
createdGames Game[] @relation("GameCreator")
wonGames Game[] @relation("GameWinner")
playerStats PlayerStats? @relation("PlayerStats")
```

**After Schema Update:**
1. Create migration: `npx prisma migrate dev --name add_games_schema`
2. Update Prisma client: `npx prisma generate`

**Deliverables for Task 2.1:**
- ✅ Prisma schema includes all game models
- ✅ User model has game relationships
- ✅ Migration created successfully
- ✅ Database tables created
- ✅ No schema errors

---

### Task 2.2: Create Game tRPC Router

**File:** `/src/server/routers/games.ts`

**Procedures to Implement:**

```typescript
export const gamesRouter = createTRPCRouter({
  // Game Creation & Management
  createGame: protectedProcedure
    .input(z.object({
      gameType: z.enum(['DRAUGHTS', 'LUDO']),
      title: z.string().optional(),
      description: z.string().optional(),
      isPublic: z.boolean().default(true),
    }))
    .mutation(async ({ ctx, input }) => {
      // Create game with creator as player 1
      // Return game with initial state
    }),

  joinGame: protectedProcedure
    .input(z.object({
      gameId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Add current user as player 2
      // Update game status to IN_PROGRESS if 2 players
    }),

  // Game Querying
  getGame: protectedProcedure
    .input(z.object({ gameId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Get game details with players and moves
    }),

  getActiveGames: protectedProcedure
    .query(async ({ ctx }) => {
      // Get all games user can join or is playing
    }),

  getMyGames: protectedProcedure
    .query(async ({ ctx }) => {
      // Get games user created or is playing in
    }),

  getGameHistory: protectedProcedure
    .input(z.object({
      userId: z.string().optional(),
      limit: z.number().default(10),
    }))
    .query(async ({ ctx, input }) => {
      // Get completed games for user
    }),

  // Game Play
  makeMove: protectedProcedure
    .input(z.object({
      gameId: z.string(),
      moveData: z.object({
        from: z.object({ x: z.number(), y: z.number() }),
        to: z.object({ x: z.number(), y: z.number() }),
        captures: z.array(z.object({ x: z.number(), y: z.number() })).optional(),
      }),
    }))
    .mutation(async ({ ctx, input }) => {
      // Validate move
      // Update game state
      // Check for win condition
      // Advance to next player
    }),

  // Player Stats
  getPlayerStats: protectedProcedure
    .input(z.object({
      userId: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      // Get user's game statistics
    }),

  getLeaderboard: protectedProcedure
    .input(z.object({
      gameType: z.enum(['DRAUGHTS', 'LUDO']),
      limit: z.number().default(10),
    }))
    .query(async ({ ctx, input }) => {
      // Get top players by rating
    }),

  // Utility
  abandonGame: protectedProcedure
    .input(z.object({ gameId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Mark game as abandoned
      // Award win to other player if applicable
    }),
})
```

**Register Router:**
In `/src/server/routers/_app.ts`:
```typescript
export const appRouter = createTRPCRouter({
  // ... existing routers
  games: gamesRouter,
})
```

**Deliverables for Task 2.2:**
- ✅ Games router created
- ✅ All procedures implemented
- ✅ Input validation with Zod
- ✅ Error handling
- ✅ Router registered in _app.ts
- ✅ No TypeScript errors

---

### Task 2.3: Create Game UI Routes & Layout

**Files to Create:**

1. `/src/app/games/` - Games main page
2. `/src/app/games/lobby/` - Game lobby (join existing games)
3. `/src/app/games/create/` - Create new game
4. `/src/app/games/[id]/` - Specific game page
5. `/src/app/games/[id]/play/` - Game board
6. `/src/app/games/stats/` - Player statistics
7. `/src/app/games/leaderboard/` - Leaderboard

**Create `/src/app/games/page.tsx`:**
- Main games hub
- Navigation to:
  - Play Draughts
  - Play Ludo
  - Join Game (lobby)
  - My Games
  - Statistics
  - Leaderboard
- Show featured games
- Show player stats overview

**Create `/src/app/games/lobby/page.tsx`:**
- List available games waiting for players
- Filter by game type
- Join button for each game
- Create new game button

**Create `/src/app/games/create/page.tsx`:**
- Form to create new game
- Select game type (Draughts/Ludo)
- Set game title and description
- Public/private toggle
- Create button

**Create `/src/app/games/[id]/play/page.tsx`:**
- Game board UI
- Current game state display
- Move input/interaction
- Player info (who's turn, scores)
- Chat/messaging (optional)
- Resign/surrender button
- Undo move (if allowed)

**Create `/src/app/games/stats/page.tsx`:**
- Player's game statistics
- Win/loss ratio
- Rating
- Games by type breakdown
- Recent games

**Create `/src/app/games/leaderboard/page.tsx`:**
- Top players by rating
- Filter by game type
- Win rates
- Total games played

**Deliverables for Task 2.3:**
- ✅ All routes created
- ✅ Navigation working between pages
- ✅ Basic UI layout
- ✅ No broken links
- ✅ Mobile responsive

---

### Task 2.4: Implement Draughts (Checkers) Game Logic

**Files to Create:**

1. `/src/games/draughts/engine.ts` - Game engine/logic
2. `/src/games/draughts/rules.ts` - Rule validation
3. `/src/games/draughts/board.ts` - Board state management
4. `/src/components/games/DraughtsBoardUI.tsx` - Visual board

**Draughts Game Implementation:**

**Board Setup:**
- 8x8 board
- 12 pieces per side
- Black pieces on player 1 side, red on player 2 side
- Pieces placed on dark squares only
- Starting position: pieces in first 3 rows

**Game Rules:**
- Pieces move diagonally forward one square
- Capture opponent piece by jumping (must land empty square beyond)
- Multi-jumps allowed if available
- Reaching opposite end = promoted to King
- Kings can move/capture backward
- Capturing mandatory when available
- First player to lose all pieces loses

**Engine Functions:**
```typescript
// Board state
function initializeBoard(): Piece[][]

// Move validation
function getValidMoves(board: Piece[][], x: number, y: number): Move[]
function isValidMove(board: Piece[][], from: Position, to: Position): boolean
function isMandatoryCapture(board: Piece[][]): boolean

// Move execution
function makeMove(board: Piece[][], move: Move): { board: Piece[][], captured: Position[] }
function promoteToKing(board: Piece[][], x: number, y: number): void

// Game state
function checkWinCondition(board: Piece[][]): WinCondition | null
function getGameScore(board: Piece[][]): { player1: number, player2: number }

// Serialization
function boardToJson(board: Piece[][]): string
function jsonToBoard(json: string): Piece[][]
```

**UI Component (DraughtsBoardUI.tsx):**
- Render 8x8 board
- Display pieces
- Show valid moves on click
- Handle drag-and-drop (optional)
- Click-to-select piece, click-to-move pattern
- Highlight last move
- Show captured pieces
- Display current player turn

**Deliverables for Task 2.4:**
- ✅ Game engine implemented
- ✅ All rules enforced
- ✅ Board logic working
- ✅ Move validation correct
- ✅ Win condition detection
- ✅ UI renders correctly
- ✅ Playable locally (test with hardcoded state)

---

### Task 2.5: Implement Ludo Game Logic

**Similar structure to Draughts:**

**Files to Create:**

1. `/src/games/ludo/engine.ts`
2. `/src/games/ludo/rules.ts`
3. `/src/components/games/LudoBoardUI.tsx`

**Ludo Game Implementation:**

**Board Setup:**
- 2-4 players (start with 2)
- Track positions for each player
- Start positions off-board
- Home stretch at end
- Base positions at start

**Game Rules:**
- Roll dice to move
- Roll 6 to get piece out
- Move number of spaces = dice roll
- Capture opponent piece (send back to base)
- Land on home = safe
- First to get all pieces to finish wins
- Re-roll on 6

**Engine Functions:**
Similar pattern to Draughts but with different logic.

---

### Task 2.6: Create Real-Time Game Updates (WebSocket/SSE)

**Challenge:** Keep both players' boards synchronized

**Options:**
1. **Server-Sent Events (SSE)** - Use existing `/src/app/api/events/route.ts`
2. **Redis Pub/Sub** - Use existing Redis connection
3. **tRPC Subscriptions** - Implement real-time with tRPC

**Recommendation:** Use Redis Pub/Sub for simplicity

**Implementation:**
- Subscribe to game-specific channel on board load
- Broadcast move updates when made
- Receive opponent's moves in real-time
- Update board state automatically
- Handle reconnection

**Deliverables for Task 2.6:**
- ✅ Real-time move sync
- ✅ Both players see same board
- ✅ No move conflicts
- ✅ Handles disconnection
- ✅ Reconnection works

---

## 🎨 PHASE 3: FIX METRICS & DATA ISSUES (8-12 hours)

### Task 3.1: Fix Analytics Metrics

**Files:** `/src/server/routers/analytics.ts` and `/src/app/admin/analytics/page.tsx`

**Issue:** Metrics showing wrong values (0%, incorrect percentages)

**Investigation Steps:**

1. Check backend calculation in analytics.ts:
   - `getSystemOverview()` - Total, online, offline services
   - `getServiceMetrics()` - Per-service metrics
   - `getTimeSeriesData()` - Uptime over time

2. Verify data transformation:
   - Are percentages calculated correctly?
   - Are databases being queried properly?
   - Are time ranges correct?

3. Check frontend expectations:
   - Are we displaying backend data correctly?
   - Are charts receiving correct data format?

**Fix Pattern:**

For each metric:
1. Add console.log in backend to see raw data
2. Add console.log in frontend to see received data
3. Compare format expectations
4. Fix calculation or data transformation
5. Test with curl

**Specific Metrics to Check:**

- `avgUptime` calculation (should be percentage 0-100)
- `avgResponseTime` (should be in milliseconds)
- `onlineServices` count (accurate?)
- `warningServices` count (accurate?)
- Status distribution (should have online, warning, error, offline)

**Deliverables for Task 3.1:**
- ✅ Analytics shows correct metrics
- ✅ Uptime percentages accurate
- ✅ Response times correct
- ✅ Service counts match database
- ✅ Charts display real data (no empty)

**Testing:**
- Visit `https://eniolabi.com/admin/analytics`
- Verify metrics look correct
- Change time range
- Check multiple times to ensure consistency

---

### Task 3.2: Fix Health Monitoring Metrics

**Files:** `/src/app/admin/health/page.tsx` and `/src/features/health-monitoring/hooks/useHealthMonitoring.ts`

**Issue:** All components showing "MAJOR_OUTAGE" even when healthy

**Investigation:**

1. Check hook `/src/features/health-monitoring/hooks/useHealthMonitoring.ts`:
   - How is health score calculated?
   - How are services categorized as healthy/degraded/outage?
   - Is data coming from correct sources?

2. Check data transformation:
   - Are ONLINE services marked as healthy?
   - Is health score 0-100 range?
   - Is calculation logic correct?

3. Check data source:
   - Are we querying latest service status?
   - Is time range correct?

**Fix Pattern:**

Debug the health score calculation:
```typescript
// Check if this is the issue:
// systemHealth.score should be 0-100
// If all showing MAJOR_OUTAGE, likely score is < 25

// Should be something like:
// HEALTHY: score >= 80
// DEGRADED: score >= 50
// PARTIAL_OUTAGE: score >= 25
// MAJOR_OUTAGE: score < 25
```

**Deliverables for Task 3.2:**
- ✅ Health scores calculated correctly
- ✅ Status indicators accurate
- ✅ Components show correct status
- ✅ No false "MAJOR_OUTAGE" warnings
- ✅ Trends chart displays data

**Testing:**
- Visit `https://eniolabi.com/admin/health`
- Components should match actual service status
- Health score should reflect real situation
- Trends should show historical data

---

## 🧹 PHASE 4: CLEANUP & CONSOLIDATION (4-6 hours)

### Task 4.1: Remove Mock Data & Debug Code

**Files to Handle:**

1. **Remove `/src/app/debug-services/page.tsx`**
   - Delete entire file
   - Remove any references from navigation

2. **Remove `/src/app/api/test-upload/route.ts`**
   - Delete entire file
   - Only for testing, not needed in production

3. **Remove Mock Tags in `/src/features/notes/components/NoteEditor.tsx`** (lines 77-82)
   - Replace with API call to fetch tags
   - OR if no API, document that mock data is intentional

4. **Check for Other Debug Code:**
   - Search for `console.log` statements (remove in production)
   - Search for `TODO`, `FIXME` comments
   - Look for commented-out code

**Implementation:**
```typescript
// Instead of mock data:
useEffect(() => {
  setAvailableTags([
    'javascript', 'react', // etc - REMOVE THIS
  ])
}, [])

// Use API call:
useEffect(() => {
  fetchTags()
}, [])

// Or document it's temporary
```

**Deliverables for Task 4.1:**
- ✅ Debug routes removed
- ✅ Test routes removed
- ✅ Mock data replaced or documented
- ✅ Console logs cleaned up
- ✅ Production build clean

---

### Task 4.2: Consolidate Duplicate Features

**Maintenance Windows Consolidation:**

**Current State:**
- `/src/app/admin/health/page.tsx` - Has "Maintenance" tab
- `/src/app/admin/maintenance-windows/page.tsx` - Dedicated page

**Action:**

1. Move all maintenance functionality to `/src/app/admin/maintenance-windows/`
2. Ensure all features work there
3. Remove maintenance tab from health page
4. Update admin navigation to only link to consolidated page
5. Keep only these tabs in health page:
   - Overview
   - Components
   - Incidents  
   - Trends
   - Settings

**Deliverables for Task 4.2:**
- ✅ No duplicate functionality
- ✅ All maintenance features in one place
- ✅ Navigation updated
- ✅ No broken links
- ✅ Health page simplified

---

## 📱 PHASE 5: UI/UX POLISH (12-16 hours)

### Task 5.1: Add Missing Error Boundaries

**Add Error Boundaries to:**
- `/src/app/admin/analytics/`
- `/src/app/admin/health/`
- `/src/app/admin/services-config/`
- All critical admin pages

**Implementation:**

Create `/src/components/ErrorBoundary.tsx`:
```typescript
'use client'

import React, { ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="p-4 bg-red-50 border border-red-200 rounded">
          <h2 className="text-red-800 font-bold">Something went wrong</h2>
          <p className="text-red-700">{this.state.error?.message}</p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded"
          >
            Try Again
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
```

**Usage:**
```typescript
<ErrorBoundary>
  <AnalyticsContent />
</ErrorBoundary>
```

**Deliverables for Task 5.1:**
- ✅ Error boundaries on all critical pages
- ✅ Users see friendly error messages
- ✅ App doesn't crash
- ✅ Can recover from errors

---

### Task 5.2: Improve Mobile Responsiveness

**Check & Fix:**

1. **Data Tables:**
   - Test on mobile (375px width)
   - May need to stack columns
   - Consider horizontal scroll or card view

2. **Modals:**
   - Ensure full-width on mobile
   - Padding appropriate

3. **Sidebars:**
   - Collapsible on mobile
   - Don't hide important navigation

4. **Forms:**
   - Full-width inputs on mobile
   - Appropriate spacing

**Testing:**
- Use Chrome DevTools mobile emulation
- Test iPhone (375px), iPad (768px), Desktop (1024px+)
- Test landscape orientation

**Deliverables for Task 5.2:**
- ✅ All pages work on mobile
- ✅ No horizontal scrolling needed (mostly)
- ✅ Touch-friendly buttons (min 44x44px)
- ✅ Text readable on small screens

---

### Task 5.3: Dark Mode Compatibility Audit

**Check All New Components:**

1. Text colors work in dark mode
2. Backgrounds appropriate for dark mode
3. Borders visible in dark mode
4. Charts colors visible
5. Images/icons work in dark mode

**Pattern:**
```typescript
className={`
  text-gray-900 dark:text-white
  bg-white dark:bg-gray-800
  border-gray-200 dark:border-gray-700
`}
```

**Deliverables for Task 5.3:**
- ✅ All components have dark mode styles
- ✅ Toggle theme works everywhere
- ✅ Contrast meets accessibility standards
- ✅ No illegible text in either mode

---

### Task 5.4: Add Pagination for Large Lists

**Affected Pages:**
- User management list
- Services list
- Audit logs list
- Any table with 50+ potential rows

**Implementation Pattern:**

```typescript
const [page, setPage] = useState(1)
const pageSize = 20

const { data, hasMore } = trpc.users.getAll.useQuery({
  skip: (page - 1) * pageSize,
  take: pageSize
})

// In UI:
<Pagination
  currentPage={page}
  hasMore={hasMore}
  onNext={() => setPage(p => p + 1)}
  onPrev={() => setPage(p => Math.max(1, p - 1))}
/>
```

**Deliverables for Task 5.4:**
- ✅ All large lists paginated
- ✅ Page controls visible
- ✅ Works smoothly
- ✅ Shows current page info

---

## 🧪 PHASE 1 TESTING CHECKLIST & PROMPT

### ⚠️ TESTING PROMPT (Read After Completing Phase 1)

**TEST EACH ITEM BELOW. DO NOT PROCEED TO PHASE 2 UNTIL ALL TESTS PASS.**

---

### Phase 1 Testing - Button Functionality Tests

#### Test 1.1.1: System Settings - Save Settings Button
```
URL: https://eniolabi.com/admin/system-settings
Steps:
  1. Click on a setting (e.g., Health Check Interval)
  2. Change the value
  3. Click "Save Settings" button
  4. Observe loading state on button (should show "Saving...")
  5. Wait for response
  
EXPECTED RESULTS:
  ✅ Button shows "Saving..." during submission
  ✅ Button is disabled (grayed out) during submission
  ✅ Green toast appears: "Settings saved successfully"
  ✅ Toast auto-dismisses after 3-4 seconds
  ✅ Setting value is persisted (refresh page, value remains)
  
FAILURE RECOVERY:
  If test fails:
  ❌ Button does nothing → Check if mutation handler exists
  ❌ No loading state → Check useState for isPending
  ❌ No toast → Check useNotifications import and callbacks
  ❌ Error toast → Check console for error details
  
  Action: Use git to rollback
  git log --oneline | head -20
  git reset --hard <last-working-commit>
```

#### Test 1.1.2: System Settings - Maintenance Mode Toggle
```
URL: https://eniolabi.com/admin/system-settings
Steps:
  1. Find "Maintenance Mode" toggle
  2. Click toggle to ON
  3. Observe toggle state and toast
  4. Click toggle to OFF
  5. Observe toggle state and toast
  
EXPECTED RESULTS:
  ✅ Toggle button shows loading state while changing
  ✅ Toast: "Maintenance mode enabled" (or disabled)
  ✅ Toggle visually changes (blue when on)
  ✅ If you navigate away and return, toggle shows correct state
  
FAILURE RECOVERY:
  [Same as 1.1.1 above]
```

#### Test 1.1.3: System Settings - Debug Mode Toggle
```
URL: https://eniolabi.com/admin/system-settings
Steps:
  1. Find "Debug Mode" toggle
  2. Toggle ON and OFF several times
  3. Check each toggle triggers mutation
  
EXPECTED RESULTS:
  ✅ Same as Maintenance Mode toggle test
  
FAILURE RECOVERY:
  [Same as 1.1.1 above]
```

#### Test 1.1.4: Health Page - Email/Slack Alert Toggles
```
URL: https://eniolabi.com/admin/health
Steps:
  1. Click "Settings" tab in Health page
  2. Find "Email Alerts" toggle
  3. Toggle ON
  4. Check for loading state and toast
  5. Repeat with "Slack Alerts" toggle
  
EXPECTED RESULTS:
  ✅ Toggles respond to clicks
  ✅ Loading states visible
  ✅ Success toasts appear
  ✅ Settings persist
  
FAILURE RECOVERY:
  [Same as 1.1.1 above]
```

#### Test 1.1.5: Notifications Settings - Preference Toggles
```
URL: https://eniolabi.com/notifications/settings
Steps:
  1. Locate preference toggles (Email, Push, Slack, Webhook)
  2. Toggle each one ON and OFF
  3. Check for responses
  
EXPECTED RESULTS:
  ✅ Each toggle works independently
  ✅ Loading states show
  ✅ Toasts confirm changes
  ✅ Multiple toggles can be changed
  ✅ Settings saved to database
  
FAILURE RECOVERY:
  [Same as 1.1.1 above]
```

#### Test 1.1.6: Notifications Settings - Delete All Button
```
URL: https://eniolabi.com/notifications/settings
Steps:
  1. First, create some notifications (or ensure some exist)
  2. Click "Delete All" button
  3. Should show confirmation modal
  4. Click "Confirm Delete"
  5. Observe loading and toast
  
EXPECTED RESULTS:
  ✅ Confirmation modal appears before delete
  ✅ Delete button shows loading state
  ✅ Toast: "All notifications deleted successfully"
  ✅ Notifications list is now empty
  ✅ Page refreshes/updates to show empty state
  
FAILURE RECOVERY:
  If no confirmation modal:
  ❌ Confirmation modal missing → Need to add Modal component
  ❌ Notifications not deleted → Check mutation in backend
  
  Action: Use git to rollback
```

#### Test 1.1.7: Notifications Settings - Clear Archive Button
```
URL: https://eniolabi.com/notifications/settings
Steps:
  1. Find "Clear Archive" button
  2. Click it
  3. Should require confirmation
  4. Confirm deletion
  
EXPECTED RESULTS:
  ✅ Confirmation modal appears
  ✅ Archive is cleared
  ✅ Success toast appears
  
FAILURE RECOVERY:
  [Same as 1.1.6 above]
```

### Phase 1 Testing - Data Structure & Notifications Tests

#### Test 1.2.1: Audit Logs - No Error Message
```
URL: https://eniolabi.com/admin/audit-logs
Steps:
  1. Navigate to audit logs page
  2. Wait for page to load
  3. Look for "Error Loading Audit Logs" message
  4. Check console for errors (F12 → Console)
  
EXPECTED RESULTS:
  ✅ Page loads without error messages
  ✅ Audit logs table displays
  ✅ No "Cannot read properties" error
  ✅ Console is clean (no red errors)
  
FAILURE RECOVERY:
  If error persists:
  ❌ Error message shows → Data structure still mismatched
  
  Action:
  1. Check backend response: curl http://localhost:3000/api/trpc/auditLogs.getAll
  2. Compare with frontend expectations
  3. Fix data transformation
  4. Rebuild: npm run build
  5. Restart: pm2 restart eniolabi-service-hub
```

#### Test 1.2.2: Audit Logs - Table Displays Data
```
URL: https://eniolabi.com/admin/audit-logs
Steps:
  1. Check if table shows any data
  2. Look for columns: Action, User, Details, IP Address, Timestamp
  3. Try filtering by action type
  4. Try searching for username
  
EXPECTED RESULTS:
  ✅ Table displays audit log entries
  ✅ All columns show data correctly
  ✅ Filter buttons work
  ✅ Search functionality works
  ✅ Can export to CSV
  
FAILURE RECOVERY:
  If table empty but no error:
  ❌ No data in database → Create some actions (login, change setting)
  ❌ Data not loading → Check backend query
```

### Phase 1 Testing - Auto-Logout Tests

#### Test 1.5.1: Auto-Logout - Warning Appears
```
URL: https://eniolabi.com/dashboard (or any protected page)
Steps:
  1. Log in successfully
  2. DON'T interact with page (for testing, set timeout to 1-2 min)
  3. Wait for inactivity timeout
  4. Look for warning modal
  
EXPECTED RESULTS:
  ✅ After 10 minutes of inactivity (or test timeout), warning appears
  ✅ Modal shows time remaining (5 minutes)
  ✅ Countdown timer visible
  ✅ "Stay Logged In" and "Log Out Now" buttons present
  
FAILURE RECOVERY:
  If warning doesn't appear:
  ❌ Check if useActivityTimeout hook is added to layout
  ❌ Check if SessionWarningModal component rendered
  ❌ Check browser console for errors
  
  Action:
  npm run build
  pm2 restart eniolabi-service-hub
```

#### Test 1.5.2: Auto-Logout - Stay Logged In Works
```
URL: https://eniolabi.com/dashboard
Steps:
  1. Wait for warning modal to appear (from Test 1.5.1)
  2. Click "Stay Logged In" button
  3. Modal should close
  4. Timer should reset
  5. Page should continue functioning normally
  
EXPECTED RESULTS:
  ✅ Modal closes immediately on click
  ✅ Activity timer resets
  ✅ User can continue working
  ✅ No logout occurs
  
FAILURE RECOVERY:
  If user is logged out:
  ❌ Timer not resetting → Check activity detector
  ❌ Session not extended → Check mutation call
```

#### Test 1.5.3: Auto-Logout - Auto-Logout Works
```
URL: https://eniolabi.com/dashboard
Steps:
  1. Wait for warning modal
  2. Do NOT click "Stay Logged In"
  3. Wait for countdown to reach 0
  4. Wait for auto-logout
  
EXPECTED RESULTS:
  ✅ At 0 seconds, modal closes
  ✅ User is automatically logged out
  ✅ Redirected to login page
  ✅ Message: "Session expired. Please log in again"
  ✅ Cannot access dashboard without re-login
  
FAILURE RECOVERY:
  If auto-logout doesn't work:
  ❌ Check useActivityTimeout hook has logout call
  ❌ Check signOut() is imported from next-auth
  ❌ Check redirect to /auth/signin works
```

#### Test 1.5.4: Auto-Logout - Activity Resets Timer
```
URL: https://eniolabi.com/dashboard
Steps:
  1. Page has loaded (timer started)
  2. After 9 minutes, move mouse on page
  3. Timer should reset (warning shouldn't appear)
  4. Continue working normally
  
EXPECTED RESULTS:
  ✅ Mouse movement detected
  ✅ Warning modal does NOT appear
  ✅ Session continues normally
  
FAILURE RECOVERY:
  If warning still appears:
  ❌ Activity detection not working → Check event listeners
  ❌ Timer not resetting → Check reset logic in hook
```

### PHASE 1 COMPLETION CHECKLIST

Before proceeding to Phase 2, verify ALL of the following:

```
BUTTONS
  [ ] Save Settings button works with loading state
  [ ] Maintenance Mode toggle works
  [ ] Debug Mode toggle works
  [ ] Email Alerts toggle works
  [ ] Slack Alerts toggle works
  [ ] Notification preference toggles all work
  [ ] Delete All Notifications works with confirmation
  [ ] Clear Archive works with confirmation

DATA STRUCTURE
  [ ] Audit logs page loads without error
  [ ] Audit logs table displays data
  [ ] Can filter audit logs
  [ ] Can search audit logs

NOTIFICATIONS
  [ ] Success toasts appear after operations
  [ ] Error toasts appear on failures
  [ ] Toasts auto-dismiss after 3-4 seconds
  [ ] Multiple operations show multiple toasts
  [ ] Toast messages are informative

AUTO-LOGOUT
  [ ] Warning appears after 10 min inactivity
  [ ] Countdown timer visible and accurate
  [ ] "Stay Logged In" resets timer
  [ ] Auto-logout redirects to login
  [ ] Activity detection works (mouse, keyboard)
  [ ] Session message shows on expired login

BUILD & DEPLOY
  [ ] npm run build completes without errors
  [ ] PM2 restart succeeds
  [ ] https://eniolabi.com loads
  [ ] PM2 logs show no errors
  [ ] No TypeScript errors
  [ ] No console errors in browser

IF ANY TEST FAILS:
  1. Review the failure recovery steps
  2. Use git to rollback if needed
  3. Fix the issue
  4. Re-test
  5. Only proceed to Phase 2 when ALL tests pass

PHASE 1 STATUS: ✅ COMPLETE / ❌ INCOMPLETE

If complete, update IMPLEMENTATION_PROGRESS.md and commit:
git add IMPLEMENTATION_PROGRESS.md
git commit -m "docs: phase 1 testing complete - ready for phase 2"

Then proceed to PHASE 2 below.
```

---

## 🧪 PHASE 2 TESTING CHECKLIST & PROMPT

[Testing checklist for Phase 2 games will follow similar pattern]

---

## 🧪 PHASE 3 TESTING CHECKLIST & PROMPT

[Testing checklist for Phase 3 metrics will follow similar pattern]

---

## 🧪 PHASE 4 TESTING CHECKLIST & PROMPT

[Testing checklist for Phase 4 cleanup will follow similar pattern]

---

## 🧪 PHASE 5 TESTING CHECKLIST & PROMPT

[Testing checklist for Phase 5 polish will follow similar pattern]

---

