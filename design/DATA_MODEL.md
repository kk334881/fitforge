# FitForge — Data Model & Database Schema

## SQLite Database Schema (Local)

The app uses two SQLite databases:
1. **`fitforge_user.db`** — encrypted via SQLCipher; contains all user-specific data
2. **`fitforge_catalog.db`** — unencrypted; contains public exercise/plan catalog (ships bundled, updated via delta feed)

---

## 1. User Database (`fitforge_user.db`)

### 1.1 users

Stores the single logged-in user's profile. Only one row ever exists.

```sql
CREATE TABLE users (
  id                TEXT PRIMARY KEY,  -- Google ID
  email             TEXT NOT NULL,
  name              TEXT NOT NULL,
  avatar_url        TEXT,
  date_of_birth     TEXT,              -- ISO 8601 date
  gender            TEXT,              -- 'male' | 'female' | 'other' | 'prefer_not_to_say'
  height_cm         REAL,
  weight_kg         REAL,
  experience_level  TEXT,              -- 'beginner' | 'intermediate' | 'advanced'
  units             TEXT DEFAULT 'metric', -- 'metric' | 'imperial'
  rest_timer_secs   INTEGER DEFAULT 90,
  injury_notes      TEXT,
  drive_enabled     INTEGER DEFAULT 0, -- boolean
  last_synced_at    TEXT,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL
);

CREATE TABLE user_goals (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id   TEXT NOT NULL REFERENCES users(id),
  goal      TEXT NOT NULL  -- FitnessGoal enum value
);

CREATE TABLE user_equipment (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      TEXT NOT NULL REFERENCES users(id),
  equipment_id TEXT NOT NULL  -- FK to catalog.equipment
);
```

### 1.2 body_measurements

Time-series body measurement log.

```sql
CREATE TABLE body_measurements (
  id          TEXT PRIMARY KEY,  -- UUID
  user_id     TEXT NOT NULL REFERENCES users(id),
  date        TEXT NOT NULL,     -- ISO 8601 date
  weight_kg   REAL,
  chest_cm    REAL,
  waist_cm    REAL,
  hips_cm     REAL,
  bicep_l_cm  REAL,
  bicep_r_cm  REAL,
  thigh_l_cm  REAL,
  thigh_r_cm  REAL,
  calf_l_cm   REAL,
  calf_r_cm   REAL,
  neck_cm     REAL,
  body_fat_pct REAL,
  notes       TEXT,
  sync_pending INTEGER DEFAULT 1,
  created_at  TEXT NOT NULL
);

CREATE INDEX idx_measurements_date ON body_measurements(user_id, date);
```

### 1.3 workout_sessions

One row per workout session (both plan-based and ad-hoc).

```sql
CREATE TABLE workout_sessions (
  id               TEXT PRIMARY KEY,   -- UUID
  user_id          TEXT NOT NULL REFERENCES users(id),
  plan_id          TEXT,               -- NULL if ad-hoc; FK to enrolled_plans
  plan_day_id      TEXT,               -- which day in the plan
  name             TEXT NOT NULL,      -- e.g. "Push Day A" or "Ad-hoc Workout"
  status           TEXT NOT NULL,      -- 'in_progress' | 'completed' | 'abandoned'
  started_at       TEXT NOT NULL,
  ended_at         TEXT,
  duration_secs    INTEGER,
  total_volume_kg  REAL,               -- sum(sets * reps * weight)
  estimated_cals   INTEGER,
  energy_rating    INTEGER,            -- 1-5 user rating
  difficulty_rating INTEGER,           -- 1-5 user rating
  notes            TEXT,
  equipment_used   TEXT,               -- JSON array of equipment IDs
  source           TEXT DEFAULT 'manual',  -- 'manual' | 'apple_health' | 'google_fit' | 'fitbit'
  sync_pending     INTEGER DEFAULT 1,
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL
);

CREATE INDEX idx_sessions_date ON workout_sessions(user_id, started_at);
CREATE INDEX idx_sessions_plan ON workout_sessions(plan_id);
```

### 1.4 workout_sets

Individual set records within a session.

