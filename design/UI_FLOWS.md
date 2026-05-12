# FitForge — UI Navigation & Screen Flows

## 1. Navigation Structure

```
RootNavigator
├── AuthStack (unauthenticated)
│   ├── WelcomeScreen
│   ├── GoogleSignInScreen
│   └── OnboardingStack
│       ├── OnboardingProfile
│       ├── OnboardingMetrics
│       ├── OnboardingGoals
│       ├── OnboardingEquipment
│       └── OnboardingInjuries
│
└── MainStack (authenticated)
    ├── MainTabNavigator (bottom tabs)
    │   ├── Tab: Home
    │   │   └── HomeScreen
    │   ├── Tab: Workout
    │   │   ├── WorkoutDashboardScreen
    │   │   └── ExerciseCatalogScreen
    │   ├── Tab: Plans
    │   │   ├── PlansScreen
    │   │   └── PlanDetailScreen
    │   ├── Tab: Progress
    │   │   ├── ProgressScreen
    │   │   └── MeasurementsScreen
    │   └── Tab: Journal
    │       ├── JournalScreen
    │       └── JournalEntryScreen
    │
    ├── ActiveWorkoutStack (modal, full-screen overlay)
    │   ├── WorkoutSetupScreen
    │   ├── ActiveWorkoutScreen          ← primary workout logging
    │   ├── ExerciseDetailModalScreen
    │   └── WorkoutSummaryScreen
    │
    ├── PainAssistantStack (modal)
    │   ├── PainAssessmentScreen
    │   ├── PainBodyMapScreen
    │   └── PhysioPlanReviewScreen
    │
    ├── PlanBuilderStack (modal)
    │   ├── PlanBuilderScreen
    │   └── PlanDayEditorScreen
    │
    └── ProfileStack (slide-over from Settings)
        ├── ProfileScreen
        ├── EquipmentScreen
        ├── SettingsScreen
        ├── IntegrationsScreen
        └── StorageAndSyncScreen
```

---

## 2. Bottom Tab Bar

| Tab | Icon | Badge |
|-----|------|-------|
| Home | house.fill | Streak number if ≥ 3 days |
| Workout | dumbbell.fill | None |
| Plans | list.bullet.clipboard.fill | Active plan count |
| Progress | chart.line.uptrend.xyaxis | None |
| Journal | book.closed.fill | Unsaved entry indicator |

A **floating action button** (FAB) sits above the tab bar — "Start Workout" (lightning bolt). Tapping opens the WorkoutSetupScreen as a bottom sheet.

---

## 3. Screen Designs (Text Wireframes)

### 3.1 HomeScreen

