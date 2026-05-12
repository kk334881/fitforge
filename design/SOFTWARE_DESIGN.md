# FitForge — Software Design Document

**Version:** 1.0  
**Date:** 2026-05-11  
**Platform:** React Native (iOS + Android)

---

## Table of Contents

1. [Vision & Goals](#1-vision--goals)
2. [Data Storage Decision](#2-data-storage-decision)
3. [System Architecture](#3-system-architecture)
4. [Feature Specifications](#4-feature-specifications)
5. [AI Integration Design](#5-ai-integration-design)
6. [Third-Party Integrations](#6-third-party-integrations)
7. [Authentication & User Profile](#7-authentication--user-profile)
8. [Security & Privacy](#8-security--privacy)
9. [Offline & Sync Strategy](#9-offline--sync-strategy)
10. [Performance Considerations](#10-performance-considerations)

---

## 1. Vision & Goals

### 1.1 Mission Statement

FitForge is a privacy-first, AI-assisted fitness companion that meets users where they are — whether recovering from an injury, training for a race, or just getting off the couch. It replaces a personal trainer, physiotherapist, and fitness journal in a single intuitive app.

### 1.2 Core Design Principles

- **Privacy by default** — health data stays on-device or in the user's own Google Drive. No vendor lock-in on personal data.
- **Works offline first** — workouts must be fully loggable without a network connection.
- **Adaptive** — the app adapts to the user's available equipment, current pain/injuries, fitness level, and schedule.
- **Minimal friction** — starting a workout must be achievable in ≤ 2 taps from the home screen.
- **Journal-grade logging** — every session is timestamped, photo-supported, and queryable.

### 1.3 Target Users

| Segment | Profile |
|---------|---------|
| Beginners | No equipment, no background. Need guidance, motivation, simple plans. |
| Home gym users | Dumbbells, bands, bench. Need equipment-aware plans. |
| Gym members | Full equipment access. Need structured progressive overload plans. |
| Rehab / pain management | Specific injury or chronic pain. Need AI-guided physio routines. |
| Athletes | Running, cycling, sport-specific. Need performance tracking + HR zone data. |

---

## 2. Data Storage Decision

### 2.1 The Question

Should user health data be stored:

- **(A)** On a backend server (Firebase, Supabase, custom API)
- **(B)** On the device, with optional Google Drive sync
- **(C)** Hybrid: device-first + selective cloud for AI features

### 2.2 Analysis

| Dimension | Backend Server | Google Drive Sync | Local-First + GDrive |
|-----------|---------------|-------------------|----------------------|
| Privacy | Low — data on vendor servers | High — user controls their Drive | High |
| HIPAA/GDPR complexity | High — you hold the data | Low — user holds the data | Low |
| Infrastructure cost | Significant (hosting, ops) | Zero (Google pays) | Zero initially |
| AI integration | Easy (server-side) | Hard (client must send to AI) | Medium (send query only, not history) |
| Offline support | Requires sync logic | Device has source of truth | Native |
| Community features | Fully possible | Not possible | Possible in Phase 3 |
| Data portability | Export only | Native (files in Drive) | Native |
| Cross-device sync | Automatic | Via GDrive | Via GDrive |
| Cold start complexity | High (auth, DB, API) | Low | Low |

### 2.3 Recommendation: Option C — Local-First with Google Drive Sync

**Architecture:** All personally identifiable and health data lives in an encrypted SQLite database on the device. Google Drive acts as an encrypted backup/sync layer. For AI-assisted physiotherapy, only the specific problem description (text, not history) is sent to the AI API — no personal data is persisted server-side.

**Why this is the right call:**

1. **The app's most sensitive features (pain logs, body measurements, progress photos) are the exact data that users are most uncomfortable having on a third-party server.** Google Drive sync makes this a selling point: "Your health data never touches our servers."

2. **Zero backend infrastructure in Phase 1 and 2** means faster time to market and no ops overhead.

3. **The exercise catalog** is entirely public data (exercise names, descriptions, videos). It lives in a bundled SQLite database + a CDN-hosted update feed. No PII at all.

4. **AI physiotherapy suggestions** are stateless: the user describes their pain, the app sends that text to the Claude API, gets a plan back. The plan is stored locally. The AI API call contains no prior workout history.

5. **When the app grows** to need community/social features (Phase 3), a thin backend can be introduced for *only* the community layer. Users explicitly opt in and know exactly what's shared.

### 2.4 Google Drive Data Layout

```
Google Drive (user's account)
└── FitForge/
    ├── profile.enc.json          # Encrypted user profile
    ├── workouts/
    │   ├── 2026-05/
    │   │   ├── session_<id>.enc.json
    │   │   └── ...
    │   └── ...
    ├── journal/
    │   ├── photos/
    │   │   └── <date>_<id>.jpg   # Compressed, optionally encrypted
    │   └── entries.enc.json
    ├── plans/
    │   └── active_plans.enc.json
    ├── measurements/
    │   └── history.enc.json
    └── sync_manifest.json        # Checksums + timestamps for conflict detection
```

All `.enc.json` files are AES-256-GCM encrypted with a key derived from the user's Google account ID (via PBKDF2). The key never leaves the device.

---

## 3. System Architecture

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        React Native App                              │
│                                                                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐  │
│  │  UI Layer   │  │ State Layer │  │ Service Layer│  │  DB Layer │  │
│  │ (Screens /  │  │  (Zustand   │  │  (Business  │  │ (SQLite + │  │
│  │ Components) │  │   Stores)   │  │   Logic)    │  │  Crypto)  │  │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └─────┬─────┘  │
│         └────────────────┴─────────────────┴───────────────┘         │
│                                    │                                  │
└────────────────────────────────────┼──────────────────────────────────┘
                                     │
              ┌──────────────────────┼──────────────────────┐
              │                      │                      │
     ┌────────▼────────┐   ┌─────────▼────────┐  ┌────────▼────────┐
     │   Google Auth   │   │  Google Drive    │  │   AI API        │
     │   (OAuth 2.0)   │   │  (Backup/Sync)   │  │  (Claude API)   │
     └─────────────────┘   └──────────────────┘  └─────────────────┘
              │
    ┌─────────┼─────────┐
    │                   │
┌───▼────┐        ┌─────▼──────┐
│ Apple  │        │ Google Fit  │
│ Health │        │  / Fitbit   │
└────────┘        └────────────┘
```

### 3.2 Module Structure

```
src/
├── app/                    # Navigation, providers, global layout
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── MainTabNavigator.tsx
│   │   └── stacks/
│   ├── providers/
│   │   ├── AuthProvider.tsx
│   │   ├── ThemeProvider.tsx
│   │   └── SyncProvider.tsx
│   └── App.tsx
│
├── screens/                # One file per screen
│   ├── auth/
│   │   ├── WelcomeScreen.tsx
│   │   ├── GoogleSignInScreen.tsx
│   │   └── OnboardingScreen.tsx
│   ├── home/
│   │   └── HomeScreen.tsx
│   ├── workout/
│   │   ├── WorkoutDashboardScreen.tsx
│   │   ├── ActiveWorkoutScreen.tsx
│   │   ├── ExerciseDetailScreen.tsx
│   │   └── WorkoutSummaryScreen.tsx
│   ├── plans/
│   │   ├── PlansScreen.tsx
│   │   ├── PlanDetailScreen.tsx
│   │   └── PlanBuilderScreen.tsx
│   ├── journal/
│   │   ├── JournalScreen.tsx
│   │   └── JournalEntryScreen.tsx
│   ├── progress/
│   │   ├── ProgressScreen.tsx
│   │   └── MeasurementsScreen.tsx
│   ├── pain/
│   │   ├── PainAssistantScreen.tsx
│   │   └── PhysioplanScreen.tsx
│   ├── catalog/
│   │   └── ExerciseCatalogScreen.tsx
│   └── profile/
│       ├── ProfileScreen.tsx
│       ├── EquipmentScreen.tsx
│       └── SettingsScreen.tsx
│
├── components/             # Reusable UI components
│   ├── ui/                 # Atoms: Button, Input, Card, Badge, etc.
│   ├── workout/            # WorkoutTimer, ExerciseCard, SetLogger
│   ├── charts/             # ProgressChart, HeatmapCalendar, BodyChart
│   └── camera/             # PhotoCapture, PhotoGallery
│
├── stores/                 # Zustand state stores
│   ├── authStore.ts
│   ├── workoutStore.ts
│   ├── planStore.ts
│   ├── journalStore.ts
│   ├── progressStore.ts
│   └── syncStore.ts
│
├── services/               # Business logic, external integrations
│   ├── auth/
│   │   └── googleAuth.ts
│   ├── db/
│   │   ├── database.ts     # SQLite init and migrations
│   │   ├── workoutRepo.ts
│   │   ├── planRepo.ts
│   │   └── ...
│   ├── sync/
│   │   ├── driveSync.ts
│   │   └── conflictResolver.ts
│   ├── ai/
│   │   └── physioAssistant.ts
│   ├── health/
│   │   ├── appleHealth.ts
│   │   └── googleFit.ts
│   ├── catalog/
│   │   └── exerciseCatalog.ts
│   └── crypto/
│       └── encryption.ts
│
├── hooks/                  # Custom React hooks
│   ├── useWorkoutTimer.ts
│   ├── useCamera.ts
│   ├── useHealthSync.ts
│   └── useDriveSync.ts
│
├── constants/
│   ├── theme.ts
│   ├── exerciseCategories.ts
│   └── config.ts
│
└── types/
    ├── workout.types.ts
    ├── user.types.ts
    ├── plan.types.ts
    └── journal.types.ts
```

---

## 4. Feature Specifications

### 4.1 Authentication & Onboarding

**Google Sign-In Flow:**
1. Welcome screen with "Continue with Google" button
2. Native Google OAuth sheet (iOS: ASWebAuthenticationSession, Android: Chrome Custom Tabs)
3. On first sign-in → Onboarding wizard
4. On returning sign-in → Home screen (data loaded from local DB)

**Onboarding Wizard (5 steps):**
1. Profile basics — name (pre-filled from Google), age, gender
2. Body metrics — height, weight (imperial/metric toggle), body measurements (optional)
3. Fitness goals — select 1-3 from: Weight Loss, Muscle Gain, Endurance, Flexibility, Rehabilitation, Athletic Performance, General Health
4. Equipment inventory — multi-select from catalog (see §4.10)
5. Experience level — Beginner / Intermediate / Advanced + any current injuries/pain areas (body diagram picker)

### 4.2 Home Screen

A personalized daily dashboard:

- **Today's Plan** — active plan's scheduled workout for today with quick-start button
- **Streak & Rings** — workout streak, weekly completion rings (inspired by Apple Activity)
- **Quick Start** — ad-hoc workout button
- **Pain Check-in** — persistent prompt if user has a logged pain condition
- **Recovery Status** — rest day recommendation based on consecutive training days + intensity
- **Recent PRs** — last 3 personal records broken
- **Hydration Tracker** — simple water intake log (glasses/day) *(suggested feature)*
- **Motivational Quote** — rotated daily from a curated list

### 4.3 Exercise Catalog

A searchable, filterable library of exercises:

**Catalog Structure:**
- Exercises grouped by: muscle group, equipment required, movement type (push/pull/hinge/squat/carry/rotation), difficulty
- Each exercise entry contains:
  - Name, aliases
  - Primary & secondary muscle groups (with muscle diagram highlight)
  - Required equipment tags
  - Difficulty (1–5)
  - Instructions (step-by-step text)
  - Common mistakes
  - Modifications (easier/harder variants)
  - Video URL (hosted CDN, streamed not bundled)
  - Rep/set/time/distance logging type
  - Estimated calorie burn formula

**Catalog Source Strategy:**
- **Bundled SQLite DB** ships with the app (≈ 500–800 core exercises, no network needed)
- **Delta updates** fetched from a hosted JSON feed on app open (weekly cadence)
  - Feed URL stored in `config.ts`, points to a CDN (e.g., Cloudflare R2 or GitHub raw)
  - Only new/updated exercises are downloaded; exercises are identified by UUID
- **User-created exercises** stored locally and flagged as custom

### 4.4 Fitness Plans

**Plan Types:**

| Type | Description |
|------|-------------|
| Curated Plans | Pre-built by FitForge team (stored in catalog DB). E.g., "12-Week Powerlifting", "30-Day Beginner Bodyweight" |
| AI-Generated Plans | Generated by Claude based on user profile, goals, equipment (Phase 2) |
| User-Built Plans | Created via Plan Builder screen |
| Physiotherapy Plans | AI-generated from pain assessment, tracked separately (§4.8) |

**Plan Data Model:** See [DATA_MODEL.md](./DATA_MODEL.md#plans)

**Concurrent Plans:** Users can enroll in multiple plans simultaneously. The home screen merges daily workouts from all active plans with conflict resolution (user chooses which to do if same day).

**Plan Progress:** Each plan has a progress bar, completion percentage, and checkpoint dates where the user is prompted to record measurements/photos.

### 4.5 Active Workout Session

This is the highest-stakes UX surface — it must be glanceable during physical activity.

**Workout Start Flow:**
1. Tap "Start Workout" (from plan or ad-hoc)
2. Equipment confirmation — "Today you're using: [list]" with quick-edit
3. Warm-up prompt (optional 5-min guided warm-up)
4. Exercise queue displayed

**Per-Exercise Interface:**
- Large exercise name + muscle group indicator
- Previous session's performance shown as reference ("Last time: 3×8 @ 60kg")
- Set logger:
  - Strength: reps × weight (auto-increments with + / – buttons)
  - Cardio: duration / distance / pace
  - Timed: countdown timer
  - Bodyweight: reps only
- Rest timer — auto-starts after set completion, configurable duration, vibration alert
- "Feeling" indicator per set (Easy / On-Target / Hard / Failed) — used to auto-suggest weight adjustments
- Swap exercise button — suggests alternatives with same muscle group + available equipment
- Add note per set (voice-to-text supported)

**Session Controls:**
- Pause/Resume with timer
- Skip exercise
- Add ad-hoc exercise
- Finish early (remaining exercises marked as skipped)
- Camera button — take a photo tagged to this session

**Post-Workout Summary:**
- Total time, sets completed, volume (kg×reps), estimated calories
- PRs achieved (highlighted)
- Journal note entry
- Photo gallery for this session
- Prompt: "Rate this session" (1–5 energy/difficulty stars)
- Option to sync to Apple Health / Google Fit

### 4.6 Progress Tracking

**Metrics Tracked:**
- Body weight (time series graph)
- Body measurements: chest, waist, hips, biceps, thighs, calves
- Progress photos (comparison view: side by side any two dates)
- Strength benchmarks: 1RM estimates per key lift (bench, squat, deadlift, OHP)
- Cardio performance: pace, distance, VO2max estimate
- Workout frequency heatmap (GitHub-style calendar)
- Volume trends by muscle group (radar chart)
- Personal records table with dates

**Checkpoint Reminders:**
- Plans define checkpoint intervals (e.g., every 4 weeks)
- App sends a local notification at each checkpoint
- Checkpoint screen: record weight, measurements, optional photo, subjective notes

**Body Measurement Input:**
- Segmented body diagram — tap a body part to log its measurement
- Historical graph for each measurement

### 4.7 Photo Journal

- Every workout session has an associated photo gallery
- Users can also add free-form journal entries (text + photos) on any date
- Photos are stored locally (in app's documents directory) and optionally synced to Google Drive `journal/photos/`
- Photos are timestamped and tagged with: session ID (if during workout), body part (if progress photo), or free-form tags
- Journal entry supports markdown-lite formatting
- Calendar view to browse entries by date
- Privacy: photos never leave the device unless Google Drive sync is enabled

### 4.8 AI Pain & Physio Assistant

**User Flow:**
1. User taps "I have pain / need physio help"
2. Body diagram — tap affected area(s)
3. Describe pain: type (sharp/dull/aching/tightness), when it occurs (during exercise/at rest/both), duration, severity (1–10)
4. App assembles a structured prompt → sends to Claude API
5. Claude responds with:
   - Assessment of likely cause (cautionary disclaimer included)
   - 5–7 day physio exercise plan with daily routines
   - Exercises to **avoid** until healed
   - When to see a doctor (red-flag criteria)
6. User reviews plan → Accepts or modifies
7. Accepted plan is stored locally as a Physio Plan, tracked alongside regular plans
8. User checks off exercises daily; pain level logged at each session
9. After the plan completes, user rates improvement → stored for future AI context

**Privacy Note:** The pain description and body area are sent to the AI API. No workout history, name, or personal identifiers are included in the API call.

**Safety Disclaimer:** Always displayed before the AI response: *"This is not medical advice. Consult a healthcare professional for persistent or severe pain."*

**Suggested additions (market-informed):**
- Guided stretching routines (static, dynamic, PNF) — always available regardless of pain
- Mobility assessment quiz to identify tight areas
- Post-workout recovery routine auto-generated based on muscles trained

### 4.9 Fitness Tracker Integrations

**Apple Health (iOS):**
- Read: steps, heart rate, active calories, workouts, sleep, VO2max, HRV
- Write: workout sessions (duration, calories, type), body weight
- Integration via `react-native-health`
- User must explicitly grant permissions per data type

**Google Fit (Android):**
- Read: steps, heart rate, calories, activity sessions
- Write: workout sessions
- Integration via `react-native-google-fit`

**Fitbit:**
- OAuth 2.0 connection via Fitbit Web API
- Read: sleep, heart rate, steps, weight, calories
- Data polled on app open (Fitbit API has no webhook for mobile)
- Fitbit data displayed in Progress section alongside in-app data

**Garmin Connect (Phase 2):**
- Garmin Connect IQ API — activity import

**Cross-tracker strategy:** All imported health data is stored in the local DB under a `health_integrations` table with a `source` field. Duplicate detection based on timestamp + activity type.

### 4.10 Equipment Inventory

**Equipment Categories:**

| Category | Items |
|----------|-------|
| Free Weights | Dumbbells, Barbells, Kettlebells, Weight Plates, EZ Curl Bar |
| Machines | Cable Machine, Smith Machine, Leg Press, Chest Press, Lat Pulldown |
| Bodyweight | Pull-up Bar, Dip Bars, Parallettes |
| Cardio | Treadmill, Stationary Bike, Rowing Machine, Jump Rope, Elliptical |
| Accessories | Resistance Bands, TRX/Suspension Trainer, Ab Wheel, Foam Roller, Yoga Mat |
| Other | Bench, Incline Bench, Power Rack, Plyo Box |

**Equipment-Aware Planning:**
- Any plan generation or exercise suggestion filters against the user's equipment inventory
- "I only have X today" — temporary override for a single session
- Equipment weight ranges (e.g., "Dumbbells: 5kg–30kg") inform weight suggestion logic

### 4.11 Suggested Additional Features (Market-Informed)

These are not in the initial request but are present in top fitness apps (MyFitnessPal, Whoop, Strava, Fitbod, Freeletics) and represent meaningful differentiation:

**A. Adaptive Progressive Overload Engine**
Track the "feeling" rating per set over time. When 3+ consecutive sessions of an exercise are rated "Easy", automatically suggest increasing weight/reps next session. When sets are rated "Failed", suggest deload. This is what Fitbod does — it's highly valued.

**B. Workout Templates & Sharing**
Save any workout as a reusable template. In Phase 3, share templates via a link (no backend needed — share as a JSON deep-link).

**C. Rest & Recovery Scoring**
Based on: consecutive training days, session intensity, sleep data (from Apple Health/Fitbit), subjective energy rating → produce a daily Recovery Score. Recommend rest or active recovery when score is low.

**D. Nutrition Logging (Light)**
Not a full calorie counter — just a meal quality log (ate well/okay/poorly) with optional calorie target tracking. Integrates with Apple Health for calorie data. Full nutrition is a rabbit hole; this keeps it manageable.

**E. Habit Tracker**
Daily habits alongside fitness: sleep 8hrs, no alcohol, stretch 10min, meditate. Simple checkbox grid. Habits linked to goals.

**F. Wearable Companion (Phase 3)**
Apple Watch app for:
- Workout controls (start/stop/next exercise)
- Rest timer on wrist
- Live heart rate during session
- Glanceable daily ring progress

**G. Voice Coaching**
During active workout: text-to-speech reads exercise name, reps, rest timer countdown. Hands-free operation. Uses device TTS (no external service).

**H. Personal Record Notifications**
Local push notification when a new PR is broken. Celebratory animation in-app.

**I. Barcode Scanner for Equipment / Supplements**
Scan supplement barcode → auto-fill nutrition log. Low priority but differentiating.

**J. Social Challenges (Phase 3)**
Opt-in weekly step or calorie challenges with friends. Requires the thin backend layer.

**K. Dark Mode + Customizable Themes**
Follows system preference by default. Amoled dark mode option for battery-conscious users.

**L. Workout Music Integration**
Spotify / Apple Music controls surfaced within the active workout screen (media controls, not audio routing).

---

## 5. AI Integration Design

### 5.1 Use Cases

| Use Case | Model | Privacy Level | Data Sent |
|----------|-------|---------------|-----------|
| Physio exercise plan | Claude (claude-sonnet-4-6) | Medium | Pain description, body area, user's general fitness level |
| Workout plan generation | Claude | Medium | Fitness goals, equipment list, experience level, available days/week |
| Exercise substitution | Claude | Low | Exercise name, available equipment, muscle group target |
| Adaptive coaching tip | Claude | Low | Recent workout summary (aggregated, no names) |

### 5.2 Physio Prompt Template

```
You are a physiotherapy exercise specialist. A user has reported the following:

Pain location: {body_area}
Pain type: {pain_type}
Occurs: {timing}
Severity: {severity}/10
Duration: {duration}
User fitness level: {level}
Age: {age}
Currently active exercises to avoid (user-flagged): {avoid_list}

Please provide:
1. A brief, plain-language explanation of what might cause this (2-3 sentences, cautious language)
2. A 7-day progressive physiotherapy exercise plan with:
   - Exercise name
   - Sets and reps or duration
   - Instructions (3-4 steps)
   - Why this helps
3. A list of exercises/movements to avoid until recovered
4. Red flag symptoms that warrant seeing a doctor immediately

Format as JSON matching this schema: {schema}

Important: Begin with a disclaimer that this is not medical advice.
```

### 5.3 Plan Generation Prompt Template

```
You are a certified personal trainer. Generate a fitness plan for a user with these details:

Goals: {goals}
Experience level: {level}
Available equipment: {equipment}
Days per week available: {days}
Session length: {duration} minutes
Any injuries or limitations: {limitations}

Generate a {weeks}-week plan with:
- Weekly schedule (which days, which muscle groups)
- Each session's exercises with sets, reps/duration, rest periods
- Progressive overload built in (increase difficulty every 2 weeks)
- Warm-up and cool-down for each session

Format as JSON matching this schema: {schema}
```

### 5.4 API Integration

- Uses Anthropic Claude API directly from the client (no proxy server in Phase 1/2)
- API key stored in `.env` and bundled at build time (acceptable for v1; Phase 3 moves to a proxy)
- Rate limiting: max 3 AI requests per day per user (enforced client-side in Phase 1)
- Response cached locally: if same pain description is submitted again within 7 days, return cached response

---

## 6. Third-Party Integrations

### 6.1 Google Sign-In

- Package: `@react-native-google-signin/google-signin`
- Scopes requested: `email`, `profile`, `openid`
- Additional scopes (when Drive sync enabled): `https://www.googleapis.com/auth/drive.file`
- Token storage: `react-native-keychain` (secure enclave on iOS, Keystore on Android)
- Token refresh handled automatically by the library

### 6.2 Google Drive API

- Package: Native REST calls using the stored OAuth token
- Only accesses files created by the app (`drive.file` scope — cannot see other Drive contents)
- Sync triggered on: app foreground, post-workout, and explicit "Sync Now" button
- Conflict resolution: last-write-wins with timestamp comparison; if same timestamp, local wins

### 6.3 Apple HealthKit

- Package: `react-native-health`
- Permission request at first relevant action, not on app open
- Data pulled on workout summary screen and Progress screen
- Background delivery not used (battery concern)

### 6.4 Google Fit

- Package: `react-native-google-fit`
- Android only
- OAuth scope: `FITNESS_ACTIVITY_READ`, `FITNESS_BODY_READ`, `FITNESS_HEART_RATE_READ`

### 6.5 Fitbit

- Direct OAuth 2.0 via in-app browser (no native SDK)
- Redirect URI: `fitforge://fitbit-callback`
- Access token stored in keychain
- Data sync: daily, on app open

---

## 7. Authentication & User Profile

### 7.1 Auth State Machine

```
  [Not Installed]
        │
        ▼
  [Installed, No Account]  ──→  [Google Sign-In] ──→  [Onboarding] ──→  [Authenticated]
                                                                                │
  [Installed, Account Exists] ──────────────────────────────────────────────────┘
        │
        ▼
  [Token Refresh (silent)] ──→ Failure → [Re-authenticate]
```

### 7.2 User Profile Fields

```typescript
interface UserProfile {
  // From Google
  googleId: string;
  email: string;
  name: string;
  avatarUrl: string;

  // Onboarding
  dateOfBirth: string;        // ISO date
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  heightCm: number;
  weightKg: number;
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  fitnessGoals: FitnessGoal[];  // max 3
  equipmentIds: string[];
  injuryNotes: string;

  // Body measurements (optional, logged over time)
  measurements?: BodyMeasurements;

  // Preferences
  units: 'metric' | 'imperial';
  restTimerDefault: number;     // seconds
  notifications: NotificationPrefs;

  // Sync
  driveEnabled: boolean;
  lastSyncedAt: string | null;
}

type FitnessGoal =
  | 'weight_loss'
  | 'muscle_gain'
  | 'endurance'
  | 'flexibility'
  | 'rehabilitation'
  | 'athletic_performance'
  | 'general_health';
```

---

## 8. Security & Privacy

### 8.1 Data Classification

| Data | Classification | Storage | Encryption |
|------|---------------|---------|------------|
| Google access token | Credential | Keychain/Keystore | OS-level |
| User profile | PII | SQLite | AES-256 (SQLCipher) |
| Workout logs | Health data | SQLite | AES-256 (SQLCipher) |
| Progress photos | Sensitive | App documents dir | File-level (iOS Data Protection) |
| Exercise catalog | Public | SQLite | None (no PII) |
| AI responses | Functional | SQLite (cached) | AES-256 |

### 8.2 SQLCipher Encryption

- `react-native-sqlcipher-2` or `expo-sqlite` with encryption plugin
- Database key derived from: `PBKDF2(googleId + deviceId, salt, 310000 iterations, SHA-256)`
- Key never stored — re-derived on each app launch after authentication
- If user logs out, key is dropped from memory; database is inaccessible without re-authentication

### 8.3 Google Drive Encryption

- File content encrypted with AES-256-GCM before upload
- Encryption key same derivation as SQLCipher key
- File names in Drive are UUIDs (no personally identifying filenames)

### 8.4 Network Security

- Certificate pinning for Anthropic API calls (Phase 2)
- All outbound calls over HTTPS/TLS 1.3
- No analytics SDK in v1 (no data to third-party analytics)

### 8.5 Privacy Policy Requirements

Before enabling AI or Drive features, user must acknowledge:
- AI physio: what data is sent, that it's not medical advice
- Drive sync: that data is stored in their own account, accessible to Google per their terms

---

## 9. Offline & Sync Strategy

### 9.1 Offline-First Guarantees

All of the following work with zero network connectivity:
- Starting and completing a workout
- Browsing the exercise catalog
- Viewing progress graphs
- Adding journal entries
- Viewing active plans

### 9.2 Sync Queue

When offline, changes are written to the local DB with a `sync_pending = true` flag. On network restore:
1. `SyncProvider` detects connectivity
2. Reads all rows where `sync_pending = true`
3. Uploads to Google Drive in batches
4. Clears flag on success

### 9.3 Multi-Device Conflict Resolution

If the user has two devices (e.g., phone + tablet):
- Each device downloads the Drive manifest on launch
- Manifest contains per-file checksums and `updated_at` timestamps
- If local `updated_at` > Drive `updated_at`: upload local, overwrite Drive
- If Drive `updated_at` > local `updated_at`: download Drive, overwrite local
- If same timestamp but different checksum: merge strategy per data type (workout sessions are append-only, profile is last-write-wins)

---

## 10. Performance Considerations

### 10.1 SQLite Query Performance

- Index on `(user_id, date)` for all time-series tables
- Index on `exercise_id` in `workout_sets`
- Catalog search: full-text search index on exercise name + aliases
- Paginate journal queries (20 entries per page)

### 10.2 Photo Storage

- Photos captured at 80% JPEG quality, max 1920×1080 resolution before storage
- Thumbnails generated at 300×300 for gallery views
- Photos excluded from main JS bundle load; lazy-loaded per screen

### 10.3 App Start Time

- Heavy operations (DB open, sync check) moved off the main thread using `react-native-threads` or worker via JSI
- Target: app interactive within 2 seconds on a 3-year-old device

### 10.4 Active Workout Screen

- Rest timer runs as a native module (not JS setInterval) to survive app backgrounding
- No network calls during active workout except optional Spotify controls
- Screen kept awake during active session (`expo-keep-awake`)
