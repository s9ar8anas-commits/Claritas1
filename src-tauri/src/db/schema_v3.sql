-- Claritas Local SQLite Schema — Migration v3
-- Aligns desktop SQLite storage with shared ClaritasDatabaseSnapshot v3
-- (gamification, stories, sound/hearts/accent theme, and lossless snapshot mirror).

ALTER TABLE user_settings ADD COLUMN sound_enabled INTEGER NOT NULL DEFAULT 1;
ALTER TABLE user_settings ADD COLUMN unlimited_hearts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE user_settings ADD COLUMN accent_theme TEXT NOT NULL DEFAULT 'classic_blue';

ALTER TABLE learning_sessions ADD COLUMN xp_earned INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS stories_completed (
  story_id TEXT PRIMARY KEY,
  completed_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS gamification_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  total_xp INTEGER NOT NULL DEFAULT 0,
  gems INTEGER NOT NULL DEFAULT 40,
  hearts INTEGER NOT NULL DEFAULT 5,
  max_hearts INTEGER NOT NULL DEFAULT 5,
  hearts_updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  streak_freezes INTEGER NOT NULL DEFAULT 1,
  streak_frozen_dates_json TEXT NOT NULL DEFAULT '[]',
  unlocked_themes_json TEXT NOT NULL DEFAULT '["classic_blue"]',
  claimed_quest_keys_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO gamification_state (id) VALUES (1);

-- Lossless mirror table storing exact ClaritasDatabaseSnapshot v3 JSON
-- so desktop (Tauri) and mobile (PWA / Capacitor) backups are 100% interchangeable.
CREATE TABLE IF NOT EXISTS snapshot_store (
  storage_key TEXT PRIMARY KEY,
  schema_version INTEGER NOT NULL DEFAULT 3,
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