```sql
CREATE TABLE workout_sets (
  id              TEXT PRIMARY KEY,   -- UUID
  session_id      TEXT NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id     TEXT NOT NULL,      -- FK to catalog.exercises
  exercise_name   TEXT NOT NULL,      -- denormalized for offline safety
  set_number      INTEGER NOT NULL,
  set_type        TEXT NOT NULL,      -- 'working' | 'warmup' | 'dropset' | 'failure'
  reps            INTEGER,
  weight_kg       REAL,
  duration_secs   INTEGER,
  distance_m      REAL,
  feeling         TEXT,               -- 'easy' | 'on_target' | 'hard' | 'failed'
  notes           TEXT,
  rest_after_secs INTEGER,
  completed_at    TEXT NOT NULL
);

CREATE INDEX idx_sets_session ON workout_sets(session_id);
CREATE INDEX idx_sets_exercise ON workout_sets(exercise_id);
```

### 1.5 personal_records

Materialized table updated after every session — stores lifetime best per exercise/metric.

```sql
CREATE TABLE personal_records (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id),
  exercise_id  TEXT NOT NULL,
  metric       TEXT NOT NULL,  -- 'max_weight_kg' | 'max_reps' | 'max_volume' | 'best_pace' | 'max_distance'
  value        REAL NOT NULL,
  achieved_at  TEXT NOT NULL,
  session_id   TEXT REFERENCES workout_sessions(id),
  UNIQUE(user_id, exercise_id, metric)
);
```

### 1.6 enrolled_plans

Plans the user is currently enrolled in.

```sql
CREATE TABLE enrolled_plans (
  id                TEXT PRIMARY KEY,    -- UUID
  user_id           TEXT NOT NULL REFERENCES users(id),
  plan_id           TEXT NOT NULL,       -- FK to catalog.plans OR custom
  plan_name         TEXT NOT NULL,       -- denormalized
  plan_type         TEXT NOT NULL,       -- 'curated' | 'ai_generated' | 'user_built' | 'physiotherapy'
  started_at        TEXT NOT NULL,
  target_end_at     TEXT,
  current_week      INTEGER DEFAULT 1,
  current_day       INTEGER DEFAULT 1,
  status            TEXT DEFAULT 'active',  -- 'active' | 'paused' | 'completed' | 'abandoned'
  custom_plan_json  TEXT,               -- full plan JSON if not in catalog
  sync_pending      INTEGER DEFAULT 1,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL
);

CREATE INDEX idx_enrolled_user ON enrolled_plans(user_id, status);
```

### 1.7 plan_checkpoints

Checkpoint records associated with a plan.

```sql
CREATE TABLE plan_checkpoints (
  id               TEXT PRIMARY KEY,
  enrolled_plan_id TEXT NOT NULL REFERENCES enrolled_plans(id) ON DELETE CASCADE,
  week_number      INTEGER NOT NULL,
  due_date         TEXT NOT NULL,
  completed_at     TEXT,
  measurement_id   TEXT REFERENCES body_measurements(id),
  notes            TEXT
);
```

### 1.8 journal_entries

Free-form workout journal / diary entries.

```sql
CREATE TABLE journal_entries (
  id          TEXT PRIMARY KEY,    -- UUID
  user_id     TEXT NOT NULL REFERENCES users(id),
  session_id  TEXT REFERENCES workout_sessions(id),  -- NULL if standalone entry
  date        TEXT NOT NULL,
  title       TEXT,
  body        TEXT,               -- markdown-lite content
  mood        INTEGER,            -- 1-5
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  sync_pending INTEGER DEFAULT 1
);

CREATE TABLE journal_photos (
  id          TEXT PRIMARY KEY,   -- UUID
  entry_id    TEXT REFERENCES journal_entries(id) ON DELETE CASCADE,
  session_id  TEXT REFERENCES workout_sessions(id),
  local_path  TEXT NOT NULL,      -- absolute path in app documents dir
  drive_path  TEXT,               -- relative path in Google Drive (post-sync)
  tags        TEXT,               -- JSON array of strings
  taken_at    TEXT NOT NULL,
  sync_pending INTEGER DEFAULT 1
);

CREATE INDEX idx_journal_date ON journal_entries(user_id, date);
```

