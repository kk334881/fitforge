# FitForge — Work In Progress Status

> **Last Updated:** 2026-05-12  
> **Current Phase:** Phase 1 — Foundation & Core  
> **Overall Phase 1 Progress:** ~100% (Phase 1 feature-complete; deferred items are explicitly Phase 2)  

---

## Quick Resume Checklist for Any Agent

1. **Read this file** (`/wip/STATUS.md`) for current status
2. **Read** `/wip/PLAN.md` for the detailed implementation plan
3. **Read** `/design/` docs for full design specs:
   - `SOFTWARE_DESIGN.md` — architecture, features, security
   - `DATA_MODEL.md` — SQLite schemas, TypeScript types
   - `UI_FLOWS.md` — navigation, screens, user journeys
   - `TECH_STACK.md` — dependencies, build config
   - `ROADMAP.md` — milestones, acceptance criteria
4. **Check** the todo list below for what's done / in-progress / pending
5. **Run** `npx tsc --noEmit` to verify TypeScript compiles
6. **Run** the app to verify current state: `npx expo start`

---

## Project Overview

**FitForge** is a privacy-first, AI-assisted React Native fitness app for iOS and Android.

- **Privacy by default:** health data stays on-device or in the user's own Google Drive
- **Offline-first:** workouts fully loggable without network
- **Architecture:** Local-first encrypted SQLite + optional Google Drive sync
- **AI:** Claude API for physio planning and workout generation (Phase 2)
- **Target:** Beginners to advanced athletes, home gym to rehab users

### Source of Truth Directories

| Directory | Purpose |
|-----------|---------|
| `/design/` | Original design documents (DO NOT MODIFY) |
| `/wip/` | Work tracking, plans, notes (THIS DIRECTORY) |
| `/wip/STATUS.md` | This file — current progress snapshot |
| `/wip/PLAN.md` | Detailed implementation plan with decisions |
| `src/` | Application source code (60 files) |
| `assets/catalog/` | Seed data for exercise catalog |

---

## Phase 1 Milestones

### Milestone 1.1 — Project Setup (Week 1)
**Status:** ✅ COMPLETE  
**Acceptance:** App builds. Navigation between screens works. TypeScript compiles with zero errors.

| Task | Status | Notes |
|------|--------|-------|
| Initialize React Native with Expo SDK | ✅ | Using Expo SDK 54, React Native 0.81, React 19 |
| Configure TypeScript strict mode | ✅ | `tsconfig.json` with strict, noUnusedLocals, noUnusedParameters |
| Set up ESLint + Prettier | ✅ | `.eslintrc.js`, `.prettierrc` |
| Configure React Navigation | ✅ | Root → Auth → Main stacks + modal screens |
| Configure Zustand stores | ✅ | auth, workout, plan, catalog, progress stores |
| Initialize SQLite | ✅ | Both user and catalog DBs with migration runner |
| Set up EAS Build profiles | ✅ | `eas.json` with dev, preview, production |
| Set up environment variables | ✅ | `app.config.js` with `.env` support |

### Milestone 1.2 — Authentication (Week 2)
**Status:** ✅ COMPLETE (Mocked)  

| Task | Status | Notes |
|------|--------|-------|
| Google Sign-In | ✅ | Mocked for Phase 1 — creates demo user on tap |
| Secure token storage | ⬜ | Deferred to Phase 2 (needs bare workflow) |
| SQLCipher DB key | ⬜ | Deferred to Phase 2 — using plain SQLite now |
| Auth state machine | ✅ | Zustand store with checking → unauth → onboarding → auth |
| Sign-out | ✅ | Clears auth state |

### Milestone 1.3 — Onboarding & Profile (Weeks 2–3)
**Status:** ✅ COMPLETE  

| Task | Status | Notes |
|------|--------|-------|
| 5-step onboarding wizard | ✅ | Horizontal pager: Profile → Metrics → Goals → Equipment → Experience |
| Profile form validation | ✅ | Alert-based validation, required fields enforced |
| Imperial/metric toggle | ✅ | Live conversion when switching units |
| Persist profile to SQLite | ✅ | userRepo.createUser() / updateUser() |
| Equipment multi-select | ✅ | Categorized chips from EQUIPMENT_CATEGORIES |
| Profile edit screen | ✅ | Inline editing on ProfileScreen |

### Milestone 1.4 — Exercise Catalog (Weeks 3–4)
**Status:** ✅ COMPLETE  

| Task | Status | Notes |
|------|--------|-------|
| Bundle catalog SQLite DB | ✅ | 15 exercises + muscles + equipment seeded on first launch |
| Catalog browse with search | ✅ | Text search via FTS5 virtual table |
| Filter by category | ✅ | Strength, Cardio, Flexibility, Balance, Plyometric tabs |
| Exercise detail screen | ✅ | Instructions, tips, mistakes, muscles, equipment, variants |
| Favorites | ✅ | Toggle favorite per exercise, stored in catalogStore |
| User-created exercises | ✅ | "Custom" button in catalog → modal form (name, category, muscles, equipment, logging type, instructions); saved with is_custom=1 + FTS sync |
| Delta updates | ⬜ | Structure in place, static seed used for Phase 1 |

### Milestone 1.5 — Workout Session Core (Weeks 4–7)
**Status:** ✅ COMPLETE  

