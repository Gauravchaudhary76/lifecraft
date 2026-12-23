# LifeCraft

A local-first personal habit tracker, discipline analytics dashboard, focus timer, and daily reflection journal built with React, TypeScript, Tailwind CSS, and IndexedDB, with optional cloud account sync across Web, Android, and Windows Desktop.

## Downloads

| Platform | Download | Notes |
| --- | --- | --- |
| **Web App** | [lifecraft-eight.vercel.app](https://lifecraft-eight.vercel.app) | Works in any modern browser |
| **Android (APK)** | [Download LifeCraft-Android.apk](https://github.com/Gauravchaudhary76/lifecraft/releases/download/v1.0.0/LifeCraft-Android.apk) | Transfer to your phone and tap to install |
| **Windows Desktop (.exe)** | [Download LifeCraft-Windows-x64.zip](https://github.com/Gauravchaudhary76/lifecraft/releases/download/v1.0.0/LifeCraft-Windows-x64.zip) | Extract the zip and run `LifeCraft.exe` |

> Sign up or log in with the same email inside any version (Web, Android, or Windows) to keep your habits, logs, journal entries, focus stats, and settings synced across devices.

## Features

- **Daily Habit Dashboard** — Track boolean check-ins, duration goals (with an interactive live timer), and quantity targets with custom categories, icons, and per-habit notes.
- **Weighted Discipline Score** — Assign importance weights (`1–5`) to each habit and track a normalized `0–100` daily score without penalizing untracked days.
- **Customizable Glass UI & Backgrounds** — Upload personal photos (stored locally in IndexedDB), pick curated scenes or animated gradients, and tune blur, brightness, and overlay intensity.
- **Focus Mode** — Distraction-free fullscreen Pomodoro and custom timer linked directly to incomplete habits, paired with Web Audio ambient soundscapes.
- **Daily Journal** — Guided 5-prompt evening reflection, mood check-in, gratitude log, mini-calendar browser, and full-text search.
- **Calendar, Analytics & Streaks** — Monthly status grid, day inspector, 7-day and 30-day trend charts, habit completion rates, and milestone badges.
- **Privacy First** — Works offline in IndexedDB with zero required sign-up, optional encrypted-secret cloud sync, Discreet Mode for sensitive habits, and full JSON/CSV export & restore.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Animations & Icons:** Framer Motion, Lucide React
- **Charts:** Recharts
- **Local Storage:** IndexedDB via Dexie.js
- **Testing:** Vitest, React Testing Library, fake-indexeddb

## Getting Started

```bash
git clone https://github.com/Gauravchaudhary76/lifecraft.git
cd lifecraft
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start local development server
- `npm test` — Run unit and integration tests
- `npm run build` — Type-check and build production bundle into `dist/`
- `npm run cap:sync` — Build web assets and sync into the Capacitor Android project
- `npm run desktop:exe` — Build and package the Windows Electron desktop app into `release/win-unpacked/LifeCraft.exe`

### Multi-Device Sync, Android & Desktop

- **Web:** Hosted on Vercel with serverless `/api/auth/*` and `/api/sync` routes backed by private storage so signing up with the same account keeps habits, logs, journal entries, focus sessions, and settings synced across devices.
- **Android APK:** Run `npm run cap:sync` and then `cd android && ./gradlew assembleDebug` to generate `android/app/build/outputs/apk/debug/app-debug.apk`.
- **Windows Desktop:** Run `npm run desktop:exe` to generate `release/win-unpacked/LifeCraft.exe`.

## License

MIT © [Gaurav Chaudhary](https://github.com/Gauravchaudhary76)
