use rusqlite::{params, Connection, OptionalExtension, Result};
use std::path::Path;

const SCHEMA_V1: &str = include_str!("schema.sql");
const SCHEMA_V3: &str = include_str!("schema_v3.sql");
pub const CURRENT_SCHEMA_VERSION: i64 = 3;

/// Opens the local Claritas SQLite database and applies pending migrations transactionally.
pub fn initialize_database(db_path: &Path) -> Result<Connection> {
    let conn = Connection::open(db_path)?;
    conn.execute_batch("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;")?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS schema_migrations (
            version INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            applied_at TEXT NOT NULL DEFAULT (datetime('now'))
        )",
        [],
    )?;

    let current_version: i64 = conn.query_row(
        "SELECT COALESCE(MAX(version), 0) FROM schema_migrations",
        [],
        |row| row.get(0),
    )?;

    if current_version < 1 {
        let tx = conn.unchecked_transaction()?;
        tx.execute_batch(SCHEMA_V1)?;
        tx.execute(
            "INSERT INTO schema_migrations (version, name) VALUES (?1, ?2)",
            params![1, "initial_claritas_schema"],
        )?;
        tx.commit()?;
    }

    if current_version < 3 {
        let tx = conn.unchecked_transaction()?;
        tx.execute_batch(SCHEMA_V3)?;
        tx.execute(
            "INSERT INTO schema_migrations (version, name) VALUES (?1, ?2)",
            params![3, "gamification_stories_and_snapshot_mirror"],
        )?;
        tx.commit()?;
    }

    Ok(conn)
}

pub fn load_snapshot_json(db_path: &Path, storage_key: &str) -> Result<Option<String>> {
    let conn = Connection::open(db_path)?;
    conn.query_row(
        "SELECT payload_json FROM snapshot_store WHERE storage_key = ?1",
        params![storage_key],
        |row| row.get(0),
    )
    .optional()
}

pub fn save_snapshot_json(db_path: &Path, storage_key: &str, payload_json: &str) -> Result<()> {
    let conn = Connection::open(db_path)?;
    conn.execute(
        "INSERT INTO snapshot_store (storage_key, schema_version, payload_json, updated_at)
         VALUES (?1, ?2, ?3, datetime('now'))
         ON CONFLICT(storage_key) DO UPDATE SET
           schema_version = excluded.schema_version,
           payload_json = excluded.payload_json,
           updated_at = datetime('now')",
        params![storage_key, CURRENT_SCHEMA_VERSION, payload_json],
    )?;
    Ok(())
}