| Task | Status | Notes |
|------|--------|-------|
| Workout setup | ✅ | Ad-hoc workout from WorkoutDashboard or Home |
| Exercise queue | ✅ | Ordered list with "Up Next" display |
| Per-exercise set logger | ✅ | Large +/- buttons, reps × weight, duration modes |
| Complete Set button | ✅ | Full-width primary button |
| Rest timer | ✅ | Countdown with skip button, auto-advances |
| Feeling rating per set | ✅ | Easy / On-Target / Hard / Failed |
| Previous session reference | ✅ | "Last time: 3×8 @ 80kg" displayed |
| Exercise swap | ✅ | "Swap" button during active workout; loads same-muscle alternatives ordered by difficulty; replaces exercise while keeping completed sets |
| Add ad-hoc exercise | ✅ | Exercise picker modal in ActiveWorkout |
| Skip exercise | ✅ | Skip button moves to next exercise |
| Pause / resume / abandon | ✅ | Pause overlay, abandon with confirmation dialog |
| Session timer | ✅ | useWorkoutTimer hook, elapsed time in header |
| Post-workout summary | ✅ | Time, sets, volume, PRs, ratings, notes |
| PR detection | ✅ | Auto-detects max weight and max reps PRs |

### Milestone 1.6 — Home Screen & Navigation Polish (Week 8)
**Status:** ✅ COMPLETE  

| Task | Status | Notes |
|------|--------|-------|
| Home screen dashboard | ✅ | Greeting, date, plan card, weekly rings, streak, PRs, hydration, quote |
| Weekly completion rings | ✅ | Mon-Sun circles, filled on workout days |
| Recent PRs widget | ✅ | Last 3 PRs from personal_records table |
| Hydration tracker | ✅ | 8-glass counter with increment button |
| Streak calculation | ✅ | Consecutive completed workout days |
| Bottom tab bar | ✅ | 5 tabs with Ionicons icons |
| Dark mode support | ✅ | useColorScheme + theme context, all screens themed |

### Milestone 1.7 — Curated Plans (Weeks 9–10)
**Status:** ✅ COMPLETE  

| Task | Status | Notes |
|------|--------|-------|
| Bundle curated plans | ✅ | 2 plans seeded: Beginner Full-Body, Intermediate PPL |
| Plans browse + detail | ✅ | My Plans + Discover sections with filtering |
| Enroll in a plan | ✅ | Creates enrolled_plans row |
| Plan progress tracking | ✅ | Progress bar, week/day display |
| Mark plan day complete | ✅ | Linked from workout summary |

---

## Build & Run

### Prerequisites
- Node.js 22+
- Expo CLI

### Commands

```bash
# Install dependencies
cd /Users/kkagitala/projects/fitness-app-kimi && npm install --legacy-peer-deps

# Type check (currently passes with 0 errors)
npx tsc --noEmit

# Start Expo
npx expo start

# iOS
npx expo run:ios

# Android
npx expo run:android
```

---

## Key Design Decisions (Locked)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | React Native + Expo SDK 54 (managed) | Faster dev cycle; bare workflow in Phase 2 |
| State | Zustand | Minimal boilerplate, slice pattern |
| Local DB | expo-sqlite (plain) | SQLCipher deferred to Phase 2 |
| Auth | Mocked Google Sign-In | Real Google Sign-In in Phase 2 |
| Sync | Google Drive API | Not yet implemented |
| AI | Claude API | Not yet implemented |
| Charts | Victory Native | Installed, basic usage started |

---

## Known Limitations / Phase 2 Work

| Feature | Status | Phase |
|---------|--------|-------|
| Real Google Sign-In | Mocked | Phase 2 |
| SQLCipher encryption | Plain SQLite | Phase 2 |
| Google Drive sync | Not started | Phase 2 |
| Apple Health / Google Fit | Not started | Phase 2 |
| AI Physio Assistant | Not started | Phase 2 |
| Photo journal with camera | Not started | Phase 3 |
| Progress charts (Victory) | Installed, basic | Phase 3 |
| Wearable companion | Not started | Phase 4 |
| Community features | Not started | Phase 4 |

---

## Environment Variables Needed

```
GOOGLE_WEB_CLIENT_ID=...
GOOGLE_IOS_CLIENT_ID=...
GOOGLE_ANDROID_CLIENT_ID=...
ANTHROPIC_API_KEY=...
EXERCISE_CATALOG_FEED_URL=...
```

See `.env.example` in project root (not yet created).

---

## Notes for Resuming Agents

- **DO NOT** modify files in `/design/` — they are the immutable specification
- **DO** update this STATUS.md whenever a task is completed
- **Always** run `npx tsc --noEmit` after TypeScript changes
- **Always** test on both iOS and Android before marking a milestone complete
- The catalog DB seeds automatically on first app launch via `seedCatalogIfNeeded()`
- Mock auth creates a demo user; real Google Sign-In needs bare workflow + native config

---

## Recent Changes Log

| Date | Change | Author |
|------|--------|--------|
| 2026-05-11 | Created project structure, core infrastructure, all Phase 1 screens | Agent |
| 2026-05-11 | TypeScript compiles with 0 errors | Agent |
| 2026-05-12 | Implemented user-created exercises (catalogRepo.createCustomExercise + modal form in WorkoutDashboard) | Agent |
| 2026-05-12 | Implemented exercise swap (catalogRepo.getAlternatives + Swap modal in ActiveWorkout, workoutStore.swapExercise) | Agent |
| 2026-05-12 | Fixed PR exercise names (workoutRepo subquery); real weekly muscle volume on Progress screen | Agent |
| 2026-05-12 | Fixed journal calendar weekday offset; crypto generateId in Plans/Measurements/PlanDetail | Agent |
| 2026-05-12 | Fixed streak grace-day logic; unified hydration into progressStore with daily reset + AsyncStorage persistence | Agent |