```
┌─────────────────────────────────────────┐
│  👋 Good morning, Kishore           ⚙️  │
│  Mon, 11 May 2026                        │
├─────────────────────────────────────────┤
│  ┌─── RECOVERY SCORE ──────────────┐    │
│  │  🟢 82/100 · Ready to train     │    │
│  └──────────────────────────────────┘   │
├─────────────────────────────────────────┤
│  TODAY'S PLAN                           │
│  ┌──────────────────────────────────┐   │
│  │ 💪 Push Day A — Week 3 / Day 1  │   │
│  │ 5 exercises · ~45 min           │   │
│  │                     [Start →]   │   │
│  └──────────────────────────────────┘   │
├─────────────────────────────────────────┤
│  WEEKLY RINGS                           │
│  ○ Mon  ● Tue  ● Wed  ○ Thu  ○ Fri    │
│  3/5 days complete                      │
├─────────────────────────────────────────┤
│  RECENT PRs 🏆                          │
│  Bench Press · 100kg (1RM)  · Sat      │
│  Deadlift · 140kg           · Tue      │
├─────────────────────────────────────────┤
│  HYDRATION  💧 4 / 8 glasses            │
│  [+] Add glass                          │
├─────────────────────────────────────────┤
│  ┌──── PAIN CHECK-IN ─────────────┐    │
│  │  ⚠️ Lower back · Day 3        │    │
│  │  Pain today? [Better] [Same]  │    │
│  └──────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

### 3.2 ActiveWorkoutScreen

```
┌─────────────────────────────────────────┐
│  ← Push Day A          ▶ 00:23:14  [■] │
├─────────────────────────────────────────┤
│  Exercise 2 of 5                        │
│                                         │
│  BENCH PRESS                           │
│  Chest · Triceps · Shoulders           │
│                                         │
│  Last session: 3×8 @ 80kg             │
│  ─────────────────────────────────────  │
│  SET   REPS    WEIGHT      FEELING      │
│   1     8      80 kg       ✓ On target │
│   2     8      80 kg       [log]       │
│   ③    [8]    [80 kg]      [ ]         │  ← active set
│                                         │
│       [−]  reps  [+]    [−] wt [+]    │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  ✓ COMPLETE SET                │   │  ← big tap target
│  └─────────────────────────────────┘   │
│                                         │
│  REST 1:30  ████████░░░░  [Skip]       │
│                                         │
│  [📷 Photo]  [🔄 Swap]  [+ Exercise]  │
├─────────────────────────────────────────┤
│  QUEUE: Incline DB Press → OHP → Dips  │
└─────────────────────────────────────────┘
```

### 3.3 WorkoutSummaryScreen

```
┌─────────────────────────────────────────┐
│              WORKOUT COMPLETE 🎉         │
├─────────────────────────────────────────┤
│  Push Day A · Mon 11 May               │
│                                         │
│  ┌────────┐ ┌────────┐ ┌────────┐      │
│  │ 47:23  │ │  12    │ │ 4,800  │      │
│  │  Time  │ │  Sets  │ │ kg Vol │      │
│  └────────┘ └────────┘ └────────┘      │
│                                         │
│  🏆 NEW PR: Bench Press — 85kg         │
│                                         │
│  Rate this session:                     │
│  Energy  [1] [2] [3] [4] [5]          │
│  Effort  [1] [2] [3] [4] [5]          │
│                                         │
│  📝 Add a note (optional)...           │
│                                         │
│  PHOTOS TAKEN (2)                       │
│  [img] [img]  [+ Add more]             │
│                                         │
│  [Sync to Apple Health]                 │
│                                         │
│  [          Done           ]            │
└─────────────────────────────────────────┘
```

### 3.4 PlansScreen

```
┌─────────────────────────────────────────┐
│  My Plans                     [+ New]   │
├─────────────────────────────────────────┤
│  ACTIVE (2)                             │
│  ┌──────────────────────────────────┐  │
│  │ 💪 12-Week Powerlifting         │  │
│  │ Week 3 · Day 1 · ████░░░ 20%   │  │
│  │ Next: Push Day A · Tomorrow     │  │
│  │                      [Continue] │  │
│  └──────────────────────────────────┘  │
│  ┌──────────────────────────────────┐  │
│  │ 🧘 Lower Back Recovery          │  │
│  │ Day 3 of 7 · ████░░░░░ 43%     │  │
│  │ Due today                        │  │
│  │                          [Start] │  │
│  └──────────────────────────────────┘  │
├─────────────────────────────────────────┤
│  DISCOVER PLANS                         │
│  [Beginner] [Weight Loss] [Strength]    │
│  ┌──────────┐ ┌──────────┐             │
│  │  30-Day  │ │ 8-Week   │             │
│  │ Beginner │ │ Fat Loss │             │
│  │ ★ 4.8   │ │ ★ 4.6   │             │
│  └──────────┘ └──────────┘             │
├─────────────────────────────────────────┤
│  [🤖 Generate a Plan with AI]          │
└─────────────────────────────────────────┘
```

### 3.5 ProgressScreen

```
┌─────────────────────────────────────────┐
│  Progress                   [This Month]│
├─────────────────────────────────────────┤
│  WEIGHT                                 │
│  85.2 kg  ↓ 2.3kg this month           │
│  [line chart: 30 days]                 │
├─────────────────────────────────────────┤
│  ACTIVITY HEATMAP                       │
│  [GitHub-style calendar, 12 weeks]     │
├─────────────────────────────────────────┤
│  STRENGTH BENCHMARKS                    │
│  Bench  100kg  Squat  130kg  DL  140kg │
│  OHP    70kg   Row    90kg              │
├─────────────────────────────────────────┤
│  MUSCLE VOLUME MAP                      │
│  [body silhouette, muscles color-coded │
│   by training frequency this week]     │
├─────────────────────────────────────────┤
│  [+ Log Measurements]                   │
│  [📷 Progress Photos]                   │
└─────────────────────────────────────────┘
```

### 3.6 PainAssessmentScreen

```
┌─────────────────────────────────────────┐
│  ← Pain & Recovery Assistant           │
├─────────────────────────────────────────┤
│  Where does it hurt?                    │
│                                         │
│     [Front]              [Back]         │
│  ┌──────────┐         ┌──────────┐     │
│  │  (body   │         │  (body   │     │
│  │  diagram │         │  diagram │     │
│  │  front)  │         │  back)   │     │
│  └──────────┘         └──────────┘     │
│                                         │
│  Selected: Lower Back                   │
│                                         │
│  Type of pain:                          │
│  [Sharp] [Dull] [Aching] [Tightness]   │
│                                         │
│  Severity: 1 ●────────○ 10    → 4     │
│                                         │
│  When: [During exercise] [At rest]     │
│         [Both]  [After exercise]       │
│                                         │
│  How long? [< 1 week] [1-4 wk] [> 1m] │
│                                         │
│  Brief description (optional):         │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                         │
│  [  Get AI Physio Recommendations  ]   │
│                                         │
│  ⚠️ This is not medical advice.        │
└─────────────────────────────────────────┘
```

### 3.7 PhysioPlanReviewScreen

```
┌─────────────────────────────────────────┐
│  ← Physio Plan           ⚕️ Disclaimer │
├─────────────────────────────────────────┤
│  LOWER BACK RECOVERY PLAN              │
│  7 days · 2 exercises/day              │
│                                         │
│  Likely cause:                          │
│  "Muscle strain from poor hip hinge    │
│   mechanics during deadlifts..."       │
│                                         │
│  ──────────── DAY 1 ────────────────   │
│  1. Cat-Cow Stretch · 2 sets × 10 reps │
│     ▶ See instructions                 │
│  2. Child's Pose · 3 × 30 seconds      │
│     ▶ See instructions                 │
│                                         │
│  ──────────── EXERCISES TO AVOID ───   │
│  ❌ Deadlifts  ❌ Good mornings        │
│  ❌ Leg press (heavy)                  │
│                                         │
│  🚨 See a doctor if:                   │
│  • Pain radiates down the leg           │
│  • Loss of bladder/bowel control        │
│  • Pain is severe and constant          │
│                                         │
│  [      Accept & Add to My Plans     ] │
│  [      Modify Plan                  ] │
│  [      Dismiss                      ] │
└─────────────────────────────────────────┘
```

### 3.8 ExerciseCatalogScreen

```
┌─────────────────────────────────────────┐
│  Exercise Catalog           [+ Custom]  │
│  🔍 Search exercises...                 │
├─────────────────────────────────────────┤
│  [All] [Strength] [Cardio] [Mobility]  │
│  ─────────────────────────────────────  │
│  Filter: [Muscle ▾] [Equipment ▾]      │
├─────────────────────────────────────────┤
│  ┌──────────────────────────────────┐  │
│  │ [thumb] BENCH PRESS         ★   │  │
│  │ Chest · Compound · Difficulty 3  │  │
│  │ Equipment: Barbell, Bench        │  │
│  └──────────────────────────────────┘  │
│  ┌──────────────────────────────────┐  │
│  │ [thumb] PUSH-UP              ★   │  │
│  │ Chest · Compound · Difficulty 2  │  │
│  │ Equipment: None (Bodyweight)     │  │
│  └──────────────────────────────────┘  │
│  ...                                    │
└─────────────────────────────────────────┘
```

---

## 4. User Journey Flows

### 4.1 First-Time User

```
Install App
    │
    ▼
