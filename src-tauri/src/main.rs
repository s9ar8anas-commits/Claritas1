#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod db;

use directories::ProjectDirs;
use std::fs;
use std::path::PathBuf;
use tauri::{Manager, State};

const DEFAULT_STORAGE_KEY: &str = "claritas.local.db.v1";

#[tauri::command]
fn get_runtime_info() -> serde_json::Value {
    serde_json::json!({
        "runtime": "tauri",
        "os": std::env::consts::OS,
        "schemaVersion": db::CURRENT_SCHEMA_VERSION
    })
}

#[tauri::command]
fn load_snapshot(db_path: State<'_, PathBuf>, key: Option<String>) -> Result<Option<String>, String> {
    let k = key.unwrap_or_else(|| DEFAULT_STORAGE_KEY.to_string());
    db::load_snapshot_json(&db_path, &k).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_snapshot(
    db_path: State<'_, PathBuf>,
    payload: String,
    key: Option<String>,
) -> Result<(), String> {
    let k = key.unwrap_or_else(|| DEFAULT_STORAGE_KEY.to_string());
    db::save_snapshot_json(&db_path, &k, &payload).map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let proj_dirs = ProjectDirs::from("com", "Claritas", "Claritas")
                .expect("Unable to resolve local application data directory");
            let data_dir = proj_dirs.data_dir();
            fs::create_dir_all(data_dir)?;

            let db_path = data_dir.join("claritas.db");
            let _conn = db::initialize_database(&db_path)
                .expect("Failed to initialize Claritas SQLite database");

            app.manage(db_path);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_runtime_info,
            load_snapshot,
            save_snapshot
        ])
        .run(tauri::generate_context!())
        .expect("error while running Claritas desktop application");
}
