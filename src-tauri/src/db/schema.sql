-- Claritas Local SQLite Schema — Migration v1
-- Applied transactionally on desktop application launch.

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  display_name TEXT NOT NULL DEFAULT 'Learner',
  cefr_level TEXT NOT NULL DEFAULT 'B1' CHECK (cefr_level IN ('A1','A2','B1','B2','C1','C2')),
  daily_goal_minutes INTEGER NOT NULL DEFAULT 20 CHECK (daily_goal_minutes BETWEEN 5 AND 180),
  daily_word_target INTEGER NOT NULL DEFAULT 10 CHECK (daily_word_target BETWEEN 1 AND 100),
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light','dark','system')),
  arabic_font_scale TEXT NOT NULL DEFAULT 'standard' CHECK (arabic_font_scale IN ('standard','comfortable','large')),
  speech_provider_id TEXT NOT NULL DEFAULT 'none',
  speech_endpoint_url TEXT NOT NULL DEFAULT '',
  learning_provider_id TEXT NOT NULL DEFAULT 'offline',
  learning_endpoint_url TEXT NOT NULL DEFAULT '',
  global_hotkey_enabled INTEGER NOT NULL DEFAULT 0,
  clipboard_capture_enabled INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS vocabulary_entries (
  id TEXT PRIMARY KEY,
  target_phrase_en TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'word','collocation','phrasal_verb','idiom','expression','sentence_structure'
  )),
  definition_en TEXT NOT NULL,
  example_en TEXT NOT NULL,
  arabic_explanation TEXT NOT NULL,
  common_mistake_en TEXT NOT NULL,
  arabic_tip TEXT NOT NULL,
  cefr_level TEXT CHECK (cefr_level IN ('A1','A2','B1','B2','C1','C2')),
  is_saved INTEGER NOT NULL DEFAULT 1,
  mastery_stage INTEGER NOT NULL DEFAULT 0 CHECK (mastery_stage BETWEEN 0 AND 5),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_vocabulary_category ON vocabulary_entries(category);
CREATE INDEX IF NOT EXISTS idx_vocabulary_saved ON vocabulary_entries(is_saved);

CREATE TABLE IF NOT EXISTS grammar_progress (
  lesson_id TEXT PRIMARY KEY,
  cefr_level TEXT NOT NULL CHECK (cefr_level IN ('A1','A2','B1','B2','C1','C2')),
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started','in_progress','mastered')),
  best_score INTEGER,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS exercise_results (
  id TEXT PRIMARY KEY,
  module TEXT NOT NULL CHECK (module IN ('vocabulary','grammar','pronunciation','conversation')),
  item_ref TEXT NOT NULL,
  is_correct INTEGER NOT NULL,
  score REAL,
  learner_response TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS conversation_sessions (
  id TEXT PRIMARY KEY,
  scenario_key TEXT NOT NULL,
  cefr_level TEXT NOT NULL CHECK (cefr_level IN ('A1','A2','B1','B2','C1','C2')),
  summary_en TEXT,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  ended_at TEXT
);

CREATE TABLE IF NOT EXISTS conversation_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES conversation_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('learner','tutor')),
  content_en TEXT NOT NULL,
  arabic_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pronunciation_attempts (
  id TEXT PRIMARY KEY,
  target_sentence_en TEXT NOT NULL,
  transcript_en TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  supports_word_level INTEGER NOT NULL DEFAULT 0,
  similarity_score REAL,
  arabic_coaching TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS recurring_mistakes (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('grammar','vocabulary','expression','pronunciation')),
  incorrect_en TEXT NOT NULL,
  corrected_en TEXT NOT NULL,
  arabic_explanation TEXT NOT NULL,
  occurrence_count INTEGER NOT NULL DEFAULT 1 CHECK (occurrence_count >= 1),
  last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  resolved INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_mistakes_category ON recurring_mistakes(category);
CREATE INDEX IF NOT EXISTS idx_mistakes_resolved ON recurring_mistakes(resolved);

CREATE TABLE IF NOT EXISTS learning_sessions (
  id TEXT PRIMARY KEY,
  activity_date TEXT NOT NULL,
  minutes_spent INTEGER NOT NULL DEFAULT 0 CHECK (minutes_spent >= 0),
  words_reviewed INTEGER NOT NULL DEFAULT 0 CHECK (words_reviewed >= 0),
  module TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO user_settings (id) VALUES (1);
