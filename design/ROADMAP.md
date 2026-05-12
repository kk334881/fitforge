# FitForge — Build Roadmap

## Overview

The app is built in four phases. Each phase produces a shippable product — no half-finished features are left open between phases.

| Phase | Name | Duration | Output |
|-------|------|----------|--------|
| 1 | Foundation & Core | 8–10 weeks | Working app: auth, profile, workout logging, exercise catalog |
| 2 | Intelligence & Integrations | 6–8 weeks | AI physio, Drive sync, Health integrations, plans |
| 3 | Polish & Journaling | 4–5 weeks | Photo journal, progress charts, adaptive coaching |
| 4 | Scale (Optional) | 6+ weeks | Community, wearable, nutrition, backend for social |

---

## Phase 1 — Foundation & Core (Weeks 1–10)

**Goal:** A user can log in, set up their profile, browse exercises, and log a workout end-to-end.

### Milestone 1.1 — Project Setup (Week 1)

- [ ] Initialize React Native bare workflow with Expo SDK
- [ ] Configure TypeScript with strict mode
- [ ] Set up ESLint + Prettier
- [ ] Configure React Navigation (Root → Auth → Main stacks)
- [ ] Configure Zustand stores (auth, workout, catalog)
- [ ] Initialize SQLite (both DBs, run migrations)
- [ ] Set up EAS Build profiles
- [ ] Set up environment variable handling

**Acceptance:** App builds on iOS simulator and Android emulator. Navigation between placeholder screens works.

### Milestone 1.2 — Authentication (Week 2)

- [ ] Implement Google Sign-In (iOS + Android native)
- [ ] Store tokens in react-native-keychain
- [ ] Derive and store SQLCipher DB key
- [ ] Handle token refresh silently
- [ ] Handle sign-out (clear keychain + DB key)
- [ ] Implement auth state machine in Zustand

**Acceptance:** User can sign in with Google, be routed to onboarding or home, and sign out. Token persists across app restarts.

### Milestone 1.3 — Onboarding & Profile (Weeks 2–3)

- [ ] 5-step onboarding wizard
- [ ] Profile form with validation (React Hook Form)
- [ ] Imperial/metric unit toggle with live conversion
- [ ] Persist profile to SQLite `users` table
- [ ] Equipment multi-select screen (categorized list)
- [ ] Body measurements entry screen
- [ ] Profile edit screen (post-onboarding)

**Acceptance:** New user completes onboarding in under 3 minutes. All fields persist correctly. Returning user sees profile correctly loaded.

### Milestone 1.4 — Exercise Catalog (Weeks 3–4)

- [ ] Bundle catalog SQLite DB (500+ exercises, muscles, equipment)
- [ ] Catalog browse screen with search (FTS5)
- [ ] Filter by muscle group, equipment, category
- [ ] Exercise detail screen (instructions, video link, muscle diagram)
- [ ] Mark exercises as favorites
- [ ] User-created exercise screen
- [ ] Delta update check on app launch (fetch + apply JSON patch)

**Acceptance:** User can find any exercise in under 10 seconds via search or filter. Exercise detail shows all fields. App works offline (no network).

### Milestone 1.5 — Workout Session Core (Weeks 4–7)

This is the largest milestone — the active workout screen must be right.

- [ ] Workout setup flow (select plan day or build ad-hoc)
- [ ] Exercise queue view
- [ ] Per-exercise set logger (reps × weight, duration, distance modes)
- [ ] "Complete Set" button (large, thumb-friendly)
- [ ] Rest timer (native module, survives app background)
- [ ] Feeling rating per set
- [ ] Previous session reference ("Last time: 3×8 @ 80kg")
- [ ] Exercise swap (suggests same muscle group + user equipment)
- [ ] Add ad-hoc exercise mid-workout
- [ ] Skip exercise
- [ ] Pause / resume session
- [ ] Abandon session (confirm dialog)
- [ ] Session timer (elapsed time, runs while backgrounded)
- [ ] Keep screen awake during session
- [ ] Post-workout summary screen
- [ ] Personal record detection + highlight
- [ ] Session energy/difficulty rating

**Acceptance:** Complete a 45-minute workout session logging 5 exercises × 3 sets without any crashes. Rest timer works when app is backgrounded. Previous session data shown correctly. PRs detected correctly.

### Milestone 1.6 — Home Screen & Navigation Polish (Week 8)

- [ ] Home screen with today's plan card
- [ ] Weekly completion rings
- [ ] Recent PRs widget
- [ ] Hydration tracker (simple glass counter)
- [ ] Streak calculation
- [ ] Bottom tab bar with FAB
- [ ] Dark mode support (follows system preference)