### 1.9 pain_assessments

User-reported pain events and their AI-generated physio plans.

```sql
CREATE TABLE pain_assessments (
  id               TEXT PRIMARY KEY,   -- UUID
  user_id          TEXT NOT NULL REFERENCES users(id),
  body_area        TEXT NOT NULL,      -- e.g. 'lower_back', 'left_knee'
  pain_type        TEXT NOT NULL,      -- 'sharp' | 'dull' | 'aching' | 'tightness' | 'burning'
  severity         INTEGER NOT NULL,   -- 1-10
  timing           TEXT NOT NULL,      -- 'during_exercise' | 'at_rest' | 'both' | 'after_exercise'
  duration_days    INTEGER,
  description      TEXT,
  ai_response_json TEXT,              -- full AI response cached
  enrolled_plan_id TEXT REFERENCES enrolled_plans(id),
  status           TEXT DEFAULT 'active',  -- 'active' | 'resolved' | 'referred'
  resolved_at      TEXT,
  improvement_rating INTEGER,         -- 1-5 rated by user after plan completion
  created_at       TEXT NOT NULL
);

CREATE TABLE pain_logs (
  id                 TEXT PRIMARY KEY,
  assessment_id      TEXT NOT NULL REFERENCES pain_assessments(id) ON DELETE CASCADE,
  date               TEXT NOT NULL,
  severity           INTEGER NOT NULL,  -- 1-10
  notes              TEXT,
  session_id         TEXT REFERENCES workout_sessions(id)
);
```

### 1.10 health_integrations

Imported data from Apple Health, Google Fit, Fitbit.

```sql
CREATE TABLE health_integrations (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL REFERENCES users(id),
  source          TEXT NOT NULL,    -- 'apple_health' | 'google_fit' | 'fitbit' | 'garmin'
  data_type       TEXT NOT NULL,    -- 'steps' | 'heart_rate' | 'sleep' | 'activity' | 'calories' | 'weight'
  date            TEXT NOT NULL,
  value           REAL,
  value_json      TEXT,             -- for complex data like sleep stages
  external_id     TEXT,             -- source system's ID for deduplication
  imported_at     TEXT NOT NULL,
  UNIQUE(source, data_type, date, external_id)
);

CREATE INDEX idx_health_date ON health_integrations(user_id, data_type, date);
```

### 1.11 ai_cache

Cache for AI responses to avoid redundant API calls.

```sql
CREATE TABLE ai_cache (
  id            TEXT PRIMARY KEY,
  prompt_hash   TEXT NOT NULL UNIQUE,  -- SHA-256 of the sanitized prompt
  response_json TEXT NOT NULL,
  model         TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  expires_at    TEXT NOT NULL          -- 7 days from creation
);
```

### 1.12 sync_log

Audit trail for Drive sync operations.

```sql
CREATE TABLE sync_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  operation   TEXT NOT NULL,   -- 'upload' | 'download' | 'conflict_resolved'
  file_path   TEXT NOT NULL,
  status      TEXT NOT NULL,   -- 'success' | 'failed'
  error       TEXT,
  occurred_at TEXT NOT NULL
);
```

---

## 2. Catalog Database (`fitforge_catalog.db`)

### 2.1 exercises

