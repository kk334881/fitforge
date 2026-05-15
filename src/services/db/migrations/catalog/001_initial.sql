-- Catalog database initial migration

CREATE TABLE IF NOT EXISTS _migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version INTEGER NOT NULL UNIQUE,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS exercises (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  aliases TEXT,
  category TEXT NOT NULL,
  movement_pattern TEXT,
  primary_muscles TEXT NOT NULL,
  secondary_muscles TEXT,
  equipment_required TEXT,
  difficulty INTEGER NOT NULL,
  force_type TEXT,
  mechanic TEXT,
  logging_type TEXT NOT NULL,
  instructions TEXT NOT NULL,
  common_mistakes TEXT,
  tips TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  cal_burn_formula TEXT,
  mets_value REAL,
  safer_variant_id TEXT REFERENCES exercises(id),
  harder_variant_id TEXT REFERENCES exercises(id),
  is_custom INTEGER DEFAULT 0,
  version INTEGER DEFAULT 1,
  updated_at TEXT NOT NULL
);

-- FTS5 virtual table is created programmatically in seedCatalogIfNeeded
-- because FTS5 may not be available on all platforms (e.g. web WASM builds)

CREATE TABLE IF NOT EXISTS muscles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  group_name TEXT NOT NULL,
  diagram_key TEXT
);

CREATE TABLE IF NOT EXISTS equipment (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  icon TEXT
);

CREATE TABLE IF NOT EXISTS curated_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  goals TEXT NOT NULL,
  level TEXT NOT NULL,
  duration_weeks INTEGER NOT NULL,
  days_per_week INTEGER NOT NULL,
  equipment_required TEXT,
  thumbnail_url TEXT,
  author TEXT,
  tags TEXT,
  version INTEGER DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS plan_weeks (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL REFERENCES curated_plans(id) ON DELETE CASCADE,
  week_num INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS plan_days (
  id TEXT PRIMARY KEY,
  week_id TEXT NOT NULL REFERENCES plan_weeks(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  day_num INTEGER NOT NULL,
  name TEXT NOT NULL,
  is_rest INTEGER DEFAULT 0,
  focus TEXT
);

CREATE TABLE IF NOT EXISTS plan_exercises (
  id TEXT PRIMARY KEY,
  day_id TEXT NOT NULL REFERENCES plan_days(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  order_num INTEGER NOT NULL,
  sets INTEGER,
  reps TEXT,
  rest_secs INTEGER,
  tempo TEXT,
  notes TEXT,
  superset_group TEXT
);

CREATE TABLE IF NOT EXISTS catalog_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