**Acceptance:** Home screen reflects user's actual data. Streak count is correct. FAB launches workout in 2 taps.

### Milestone 1.7 — Curated Plans (Weeks 9–10)

- [ ] Bundle 5 curated plans in catalog DB (beginner full-body, intermediate PPL, weight loss, endurance, flexibility)
- [ ] Plans browse + detail screen
- [ ] Enroll in a plan
- [ ] Plan day scheduling (next workout computed from start date + day number)
- [ ] Concurrent plan management (enroll in 2+)
- [ ] Plan progress tracking
- [ ] Mark plan day as complete from workout summary

**Acceptance:** User can enroll in a plan, see it on the home screen, and mark sessions complete with progress updating correctly.

---

## Phase 2 — Intelligence & Integrations (Weeks 11–18)

**Goal:** AI physio assistant, Google Drive sync, health tracker integrations, plan builder.

### Milestone 2.1 — AI Physiotherapy Assistant (Weeks 11–13)

- [ ] Pain body map screen (SVG body diagram, tapable zones)
- [ ] Pain assessment form (type, severity, timing, duration)
- [ ] Claude API integration (structured prompt → JSON response)
- [ ] AI response parsing + validation
- [ ] Physio plan review screen
- [ ] Accept plan → store as enrolled physio plan
- [ ] Daily physio exercise check-in
- [ ] Pain level log (daily)
- [ ] Exercises-to-avoid propagated to workout session (warning shown)
- [ ] AI response caching (7-day TTL)
- [ ] Safety disclaimer always visible before AI response
- [ ] Rate limiting (3 AI calls/day client-side)

**Acceptance:** User reports lower back pain, receives a 7-day physio plan, accepts it, and it appears in their plans. Avoiding flagged exercises shows a warning during workout. Disclaimer is always shown.

### Milestone 2.2 — Google Drive Sync (Weeks 13–14)

- [ ] Drive API integration (OAuth `drive.file` scope)
- [ ] Encrypt/decrypt files (AES-256-GCM via expo-crypto)
- [ ] Upload: profile, sessions, journal entries
- [ ] Download: initial restore on new device
- [ ] Sync manifest management (checksums + timestamps)
- [ ] Conflict resolution (last-write-wins + local-wins ties)
- [ ] Sync queue (mark pending, process on reconnect)
- [ ] Storage screen (Drive usage, last sync time, manual sync trigger)
- [ ] Enable/disable sync with explanation sheet

**Acceptance:** Data backed up to Drive after each session. New device restore downloads all data. Conflict handled without data loss. Sync works over WiFi and LTE.

### Milestone 2.3 — Apple Health & Google Fit (Weeks 15–16)

- [ ] Apple Health: request permissions per data type
- [ ] Apple Health: write completed workouts (duration, calories, type)
- [ ] Apple Health: read steps, heart rate, sleep, body weight
- [ ] Google Fit: request permissions
- [ ] Google Fit: write workout sessions
- [ ] Google Fit: read steps, calories, heart rate
- [ ] Display imported health data on Progress screen
- [ ] Deduplication by timestamp + source
- [ ] Integration settings screen (toggle each data type)

**Acceptance:** After workout, "Sync to Apple Health" button saves session to Health app. Steps from Health visible in Progress. No duplicates on re-import.

### Milestone 2.4 — Fitbit Integration (Week 16)

- [ ] Fitbit OAuth flow (in-app browser)
- [ ] Fitbit token storage + refresh
- [ ] Read: sleep, heart rate, steps, weight, calories
- [ ] Data displayed alongside in-app data
- [ ] Fitbit integration settings (connect/disconnect)

**Acceptance:** User connects Fitbit, sees last 7 days of steps and sleep in Progress screen.

### Milestone 2.5 — AI Plan Generation (Weeks 17–18)

- [ ] "Generate a Plan" flow: collect goals, days, duration, equipment (pre-filled from profile)
- [ ] Structured prompt to Claude → JSON plan response
- [ ] Plan review screen (expandable week/day view)
- [ ] Accept → store as enrolled plan (identical structure to curated plans)
- [ ] Plan Builder screen — manual drag-and-drop plan creation

**Acceptance:** User generates a 4-week plan specifying their goals and equipment. Plan is created with correct exercise structure, progressive overload across weeks, and can be started immediately.

---

## Phase 3 — Polish & Journaling (Weeks 19–23)

**Goal:** Photo journal, full progress visualization, adaptive coaching tips.

### Milestone 3.1 — Photo Journal (Weeks 19–20)

