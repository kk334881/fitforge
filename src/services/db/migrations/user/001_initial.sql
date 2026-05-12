-- User database initial migration

CREATE TABLE IF NOT EXISTS _migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version INTEGER NOT NULL UNIQUE,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  date_of_birth TEXT,
  gender TEXT,
  height_cm REAL,
  weight_kg REAL,
  experience_level TEXT,
  units TEXT DEFAULT 'metric',
  rest_timer_secs INTEGER DEFAULT 90,
  injury_notes TEXT,
  drive_enabled INTEGER DEFAULT 0,
  last_synced_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id),
  goal TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_equipment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id),
  equipment_id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS body_measurements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  date TEXT NOT NULL,
  weight_kg REAL,
  chest_cm REAL,
  waist_cm REAL,
  hips_cm REAL,
  bicep_l_cm REAL,
  bicep_r_cm REAL,
  thigh_l_cm REAL,
  thigh_r_cm REAL,
  calf_l_cm REAL,
  calf_r_cm REAL,
  neck_cm REAL,
  body_fat_pct REAL,
  notes TEXT,
  sync_pending INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_measurements_date ON body_measurements(user_id, date);

CREATE TABLE IF NOT EXISTS workout_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  plan_id TEXT,
  plan_day_id TEXT,
  name TEXT NOT NULL,
  status TEXT NOT NULL,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  duration_secs INTEGER,
  total_volume_kg REAL,
  estimated_cals INTEGER,
  energy_rating INTEGER,
  difficulty_rating INTEGER,
  notes TEXT,
  equipment_used TEXT,
  source TEXT DEFAULT 'manual',
  sync_pending INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_date ON workout_sessions(user_id, started_at);
CREATE INDEX IF NOT EXISTS idx_sessions_plan ON workout_sessions(plan_id);

CREATE TABLE IF NOT EXISTS workout_sets (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,
  set_number INTEGER NOT NULL,
  set_type TEXT NOT NULL,
  reps INTEGER,
  weight_kg REAL,
  duration_secs INTEGER,
  distance_m REAL,
  feeling TEXT,
  notes TEXT,
  rest_after_secs INTEGER,
  completed_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sets_session ON workout_sets(session_id);
CREATE INDEX IF NOT EXISTS idx_sets_exercise ON workout_sets(exercise_id);

CREATE TABLE IF NOT EXISTS personal_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  exercise_id TEXT NOT NULL,
  metric TEXT NOT NULL,
  value REAL NOT NULL,
  achieved_at TEXT NOT NULL,
  session_id TEXT REFERENCES workout_sessions(id),
  UNIQUE(user_id, exercise_id, metric)
);

CREATE TABLE IF NOT EXISTS enrolled_plans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  plan_id TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  plan_type TEXT NOT NULL,
  started_at TEXT NOT NULL,
  target_end_at TEXT,
  current_week INTEGER DEFAULT 1,
  current_day INTEGER DEFAULT 1,
  status TEXT DEFAULT 'active',
  custom_plan_json TEXT,
  sync_pending INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_enrolled_user ON enrolled_plans(user_id, status);

CREATE TABLE IF NOT EXISTS plan_checkpoints (
  id TEXT PRIMARY KEY,
  enrolled_plan_id TEXT NOT NULL REFERENCES enrolled_plans(id) ON DELETE CASCADE,
  week_number INTEGER NOT NULL,
  due_date TEXT NOT NULL,
  completed_at TEXT,
  measurement_id TEXT REFERENCES body_measurements(id),
  notes TEXT
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  session_id TEXT REFERENCES workout_sessions(id),
  date TEXT NOT NULL,
  title TEXT,
  body TEXT,
  mood INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  sync_pending INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS journal_photos (
  id TEXT PRIMARY KEY,
  entry_id TEXT REFERENCES journal_entries(id) ON DELETE CASCADE,
  session_id TEXT REFERENCES workout_sessions(id),
  local_path TEXT NOT NULL,
  drive_path TEXT,
  tags TEXT,
  taken_at TEXT NOT NULL,
  sync_pending INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_journal_date ON journal_entries(user_id, date);

CREATE TABLE IF NOT EXISTS favorite_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, exercise_id)
);

CREATE TABLE IF NOT EXISTS sync_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  operation TEXT NOT NULL,
  file_path TEXT NOT NULL,
  status TEXT NOT NULL,
  error TEXT,
  occurred_at TEXT NOT NULL
);
