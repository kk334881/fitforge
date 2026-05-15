# FitForge — Agent Workflow Guide

> This document defines the development loop for AI agents working on FitForge.
> Read this file at the start of every session.

---

## Project Overview

**FitForge** is a privacy-first React Native fitness app (iOS + Android) built with Expo SDK. It uses:
- React Native with Expo modules (managed workflow)
- Zustand for state management
- SQLite (expo-sqlite) for local data
- React Navigation for routing
- Victory Native for charts

The app is currently in **Phase 1** (~95% complete). Core features implemented:
- Mocked authentication + 5-step onboarding
- Exercise catalog with search, filters, and custom exercises
- Active workout session logging (sets, reps, weight, rest timer)
- Home dashboard (streak, hydration, weekly rings, PRs)
- Curated fitness plans with enrollment

---

## Agent Loop: Make → Verify → Iterate

Every change MUST follow this loop. Do not skip verification.

```
1. PLAN    → Read /wip/STATUS.md and /wip/PLAN.md to understand current state
2. CHANGE  → Make the minimal code change required
3. TYPECHECK → Run `npx tsc --noEmit` (must pass with 0 errors)
4. BUILD   → Run `npx expo export --platform web` (must succeed)
5. TEST    → Run `npx playwright test` (must pass)
6. COMMIT  → Update /wip/STATUS.md if a milestone task is completed
7. REPEAT  → Next change
```

### Step 1: Plan
- Read `/wip/STATUS.md` for current progress
- Read `/wip/PLAN.md` for implementation details
- Read relevant `/design/` docs for specs (do not modify `/design/`)

### Step 2: Change
- Make **minimal** changes to achieve the goal
- Follow existing code style (Prettier + ESLint config in repo)
- Add `testID` props to any new interactive UI elements so tests remain stable
- Re-use existing components from `src/components/ui/`

### Step 3: TypeCheck
```bash
npx tsc --noEmit
```
- Must exit with code 0 and 0 errors
- Fix any type errors before proceeding

### Step 4: Build Web Export
```bash
npx expo export --platform web
```
- This creates a static web build in `dist/`
- Playwright tests run against this build
- If the build fails, fix errors before testing

### Step 5: Run Playwright Tests
```bash
npx playwright test
```
- Tests run headlessly against the `dist/` build
- If tests fail:
  1. Read the test failure message and trace
  2. Open the HTML report: `npx playwright show-report tests/results/html-report`
  3. Fix the code OR fix the test if the UI legitimately changed
  4. Re-run `npx playwright test`
- Do NOT mark a task complete while tests are red

### Step 6: Update Status
- If you completed a task from `/wip/STATUS.md`, update its status to ✅
- Add an entry to the Recent Changes Log at the bottom of `/wip/STATUS.md`

### Step 7: Repeat
- Pick the next task and return to Step 1

---

## Testing Strategy

### Playwright Integration Tests (`/tests/`)

Playwright tests run against the **React Native web build** (`react-native-web`). This is the fastest, most stable way to verify UI flows without native mobile simulators.

**Test files:**
| File | Coverage |
|------|----------|
| `tests/specs/auth.spec.ts` | Welcome → Sign In → Onboarding → Home |
| `tests/specs/workout.spec.ts` | Quick Start → Add Exercise → Log Set → Abandon |
| `tests/specs/plans.spec.ts` | Browse Plans → Filter → Enroll |

**Test utilities:**
| File | Purpose |
|------|---------|
| `tests/fixtures/helpers.ts` | `resetAppState()`, `completeOnboarding()` |

**Playwright config:** `playwright.config.ts`
- Builds `dist/` automatically before running tests
- Uses mobile viewport (390×844) to approximate a phone
- Runs 1 worker sequentially (SQLite on web shares storage)
- Generates HTML + JSON reports in `tests/results/`

### Adding New Tests

When you add a new screen or user flow:
1. Add `testID` props to key interactive elements in the React Native components
2. Add a new `*.spec.ts` file under `tests/specs/`
3. Import helpers from `tests/fixtures/helpers.ts`
4. Call `resetAppState(page)` in `test.beforeEach`
5. Run `npx playwright test` to verify

### Unit Tests (Jest)

The project also has Jest configured for unit testing:
```bash
npx jest
```
Use this for testing pure functions, store logic, and repository methods. Keep unit tests in `__tests__/` folders adjacent to the code they test.

---

## Key File Directories

| Directory | Purpose | Mutable? |
|-----------|---------|----------|
| `/design/` | Original design specs | ❌ NO |
| `/wip/` | Work tracking, plans, status | ✅ YES |
| `/src/` | Application source code | ✅ YES |
| `/tests/` | Playwright integration tests | ✅ YES |
| `/assets/` | Images, fonts, catalog seed data | ✅ YES |
| `/dist/` | Generated web build (auto) | ⚠️ Auto-generated |

---

## Code Conventions

- **TypeScript**: strict mode enabled. No `any` without justification.
- **Imports**: Use `@/` alias for `src/`
- **Components**: Functional components with hooks
- **Styling**: StyleSheet + theme tokens from `constants/theme.ts`
- **State**: Zustand stores in `src/stores/`
- **DB**: Repository pattern in `src/services/db/`
- **Navigation**: React Navigation v7, types in `src/app/navigation/types.ts`

---

## Common Commands

```bash
# Install dependencies
npm install --legacy-peer-deps

# Type check
npx tsc --noEmit

# Start dev server
npx expo start

# Build web export
npx expo export --platform web

# Run all integration tests
npx playwright test

# Run specific test file
npx playwright test tests/specs/auth.spec.ts

# Run tests with UI mode (for debugging)
npx playwright test --ui

# Run unit tests
npx jest

# Lint
npx eslint src/

# Format
npx prettier --write src/
```

---

## Troubleshooting

**Playwright tests timeout on build**
- Check `npx expo export --platform web` works standalone
- If native modules cause issues, ensure they have web fallbacks

**SQLite data persists between tests**
- `resetAppState(page)` clears localStorage + IndexedDB + cookies
- If data still persists, the app may be using OPFS. File an issue in the repo.

**Tests pass locally but fail in CI**
- Playwright config has `retries: 2` in CI
- Check screenshots/videos in `tests/results/`

**React Navigation modals not found**
- Modals render outside the normal DOM tree on web
- Use `page.getByText()` or `page.locator()` with visible checks
- Add `testID` props to modal headers and action buttons

---

## Phase 2+ Prep

Features not yet implemented (do not test these):
- Real Google Sign-In (mocked in Phase 1)
- SQLCipher encryption (plain SQLite now)
- Google Drive sync
- Apple Health / Google Fit
- AI Physio Assistant
- Photo journal with camera

When Phase 2 work begins, expand the Playwright test suite to cover new flows.