Welcome Screen ("Get Fit. Stay Private.")
    │
    ▼
[Continue with Google] → Google OAuth Sheet
    │
    ▼
Onboarding (5 steps, can skip optional)
    │  Step 1: Name / Age / Gender
    │  Step 2: Height / Weight / Units
    │  Step 3: Goals (select up to 3)
    │  Step 4: Equipment (multi-select)
    │  Step 5: Injuries / Experience Level
    │
    ▼
Home Screen
    │
    ├── Prompt: "Want a plan? Let AI build one for you"
    └── Prompt: "Enable Google Drive backup?" (dismissible)
```

### 4.2 Starting a Workout (Plan-Based)

```
Home Screen
    │
    ├── Tap "Start" on Today's Plan card
    │       OR
    └── Tab: Workout → WorkoutDashboard → Select plan day
            │
            ▼
        WorkoutSetup (bottom sheet)
            │ Confirm equipment for today
            │ Warm-up? Yes / Skip
            │
            ▼
        ActiveWorkout Screen
            │ For each exercise:
            │   Log sets (reps + weight)
            │   Complete set → rest timer auto-starts
            │   Repeat
            │
            ▼
        WorkoutSummary
            │ Rate session
            │ Add note / photos
            │ Sync to Health app
            │
            ▼
        Home Screen (with updated rings + any new PRs)
