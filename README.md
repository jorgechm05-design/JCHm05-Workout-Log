# Workout Log

A single-screen, mobile-first fitness tracking web app. React + Vite, plain CSS,
no backend — all state (schedule, exercises, checkbox state, measurements,
history) persists to `localStorage`.

## Getting started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint

## Structure

- `src/hooks/useWorkoutLog.js` — all app state, derived stats (streak, 14-day
  average, chart data), and mutation actions, backed by `localStorage`.
- `src/data/defaultData.js` — default schedule, exercise categories, and
  measurement fields.
- `src/components/` — `Header`, `BottomNav`, and the three tabs (`TodayTab`,
  `PlanTab`, `ProgressTab`) plus shared pieces (`Checkbox`, `ExerciseRow`,
  `ProgressRing`, `BarChart`, `Sparkline`).
