# Claritas Packaging Guide

Both builds run from this single codebase and share the exact same v3 local schema (`claritas.local.db.v1`), Arabic RTL `<bdi>` rendering, theme/accent settings, and gamification engine (XP, streaks, streak freezes, hearts, gems, daily quests, achievements, personal weekly league).

- **Desktop layout (`>= 1024px`)**: wide-screen sidebar navigation and multi-column dashboard.
- **Mobile layout (`< 1024px`)**: compact fixed bottom navigation bar and single-column flow.

## 1. Mobile Build — Installable PWA (Ready & Verified)
```bash
npm run build:mobile-web
npm run preview
```
Includes Web App Manifest (`manifest.webmanifest`), PNG icons (`192`, `512`, padded `maskable`, `180` Apple touch icon), Workbox offline service worker, in-app `PWAInstallButton`, and `OfflineIndicator`.

### Optional Android APK via Capacitor (requires JDK + Android Studio)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android --legacy-peer-deps
npx cap add android
npm run build && npx cap sync android
npx cap open android
```

## 2. Desktop Build — Windows `.exe` / `.msi` via Tauri 2 (requires Rust + Windows/CI)
All required icons (`src-tauri/icons/*`), SQLite migration v3 (`src-tauri/src/db/schema_v3.sql`), and IPC snapshot commands (`load_snapshot` / `save_snapshot`) are ready.

- **On GitHub Actions:** Push to GitHub and trigger **Build Claritas Windows Installers** (`.github/workflows/build-windows.yml`) via `workflow_dispatch` or tag `v*` to download `.exe` (NSIS) and `.msi` (WiX) installers.
- **Locally on Windows:** Install Rust + Visual Studio C++ Build Tools + WebView2, then run `npm install -D @tauri-apps/cli --legacy-peer-deps && npm run tauri:build`.