```

### 4.3 Ad-Hoc Workout

```
Home Screen → FAB (⚡)
    │
    ▼
WorkoutSetup
    │ Name this session (or auto: "Monday Arms")
    │ Select exercises manually from catalog
    │    OR AI suggest: "What muscles haven't I trained this week?"
    │
    ▼
ActiveWorkout → Summary (same as above)
```

### 4.4 Pain Assessment & Physio Plan

```
Home / Pain Check-in card
    OR
Anywhere → Bottom sheet "I have pain"
    │
    ▼
PainBodyMap (tap area on silhouette)
    │
    ▼
PainAssessment (type, severity, timing, duration)
    │
    ▼
Loading ("Analyzing with AI...") → 3-5 seconds
    │
    ▼
PhysioPlanReview
    │
    ├── Accept → Plan added to enrolled plans
    │            Daily check-in begins
    │            Exercises-to-avoid marked in workout queue
    │
    └── Dismiss
```

### 4.5 Progress Photo Journey

```
ProgressScreen → [📷 Progress Photos]
    │
    ├── View existing (comparison slider: pick 2 dates)
    │
    └── Add new photo
            │
            ▼
        Camera capture (front/side/back)
            │
            ▼
        Tag: body type / date auto-filled
            │
            ▼
        Saved locally + sync queue
```

### 4.6 Google Drive Sync Enable

```
Settings → Storage & Sync → [Enable Google Drive Backup]
    │
    ▼
Explanation sheet:
  "Your data is encrypted before upload.
   Only you can read it. We never see it."
    │
    ▼
[Enable] → Google OAuth (drive.file scope requested)
    │
    ▼
Initial sync (progress bar) → Done
    │
    ▼
Settings shows: Last synced: just now
                Drive used: 2.3 MB
```

---

## 5. Gesture & Interaction Patterns

| Surface | Gesture | Action |
|---------|---------|--------|
| Active workout — set row | Swipe right | Mark set complete |
| Active workout — exercise card | Swipe left | Skip exercise |
| Journal entry list | Swipe left | Delete entry (with confirm) |
| Plan day card | Long press | Drag to reorder |
| Exercise set row | Long press | Edit logged value |
| Photo gallery | Pinch | Zoom |
| Progress chart | Tap data point | Show exact value tooltip |
| Weight input | Scroll wheel OR tap + / − | Change value |

## 6. Notification Strategy

| Notification | Type | Timing | Dismissible |
|-------------|------|--------|-------------|
| Workout reminder | Local push | User-set daily time | Yes |
| Rest timer done | Local | Immediate | Auto-dismiss after 5s |
| Plan checkpoint due | Local push | On due date | Yes |
| New PR achieved | In-app banner | At workout summary | Yes |
| Drive sync failed | In-app toast | On sync failure | Yes |
| Pain check-in prompt | Local push | Daily if active physio plan | Yes |

No remote push notifications in Phase 1/2 (no server). All are `expo-notifications` local notifications.
