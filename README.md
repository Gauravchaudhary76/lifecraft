# LifeCraft

A local-first personal habit tracker, discipline analytics dashboard, focus timer, and daily reflection journal built with React, TypeScript, Tailwind CSS, and IndexedDB.

## Features

- **Daily Habit Dashboard** — Track boolean check-ins, duration goals (with an interactive live timer), and quantity targets with custom categories, icons, and per-habit notes.
- **Weighted Discipline Score** — Assign importance weights (`1–5`) to each habit and track a normalized `0–100` daily score without penalizing untracked days.
- **Customizable Glass UI & Backgrounds** — Upload personal photos (stored locally in IndexedDB), pick curated scenes or animated gradients, and tune blur, brightness, and overlay intensity.
- **Focus Mode** — Distraction-free fullscreen Pomodoro and custom timer linked directly to incomplete habits, paired with Web Audio ambient soundscapes.
- **Daily Journal** — Guided 5-prompt evening reflection, mood check-in, gratitude log, mini-calendar browser, and full-text search.
- **Calendar, Analytics & Streaks** — Monthly status grid, day inspector, 7-day and 30-day trend charts, habit completion rates, and milestone badges.
- **Privacy First** — Zero backend or account sign-up. Includes Discreet Mode for sensitive habits and full JSON/CSV export & restore.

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

## License

MIT © [Gaurav Chaudhary](https://github.com/Gauravchaudhary76)