- [ ] In-workout camera capture (session-tagged photos)
- [ ] Standalone journal entry (date, text, mood, photos)
- [ ] Photo compression before storage (80% JPEG, max 1920×1080)
- [ ] Thumbnail generation for gallery views
- [ ] Calendar view for journal browsing
- [ ] Progress photo comparison (side-by-side slider, pick 2 dates)
- [ ] Photo tagging (front/side/back + custom tags)
- [ ] Drive sync for photos
- [ ] Journal full-text search

**Acceptance:** User takes 3 photos during a workout, all appear in the journal entry. Progress photo comparison shows two selected photos side by side with a slider. Photos sync to Drive.

### Milestone 3.2 — Progress Charts & Analytics (Weeks 20–21)

- [ ] Body weight time-series chart (7/30/90/all-time selector)
- [ ] Body measurement history chart (per measurement)
- [ ] Activity heatmap calendar (GitHub style)
- [ ] Strength benchmark tracking (estimated 1RM per lift)
- [ ] Volume-by-muscle radar chart (weekly)
- [ ] PR history table (exercise, value, date)
- [ ] Workout frequency stats (avg per week, total sessions)
- [ ] Estimated calories burned over time

**Acceptance:** All charts render correctly with 6 months of simulated data. Charts are readable in dark mode. Tap on data point shows tooltip with exact values.

### Milestone 3.3 — Adaptive Coaching (Weeks 22–23)

- [ ] "Feeling" rating aggregation per exercise (rolling 3-session window)
- [ ] Auto-suggest weight increase (3 consecutive "Easy" sessions)
- [ ] Auto-suggest deload (2 consecutive "Failed" sessions)
- [ ] Recovery Score calculation (training load + sleep + subjective rating)
- [ ] Rest day recommendation on home screen when recovery score < 40
- [ ] Voice coaching during workout (TTS for exercise name, reps, rest timer)
- [ ] Habit tracker (custom daily habits with streak tracking)

**Acceptance:** After logging 3 "Easy" sessions on bench press, the next session pre-fills a higher weight suggestion. Recovery score decreases after high-intensity days. Voice coaching reads exercise name when set is completed.

---

## Phase 4 — Scale (Post-Launch, Optional)

These features require either a backend server or additional native development.

### 4.1 Apple Watch Companion App
- Workout controls on wrist
- Real-time heart rate display
- Rest timer on Apple Watch
- Session start/stop from watch

### 4.2 Wearable: Wear OS (Android)
- Mirror Apple Watch features for Wear OS

### 4.3 Community Features (Requires Backend)
- Opt-in workout sharing
- Weekly step/calorie challenges with friends
- Share plan templates via deep link
- Leaderboards (anonymous option)
- Backend: thin Supabase or Railway deployment, only stores community-specific data

### 4.4 Nutrition Logging
- Barcode scanner (Open Food Facts API)
- Meal quality log
- Calorie target tracking
- Macro tracking (protein/carbs/fat)
- Apple Health calorie sync

### 4.5 Garmin Integration
- Garmin Connect IQ API
- Activity import

### 4.6 Stripe Monetization
- Free tier: unlimited workouts, 1 active plan, no AI
- Pro tier ($9.99/month): unlimited plans, AI assistant, Drive sync, health integrations
- Implement via `react-native-purchases` (RevenueCat)

---

## Testing Strategy

### Unit Tests (per milestone)
- Zustand stores: state transitions, selectors
- Repository functions: SQL queries with in-memory SQLite
- Crypto: encrypt/decrypt round-trip
- PR detection logic
- Conflict resolution logic

### Integration Tests
- Auth flow (mocked Google Sign-In)
- Full workout session lifecycle
- Drive sync (mock Drive API)
- AI response parsing (fixture responses)

### E2E Tests (Maestro, Phase 1 completion)
- Complete onboarding
- Log a full workout
- View progress screen
- Navigate all tabs

### Manual QA Checklist (each milestone)
- [ ] Test on iOS (real device preferred) and Android (emulator minimum)
- [ ] Test with no network connection
- [ ] Test with slow network (Charles Proxy / throttle)
- [ ] Test app backgrounding during active workout
- [ ] Test with accessibility: increased font size, VoiceOver/TalkBack
- [ ] Test dark mode

---

## Non-Goals (Explicitly Out of Scope)

- Video streaming of exercise demonstrations (link to YouTube/Vimeo instead)
- Live personal trainer sessions / video calls
- Meal planning with recipes
- Sleep tracking within the app (use HealthKit/Fitbit data)
- Social feed / Instagram-style content
- Supplement recommendations
- Integration with Peloton, NordicTrack, or other smart equipment (API not public)