```sql
CREATE TABLE exercises (
  id                  TEXT PRIMARY KEY,   -- UUID (stable across updates)
  name                TEXT NOT NULL,
  aliases             TEXT,               -- JSON array of alternate names
  category            TEXT NOT NULL,      -- 'strength' | 'cardio' | 'flexibility' | 'balance' | 'plyometric'
  movement_pattern    TEXT,               -- 'push' | 'pull' | 'hinge' | 'squat' | 'carry' | 'rotation' | 'gait'
  primary_muscles     TEXT NOT NULL,      -- JSON array of muscle IDs
  secondary_muscles   TEXT,               -- JSON array of muscle IDs
  equipment_required  TEXT,               -- JSON array of equipment IDs (empty = bodyweight)
  difficulty          INTEGER NOT NULL,   -- 1-5
  force_type          TEXT,               -- 'push' | 'pull' | 'static' | 'compound'
  mechanic            TEXT,               -- 'compound' | 'isolation'
  logging_type        TEXT NOT NULL,      -- 'reps_weight' | 'reps_only' | 'duration' | 'distance_pace'
  instructions        TEXT NOT NULL,      -- JSON array of step strings
  common_mistakes     TEXT,               -- JSON array of strings
  tips                TEXT,               -- JSON array of strings
  video_url           TEXT,
  thumbnail_url       TEXT,
  cal_burn_formula    TEXT,               -- e.g. "mets * weight_kg * duration_hrs"
  mets_value          REAL,               -- metabolic equivalent for calorie estimation
  safer_variant_id    TEXT REFERENCES exercises(id),   -- easier alternative
  harder_variant_id   TEXT REFERENCES exercises(id),   -- harder alternative
  is_custom           INTEGER DEFAULT 0, -- 1 if user-created
  version             INTEGER DEFAULT 1,
  updated_at          TEXT NOT NULL
);

CREATE VIRTUAL TABLE exercises_fts USING fts5(
  id UNINDEXED,
  name,
  aliases,
  content='exercises',
  content_rowid='rowid'
);
```

### 2.2 muscles

```sql
CREATE TABLE muscles (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  group_name  TEXT NOT NULL,    -- 'chest' | 'back' | 'shoulders' | 'arms' | 'core' | 'legs' | 'glutes'
  diagram_key TEXT              -- key for body diagram SVG highlight
);
```

### 2.3 equipment

```sql
CREATE TABLE equipment (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,    -- 'free_weights' | 'machines' | 'bodyweight' | 'cardio' | 'accessories' | 'other'
  icon        TEXT              -- icon name from icon library
);
```

### 2.4 curated_plans

```sql
CREATE TABLE curated_plans (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  description     TEXT,
  goals           TEXT NOT NULL,   -- JSON array of FitnessGoal values
  level           TEXT NOT NULL,   -- 'beginner' | 'intermediate' | 'advanced'
  duration_weeks  INTEGER NOT NULL,
  days_per_week   INTEGER NOT NULL,
  equipment_required TEXT,         -- JSON array of equipment IDs
  thumbnail_url   TEXT,
  author          TEXT,
  tags            TEXT,            -- JSON array
  version         INTEGER DEFAULT 1,
  updated_at      TEXT NOT NULL
);

CREATE TABLE plan_weeks (
  id       TEXT PRIMARY KEY,
  plan_id  TEXT NOT NULL REFERENCES curated_plans(id) ON DELETE CASCADE,
  week_num INTEGER NOT NULL
);

CREATE TABLE plan_days (
  id          TEXT PRIMARY KEY,
  week_id     TEXT NOT NULL REFERENCES plan_weeks(id) ON DELETE CASCADE,
  plan_id     TEXT NOT NULL,    -- denormalized for query convenience
  day_num     INTEGER NOT NULL,
  name        TEXT NOT NULL,    -- e.g. "Push Day", "Rest"
  is_rest     INTEGER DEFAULT 0,
  focus       TEXT              -- 'chest_triceps' | 'back_biceps' | etc.
);

CREATE TABLE plan_exercises (
  id             TEXT PRIMARY KEY,
  day_id         TEXT NOT NULL REFERENCES plan_days(id) ON DELETE CASCADE,
  exercise_id    TEXT NOT NULL REFERENCES exercises(id),
  order_num      INTEGER NOT NULL,
  sets           INTEGER,
  reps           TEXT,          -- e.g. "8-12" or "AMRAP" or "60" (seconds)
  rest_secs      INTEGER,
  tempo          TEXT,          -- e.g. "3-1-2-0" (eccentric-pause-concentric-pause)
  notes          TEXT,
  superset_group TEXT           -- UUID shared by exercises in the same superset
);
```

### 2.5 catalog_meta

```sql
CREATE TABLE catalog_meta (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
-- rows: ('schema_version', '1'), ('catalog_version', '<semver>'), ('last_updated', '<ISO date>')
```

---

## 3. Google Drive File Formats

### 3.1 profile.enc.json (decrypted structure)

