# FitForge — Phase 1 Implementation Plan

> **Companion to** `/wip/STATUS.md`. This document contains the detailed implementation plan, architecture decisions, and file-level breakdown for Phase 1.

---

## Table of Contents

1. [Directory Structure](#directory-structure)
2. [Milestone 1.1 — Project Setup](#milestone-11--project-setup)
3. [Milestone 1.2 — Authentication](#milestone-12--authentication)
4. [Milestone 1.3 — Onboarding & Profile](#milestone-13--onboarding--profile)
5. [Milestone 1.4 — Exercise Catalog](#milestone-14--exercise-catalog)
6. [Milestone 1.5 — Workout Session Core](#milestone-15--workout-session-core)
7. [Milestone 1.6 — Home Screen & Navigation Polish](#milestone-16--home-screen--navigation-polish)
8. [Milestone 1.7 — Curated Plans](#milestone-17--curated-plans)
9. [Testing Strategy](#testing-strategy)
10. [Known Risks & Mitigations](#known-risks--mitigations)

---

## Directory Structure

```
fitforge/
├── .env
├── .env.example
├── app.json
├── eas.json
├── babel.config.js
├── metro.config.js
├── tsconfig.json
├── jest.config.js
├── .eslintrc.js
├── .prettierrc
├── package.json
├── assets/
│   ├── fonts/
│   ├── images/
│   └── catalog/
│       ├── fitforge_catalog.db       # Pre-built catalog SQLite DB
│       ├── exercises.json            # Source of truth for exercises
│       ├── muscles.json
│       ├── equipment.json
│       └── curated_plans.json
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── navigation/
│   │   │   ├── RootNavigator.tsx
│   │   │   ├── AuthNavigator.tsx
│   │   │   ├── MainTabNavigator.tsx
│   │   │   └── types.ts
│   │   └── providers/
│   │       ├── AuthProvider.tsx
│   │       ├── ThemeProvider.tsx
│   │       └── DatabaseProvider.tsx
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── WelcomeScreen.tsx
│   │   │   ├── GoogleSignInScreen.tsx
│   │   │   └── OnboardingScreen.tsx
│   │   ├── home/
│   │   │   └── HomeScreen.tsx
│   │   ├── workout/
│   │   │   ├── WorkoutDashboardScreen.tsx
│   │   │   ├── ActiveWorkoutScreen.tsx
│   │   │   ├── ExerciseDetailScreen.tsx
│   │   │   └── WorkoutSummaryScreen.tsx
│   │   ├── plans/
│   │   │   ├── PlansScreen.tsx
│   │   │   └── PlanDetailScreen.tsx
│   │   ├── progress/
│   │   │   ├── ProgressScreen.tsx
│   │   │   └── MeasurementsScreen.tsx
│   │   ├── journal/
│   │   │   ├── JournalScreen.tsx
│   │   │   └── JournalEntryScreen.tsx
│   │   └── profile/
│   │       ├── ProfileScreen.tsx
│   │       ├── EquipmentScreen.tsx
│   │       └── SettingsScreen.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── IconButton.tsx
│   │   │   └── ScreenWrapper.tsx
│   │   ├── workout/
│   │   │   ├── WorkoutTimer.tsx
│   │   │   ├── ExerciseCard.tsx
│   │   │   ├── SetLogger.tsx
│   │   │   └── RestTimer.tsx
│   │   └── charts/
│   │       └── ProgressChart.tsx
│   ├── stores/
│   │   ├── authStore.ts
│   │   ├── workoutStore.ts
│   │   ├── planStore.ts
│   │   ├── journalStore.ts
│   │   ├── progressStore.ts
│   │   └── catalogStore.ts
│   ├── services/
│   │   ├── auth/
│   │   │   └── googleAuth.ts
│   │   ├── db/
│   │   │   ├── database.ts
│   │   │   ├── userDb.ts
│   │   │   ├── catalogDb.ts
│   │   │   ├── migrations/
│   │   │   │   ├── user/
│   │   │   │   │   └── 001_initial.sql
│   │   │   │   └── catalog/
│   │   │   │       └── 001_initial.sql
│   │   │   ├── workoutRepo.ts
│   │   │   ├── userRepo.ts
│   │   │   ├── planRepo.ts
│   │   │   └── catalogRepo.ts
│   │   ├── catalog/
│   │   │   └── exerciseCatalog.ts
│   │   └── crypto/
│   │       └── encryption.ts
│   ├── hooks/
│   │   ├── useWorkoutTimer.ts
│   │   ├── useAuth.ts
│   │   └── useTheme.ts
│   ├── constants/
│   │   ├── theme.ts
│   │   ├── exerciseCategories.ts
│   │   └── config.ts
│   └── types/
│       ├── workout.types.ts
│       ├── user.types.ts
│       ├── plan.types.ts
│       ├── catalog.types.ts
│       └── journal.types.ts
├── design/                    # Immutable design docs (DO NOT MODIFY)
│   ├── SOFTWARE_DESIGN.md
│   ├── DATA_MODEL.md
│   ├── UI_FLOWS.md
│   ├── TECH_STACK.md
│   └── ROADMAP.md
└── wip/                       # Work tracking
    ├── STATUS.md
    ├── PLAN.md
    └── notes/
```

---

## Milestone 1.1 — Project Setup

### 1.1.1 Initialize React Native Project

Use `create-expo-app` with bare workflow template:

```bash
npx create-expo-app FitForge --template bare-minimum
```

### 1.1.2 TypeScript Configuration

`tsconfig.json`:
- `strict: true`
- `noImplicitAny: true`
- `strictNullChecks: true`
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `baseUrl: "src"`
- `paths: { "@/*": ["./*"] }`

### 1.1.3 ESLint + Prettier

ESLint config extends:
- `@react-native`
- `plugin:@typescript-eslint/recommended`
- `plugin:react-hooks/recommended`

Prettier config:
- `singleQuote: true`
- `trailingComma: 'all'`
- `printWidth: 100`
- `tabWidth: 2`

### 1.1.4 Install Core Dependencies

From TECH_STACK.md dependencies list. Group installations:

**Navigation & State:**
```bash
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context zustand immer
```

**Database & Auth:**
```bash
npm install expo-sqlite @react-native-google-signin/google-signin react-native-keychain expo-crypto
```

**Expo Modules:**
```bash
npx expo install expo-camera expo-file-system expo-notifications expo-keep-awake expo-image-manipulator expo-image-picker expo-constants
```

**UI & Utilities:**
```bash
npm install react-native-reanimated react-native-gesture-handler victory-native react-hook-form date-fns @expo/vector-icons
```

**Dev Dependencies:**
```bash
npm install -D typescript @types/react @types/react-native jest @testing-library/react-native eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser prettier
```

### 1.1.5 React Navigation Setup

Structure:
```
RootNavigator (NavigationContainer)
├── AuthStack (Stack.Navigator, conditionally shown)
│   ├── WelcomeScreen
│   └── OnboardingScreen
└── MainStack (Stack.Navigator)
    └── MainTabNavigator (BottomTab)
        ├── HomeTab → HomeScreen
        ├── WorkoutTab → WorkoutDashboardScreen
        ├── PlansTab → PlansScreen
        ├── ProgressTab → ProgressScreen
        └── JournalTab → JournalScreen
```

Plus modal stacks for:
- ActiveWorkoutStack (full-screen modal)
- ProfileStack (slide-over)

### 1.1.6 Zustand Store Skeleton

Create store files with initial state and action types:

```typescript
// stores/authStore.ts
interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;
  isLoading: boolean;
  signIn: (user: UserProfile) => void;
  signOut: () => void;
  completeOnboarding: () => void;
}
```

### 1.1.7 SQLite Database Initialization

Two database connections:
1. `fitforge_user.db` — encrypted, all user data
2. `fitforge_catalog.db` — unencrypted, bundled catalog

Migration runner in `services/db/database.ts`:
- Reads `.sql` files from `services/db/migrations/`
- Tracks applied migrations in `_migrations` table
- Runs unapplied migrations on app launch

### 1.1.8 EAS Build Configuration

`eas.json` with development, preview, and production profiles.

### 1.1.9 Environment Variables

`app.config.js` reads from `.env` and exposes via `expo-constants`.

---

## Milestone 1.2 — Authentication

### 1.2.1 Google Sign-In Integration

- Configure iOS: `URL Types` in Info.plist with reversed client ID
- Configure Android: `google-services.json` from Firebase Console
- Implement `GoogleSignin.configure()` with webClientId
- `signIn()` → get `idToken` → verify → extract profile

### 1.2.2 Secure Token Storage

- `react-native-keychain.setGenericPassword('google_token', token)`
- Store refresh token separately
- On app launch: try silent sign-in, refresh if needed

### 1.2.3 SQLCipher Key Derivation

```typescript
function deriveDbKey(googleId: string, deviceId: string): Promise<string> {
  const salt = await getOrCreateSalt(); // stored in keychain
  return pbkdf2(googleId + deviceId, salt, 310000, 32, 'sha256');
}
```

For Phase 1, use `expo-sqlite` (unencrypted) and add SQLCipher in Phase 2 to avoid build complexity. **Decision:** Implement encryption abstraction layer now, but use plain SQLite initially.

### 1.2.4 Auth State Machine

Zustand store handles:
- `CHECKING` → `AUTHENTICATED` | `UNAUTHENTICATED`
- `UNAUTHENTICATED` → `AUTHENTICATED` (after sign-in)
- `AUTHENTICATED` → `ONBOARDING` (if first time)
- `ONBOARDING` → `AUTHENTICATED` (after complete)
- `AUTHENTICATED` → `UNAUTHENTICATED` (after sign-out)

---

## Milestone 1.3 — Onboarding & Profile

### 1.3.1 Onboarding Wizard

Single screen with horizontal pager (5 steps):
1. **Profile** — name (pre-filled), date of birth, gender
2. **Metrics** — height, weight, units toggle
3. **Goals** — multi-select up to 3 from 7 options
4. **Equipment** — categorized multi-select from catalog
5. **Injuries** — experience level, current injuries

Use `react-native-pager-view` or horizontal ScrollView with snap.

### 1.3.2 Form Validation

React Hook Form with validation:
- Required fields: name, dob, gender, height, weight, experience
- Goals: min 1, max 3
- Equipment: optional
- Injuries: optional

### 1.3.3 Unit Conversion

Toggle between metric/imperial:
- Height: cm ↔ ft/in
- Weight: kg ↔ lbs
- Store in metric internally, convert for display

### 1.3.4 Profile Persistence

On completion:
1. Insert into `users` table
2. Insert goals into `user_goals`
3. Insert equipment into `user_equipment`
4. Insert initial body measurement (if provided)
5. Mark onboarding complete
6. Navigate to Home

### 1.3.5 Profile Edit Screen

Post-onboarding editing:
- Reuse form components from onboarding
- Update `users` table + `updated_at`

---

## Milestone 1.4 — Exercise Catalog

### 1.4.1 Catalog Database

Pre-populate `fitforge_catalog.db` with:
- ~500 exercises covering all major movements
- All muscle groups
- All equipment types
- 5 curated plans

Data sourced from `/assets/catalog/*.json` files.
Build script (`scripts/build-catalog-db.js`) generates the SQLite file at build time.

### 1.4.2 Catalog Browse Screen

- Search bar with FTS5 (`exercises_fts` virtual table)
- Category tabs: All, Strength, Cardio, Flexibility, Balance, Plyometric
- Filter chips: Muscle group, Equipment, Difficulty
- Exercise list cards with thumbnail, name, muscles, difficulty

### 1.4.3 Exercise Detail Screen

- Exercise name + aliases
- Primary/secondary muscle groups with text labels
- Equipment tags
- Difficulty badge
- Instructions (numbered list)
- Common mistakes
- Tips
- Video link (opens external browser)
- "Add to Favorites" toggle
- "Start Exercise" button (starts ad-hoc workout)

### 1.4.4 Favorites

- `favorite_exercises` table in user DB
- Toggle in detail screen
- Filter in browse to show favorites only

### 1.4.5 User-Created Exercises

- Form: name, category, primary muscles, equipment, instructions
- Stored in catalog DB with `is_custom = 1`
- Appears in search alongside curated exercises

### 1.4.6 Delta Updates

On app launch:
1. Check `catalog_meta.last_updated` vs remote feed timestamp
2. If newer feed available, fetch delta JSON
3. Apply inserts/updates to catalog DB
4. Update `catalog_meta`

For Phase 1, implement the check structure but use a mock/static delta feed.

---

## Milestone 1.5 — Workout Session Core

### 1.5.1 Workout Setup Flow

Bottom sheet / modal:
- Option A: "Start Plan Workout" → show active plan days, pick today's
- Option B: "Quick Start" → ad-hoc, name optional (auto: "Monday Arms")
- Option C: "Build Workout" → pick exercises from catalog

### 1.5.2 Exercise Queue

Ordered list of exercises for the session.
Each exercise has:
- Exercise reference (ID + name)
- Planned sets (from plan or user-defined)
- Completed sets (empty initially)

### 1.5.3 Set Logger

Different input modes based on `logging_type`:
- `reps_weight`: reps × weight (strength)
- `reps_only`: reps only (bodyweight)
- `duration`: time in seconds (holds, planks)
- `distance_pace`: distance + time (cardio)

UI: Large increment/decrement buttons, direct text input fallback.

### 1.5.4 Complete Set Flow

1. User logs values
2. Taps "Complete Set" (large button, ~80% width)
3. Set saved to `workout_sets` table
4. Rest timer auto-starts (default: 90s, configurable)
5. Next set becomes active

### 1.5.5 Rest Timer

- Native timer that survives app backgrounding
- Countdown display with circular progress
- Vibration alert when complete
- Skip button
- Adjustable duration

For Phase 1, implement with `expo-notifications` scheduled notifications + in-app countdown. Full native module in Phase 2.

### 1.5.6 Previous Session Reference

Query: "Last session's sets for this exercise"
Show: "Last time: 3×8 @ 80kg" (aggregated from last session)

### 1.5.7 Exercise Swap

- Tap "Swap" → show alternatives
- Filter: same primary muscle group, user-available equipment
- Order by: similar difficulty, then popularity

### 1.5.8 Session Controls

- Pause/Resume: pauses session timer, keeps state
- Skip exercise: marks remaining sets as skipped
- Add ad-hoc: opens catalog picker, adds to queue
- Abandon: confirmation dialog, marks session as `abandoned`
- Camera: take photo tagged to session

### 1.5.9 Session Timer

- Elapsed time since session start
- Runs while app is backgrounded (track start time, compute delta on resume)
- Display in header

### 1.5.10 Post-Workout Summary

- Total time, sets completed, total volume (kg × reps)
- Estimated calories (formula based on METs × weight × duration)
- New PRs highlighted with trophy icon
- Energy rating (1-5)
- Difficulty rating (1-5)
- Notes input
- Photo gallery
- "Done" button → returns to Home

### 1.5.11 PR Detection

After session save:
1. For each exercise, check if any set exceeds stored PR
2. Metrics checked: max_weight_kg, max_reps, max_volume
3. If new PR: insert/update `personal_records` table
4. Show in summary

---

## Milestone 1.6 — Home Screen & Navigation Polish

### 1.6.1 Home Screen Layout

- Greeting with user name
- Today's date
- Recovery score (static/mock for Phase 1)
- Today's plan card (if active plan)
- Weekly rings (workout days this week)
- Recent PRs (last 3)
- Hydration tracker (glasses counter, persists to user DB)
- Pain check-in (if active physio plan — placeholder for Phase 1)
- Motivational quote (static list, rotated daily)

### 1.6.2 Weekly Rings

- 7 circles for Mon-Sun
- Filled if workout completed that day
- Count: X/7 days
- Data from `workout_sessions` table

### 1.6.3 Streak Calculation

- Consecutive days with a completed workout
- Break streak if gap > 1 day
- Display on home screen

### 1.6.4 Bottom Tab Bar

- 5 tabs: Home, Workout, Plans, Progress, Journal
- Icons from `@expo/vector-icons` (Ionicons)
- Badges: streak number, active plan count

### 1.6.5 Floating Action Button

- Centered above tab bar
- Lightning bolt icon
- Taps open workout setup bottom sheet
- "Start Workout in 2 taps" requirement

### 1.6.6 Dark Mode

- Theme context with `useColorScheme()`
- Colors defined in `constants/theme.ts` for both modes
- All screens read from theme

---

## Milestone 1.7 — Curated Plans

### 1.7.1 Curated Plans Data

5 plans bundled in catalog DB:
1. **Beginner Full-Body** — 4 weeks, 3 days/week, no equipment
2. **Intermediate PPL** — 8 weeks, 6 days/week, gym equipment
3. **Weight Loss Circuit** — 6 weeks, 4 days/week, dumbbells
4. **Endurance Builder** — 6 weeks, 5 days/week, mixed cardio/strength
5. **Flexibility & Mobility** — 4 weeks, daily, no equipment

### 1.7.2 Plans Browse Screen

- "My Plans" section (active/paused)
- "Discover Plans" section (all curated plans)
- Filter chips: Beginner, Intermediate, Advanced, Goal-based
- Plan cards: name, duration, days/week, equipment, difficulty

### 1.7.3 Plan Detail Screen

- Plan name, description, goals, level
- Duration and schedule
- Equipment required
- Week-by-week breakdown (expandable)
- Day-by-day exercise list
- "Enroll" button

### 1.7.4 Enroll in Plan

- Insert into `enrolled_plans`
- Set `started_at = now`
- Compute `target_end_at = started_at + duration_weeks`
- Set `current_week = 1, current_day = 1`

### 1.7.5 Plan Day Scheduling

Given start date and day number:
- Compute which workout day is "today"
- Show on home screen as "Today's Plan"
- Handle rest days

### 1.7.6 Concurrent Plans

- User can enroll in multiple plans
- Home screen shows all "today" workouts
- User picks which to do

### 1.7.7 Plan Progress

- Progress bar: `% = completed_days / total_days`
- Checkpoints at regular intervals (e.g., every 4 weeks)
- Update progress on workout summary completion

---

## Testing Strategy

### Unit Tests

| Module | Tests |
|--------|-------|
| `authStore` | sign-in, sign-out, state transitions |
| `workoutRepo` | CRUD sessions, sets, PR detection |
| `catalogRepo` | search, filter, pagination |
| `encryption` | encrypt/decrypt round-trip |
| `theme` | dark/light mode switching |

### Integration Tests

- Full onboarding flow
- Complete workout session lifecycle
- Plan enrollment + workout + progress update

### E2E Tests (Maestro)

```yaml
# e2e/onboarding.yaml
appId: com.fitforge.app
---
- launchApp
- tapOn: "Continue with Google"
# ... mock sign-in
- tapOn: "Next"
# ... complete 5 steps
- assertVisible: "Good morning"
```

---

## Known Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| SQLCipher build complexity | High | Defer to Phase 2; use plain expo-sqlite in Phase 1 |
| Google Sign-In native config | Medium | Test early on real devices; use Expo dev client |
| Rest timer backgrounding | Medium | Use expo-notifications as fallback; native module in Phase 2 |
| Catalog DB size (500 exercises) | Low | Pre-build at compile time; ~1MB SQLite file |
| Victory Native performance | Medium | Test with 6 months of data; fallback to simpler charts |
| iOS HealthKit permissions | Medium | Request at first use, not app launch |
| Multi-device sync conflicts | Medium | Phase 2 feature; design data model with sync_pending now |

---

## Development Workflow

1. **Pick a milestone** from STATUS.md
2. **Create a branch** (if using git): `git checkout -b milestone-1.x`
3. **Implement** the tasks in order
4. **Update STATUS.md** as tasks complete
5. **Run tests**: `npx tsc --noEmit && npx jest && npx eslint src/`
6. **Move to next milestone**
