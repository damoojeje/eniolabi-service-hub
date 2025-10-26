# 🤖 CLAUDE CLI - ITERATIVE PHASE IMPLEMENTATION PROMPT

This prompt executes all 5 phases of the audit implementation, iterating through each phase and waiting for user confirmation to proceed to the next.

---

## 🚀 HOW TO USE THIS PROMPT

Copy and paste the following into your terminal:

```bash
claude run "
You are implementing the Eniolabi Service Hub comprehensive audit fix using an iterative approach.

MASTER INSTRUCTIONS:
1. Read /var/www/eniolabi.com/CLAUDE_CLI_IMPLEMENTATION_PROMPT.md (this is your complete guide)
2. Execute PHASE 1 completely, following all the steps
3. After Phase 1 is done, WAIT FOR USER FEEDBACK before proceeding
4. Only move to PHASE 2 when user says 'proceed to phase 2'
5. Repeat this pattern for all 5 phases

PHASE 1: CRITICAL FIXES (Status: STARTING)
==========================================
Read the implementation prompt and execute:
- Task 1.1: Fix 8 non-functional buttons
- Task 1.2: Fix audit logs data structure error
- Task 1.3: Add toast notifications to all mutations
- Task 1.4: Add loading states to all async operations
- Task 1.5: Implement auto-logout session management

For each task:
1. Show me the code implementation
2. I will confirm before you commit
3. After confirmation, run: git commit -m 'fix/feat: ...'
4. Update IMPLEMENTATION_PROGRESS.md
5. After ALL tasks in Phase 1 done, run build and deployment checks

AFTER PHASE 1 IS COMPLETE:
- Report the Phase 1 Completion Template (see implementation prompt lines 235-263)
- List all commits made in Phase 1
- Show test results from the Phase 1 checklist
- ASK: 'Ready to proceed to PHASE 2?'
- WAIT FOR USER RESPONSE before continuing

When user says 'proceed to phase 2' (or similar):

PHASE 2: GAMES FEATURE (Status: PENDING)
=========================================
Execute:
- Task 2.1: Create database schema for games
- Task 2.2: Create games tRPC router
- Task 2.3: Create game UI routes and components
- Task 2.4: Implement Draughts game integration
- Task 2.5: Implement Ludo game integration  
- Task 2.6: Real-time multiplayer game synchronization

Follow same pattern: show code, commit after confirmation, test, report completion.
AFTER PHASE 2: ASK 'Ready to proceed to PHASE 3?'

PHASE 3: FIX METRICS (Status: PENDING)
=======================================
Execute:
- Task 3.1: Fix analytics dashboard metrics and graphs
- Task 3.2: Fix health monitoring dashboard metrics
- Task 3.3: Fix charts and data visualization

Follow same pattern. AFTER PHASE 3: ASK 'Ready to proceed to PHASE 4?'

PHASE 4: CLEANUP (Status: PENDING)
==================================
Execute:
- Task 4.1: Remove mock data
- Task 4.2: Remove debug/test API routes
- Task 4.3: Consolidate duplicate pages and components
- Task 4.4: Clean up documentation

Follow same pattern. AFTER PHASE 4: ASK 'Ready to proceed to PHASE 5?'

PHASE 5: POLISH & OPTIMIZATION (Status: PENDING)
=================================================
Execute:
- Task 5.1: Add error boundaries to all pages
- Task 5.2: Verify mobile responsiveness
- Task 5.3: Test dark mode compatibility
- Task 5.4: Add pagination and infinite scroll
- Task 5.5: Performance optimization

Follow same pattern. AFTER PHASE 5: Report final completion.

IMPORTANT NOTES:
- Reference /var/www/eniolabi.com/CLAUDE_CLI_IMPLEMENTATION_PROMPT.md for ALL details
- Each phase must be FULLY COMPLETE before proceeding to next
- After each phase, run full build and deployment checks
- Only proceed when user explicitly says to proceed
- Maintain IMPLEMENTATION_PROGRESS.md throughout
- Commit after each successful task
- Show completion report after each phase

START NOW: Begin PHASE 1 by reading the implementation prompt and executing Task 1.1.
"
```

---

## 📋 WHAT THIS DOES

1. **Executes Phase 1** completely with all 5 tasks
2. **After Phase 1** - Reports completion and asks for permission to proceed
3. **Waits for your feedback** - You can test and verify before continuing
4. **Repeats for Phases 2-5** - Same pattern for each phase
5. **Commits throughout** - Git checkpoints after each task
6. **Tracks progress** - Updates IMPLEMENTATION_PROGRESS.md at each step

---

## ✅ WORKFLOW

### Phase 1
```
User: Runs claude prompt
Claude: Implements Phase 1 tasks
Claude: Shows Phase 1 Completion Report
Claude: Asks "Ready to proceed to PHASE 2?"
User: Tests or asks questions
User: Says "proceed to phase 2"
```

### Phase 2
```
Claude: Implements Phase 2 tasks
Claude: Shows Phase 2 Completion Report
Claude: Asks "Ready to proceed to PHASE 3?"
User: Tests
User: Says "proceed to phase 3"
```

And so on through all 5 phases...

---

## 🎯 TO START

Just copy the prompt above and run:

```bash
claude run "You are implementing the Eniolabi Service Hub..."
```

Then after each phase completes, respond with:
- `proceed to phase 2`
- `proceed to phase 3`
- `proceed to phase 4`
- `proceed to phase 5`

Or ask questions/request changes before proceeding!