```json
{
  "schema_version": 1,
  "updated_at": "2026-05-11T12:00:00Z",
  "profile": { /* UserProfile object */ },
  "goals": ["weight_loss", "muscle_gain"],
  "equipment": ["dumbbells", "pull_up_bar"],
  "measurements_latest": { /* latest BodyMeasurements */ }
}
```

### 3.2 session_<uuid>.enc.json

```json
{
  "schema_version": 1,
  "session": { /* WorkoutSession */ },
  "sets": [ /* WorkoutSet[] */ ],
  "journal": { /* JournalEntry if exists */ },
  "photo_refs": [ /* photo filenames in journal/photos/ */ ]
}
```

### 3.3 sync_manifest.json (unencrypted)

```json
{
  "schema_version": 1,
  "device_id": "<uuid>",
  "updated_at": "2026-05-11T12:00:00Z",
  "files": {
    "profile.enc.json": { "checksum": "sha256:...", "updated_at": "..." },
    "workouts/2026-05/session_abc.enc.json": { "checksum": "sha256:...", "updated_at": "..." }
  }
}
```

---

## 4. TypeScript Type Definitions

```typescript
// types/workout.types.ts

export interface WorkoutSession {
  id: string;
  userId: string;
  planId?: string;
  planDayId?: string;
  name: string;
  status: 'in_progress' | 'completed' | 'abandoned';
  startedAt: string;
  endedAt?: string;
  durationSecs?: number;
  totalVolumeKg?: number;
  estimatedCals?: number;
  energyRating?: 1 | 2 | 3 | 4 | 5;
  difficultyRating?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  equipmentUsed: string[];
  source: 'manual' | 'apple_health' | 'google_fit' | 'fitbit';
}

export interface WorkoutSet {
  id: string;
  sessionId: string;
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  setType: 'working' | 'warmup' | 'dropset' | 'failure';
  reps?: number;
  weightKg?: number;
  durationSecs?: number;
  distanceM?: number;
  feeling?: 'easy' | 'on_target' | 'hard' | 'failed';
  notes?: string;
  restAfterSecs?: number;
  completedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  aliases: string[];
  category: ExerciseCategory;
  movementPattern?: MovementPattern;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipmentRequired: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  loggingType: 'reps_weight' | 'reps_only' | 'duration' | 'distance_pace';
  instructions: string[];
  commonMistakes: string[];
  tips: string[];
  videoUrl?: string;
  thumbnailUrl?: string;
  metsValue?: number;
  saferVariantId?: string;
  harderVariantId?: string;
  isCustom: boolean;
}

export type ExerciseCategory = 'strength' | 'cardio' | 'flexibility' | 'balance' | 'plyometric';
export type MovementPattern = 'push' | 'pull' | 'hinge' | 'squat' | 'carry' | 'rotation' | 'gait';

// types/plan.types.ts

export interface Plan {
  id: string;
  name: string;
  description?: string;
  goals: FitnessGoal[];
  level: 'beginner' | 'intermediate' | 'advanced';
  durationWeeks: number;
  daysPerWeek: number;
  equipmentRequired: string[];
  weeks: PlanWeek[];
  type: 'curated' | 'ai_generated' | 'user_built' | 'physiotherapy';
}

export interface PlanWeek {
  weekNum: number;
  days: PlanDay[];
}

export interface PlanDay {
  id: string;
  dayNum: number;
  name: string;
  isRest: boolean;
  focus?: string;
  exercises: PlanExercise[];
}

export interface PlanExercise {
  id: string;
  exerciseId: string;
  orderNum: number;
  sets?: number;
  reps?: string;
  restSecs?: number;
  tempo?: string;
  notes?: string;
  supersetGroup?: string;
}

// types/user.types.ts

export type FitnessGoal =
  | 'weight_loss'
  | 'muscle_gain'
  | 'endurance'
  | 'flexibility'
  | 'rehabilitation'
  | 'athletic_performance'
  | 'general_health';

export interface BodyMeasurements {
  date: string;
  weightKg?: number;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  bicepLCm?: number;
  bicepRCm?: number;
  thighLCm?: number;
  thighRCm?: number;
  calfLCm?: number;
  calfRCm?: number;
  neckCm?: number;
  bodyFatPct?: number;
}
```
