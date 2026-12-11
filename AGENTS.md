# AGENTS.md

Context for coding agents working in this repo. **Keep this file up to date:
whenever you add, remove, or change a chart, query, convention, or plan, update
the relevant section here in the same commit.**

## Project

CS 424 (data visualization) coursework. The author collects personal commute
data (home ↔ UIC campus by PACE/CTA bus and the CTA Blue Line) and visualizes
it in a small web app.

Domain questions the charts are designed around (from
`assignment-1/docs/PROCESS_DOCUMENTATION.md`):

- **Q1:** How long am I away from home on days I commute to campus?
- **Q2:** Which routes end up taking the longest?
- **Q3:** Are certain days more prone to variation in my commute?
- **Q4:** How much downtime do I usually have before my first class of the day?

## Repo layout

- `app/`: the current app (the active rewrite, on branch `rewrite`)
- `app-legacy/`: the previous app, kept for reference. Don't modify it.
- `assignment-*/docs/`: write-ups and sketches. `assignment-1/docs/img/` has
  the hand-drawn chart designs (e.g. `refined-heatmap.jpeg`,
  `refined-gantt-like.jpeg`) that charts are implemented from.
- `assignment-1/final-*.csv`: the dataset **as submitted for assignment 1**,
  frozen. The live, growing dataset is `app/data/*.csv`. Don't treat these
  two sets of files as copies of each other.
- `app/data/study/timestamps.csv`: a frozen snapshot (taken 2026-12-10, 40
  days) used only by the Assignment 3 user study. **Never edit it or sync it
  with the live data**: the study's expected answers depend on it.

## App architecture (`app/`)

Vite + TypeScript + Vega-Lite (rendered with `vega-embed`), with three pages:

- `index.html` → `src/pages/dashboard.ts`: the main dashboard, a CSS grid with
  at most two columns (one below 1040px)
- On both pages, each chart sits in a `<section class="chart-section">` with
  an `<h2>` title. Specs don't set their own titles.
- `exploratory.html` → `src/pages/exploratory.ts`: exploratory charts
- `study.html` → `src/pages/study.ts`: the Assignment 3 user study page (see
  below)

Data flows through DuckDB at build time, not in the browser:

1. `app/data/*.csv`: raw data exported from the collection spreadsheet
2. `queries/shared/*.sql`: macros and views (`commutes`, `courses`, `rides`,
   `lines`, plus helpers `to_minutes`, `hhmm`, `short_date`, `long_date`).
   These run first and produce no output.
3. `queries/*.sql`: one query per chart, run by `scripts/run-queries.ts`.
   Each writes `public/data/<query-name>.json` (gitignored, regenerated).
4. `src/charts/<name>-spec.ts`: a Vega-Lite spec exported as a `const` object
   that loads `./data/<name>.json`

`npm run dev` and `npm run build` run the queries first (`predev`/`prebuild`).
Run `npm run query` on its own to regenerate the JSON.

### Conventions

- Do the data shaping (joins, durations, labels, grid filling) in SQL and keep
  the specs to marks, encodings, and interaction. Reuse the shared views and
  macros; add new shared ones to `queries/shared/views.sql`.
- Name the query file and spec file after the chart: `queries/foo.sql` ↔
  `src/charts/foo-spec.ts` ↔ container `#vis-foo`. A chart may reuse another
  chart's query output when it needs exactly the same rows (say so in the
  spec's header comment).
- Each spec file starts with a comment explaining what the chart shows and
  which query feeds it.
- Specs use `"width": "container"` with `autosize: fit` unless the chart needs
  fixed cell sizes (e.g. the heatmap uses `step` sizing for square cells).
- Course colors live in `src/constants/course-colors.ts`, and stripe patterns
  for class overlays in `src/styles/course-patterns.ts`. Reuse them.
- Leg colors: To campus `#2563eb`, To home `#dc2626`.
- Sequential scales use one hue, light → dark (blue ramp
  `#cce3fd → #0e3d7e`). Mark missing data explicitly (gray `#ebedf0`)
  instead of leaving a gap.
- The author avoids line charts and interpolation, since collection days are
  irregular. Prefer discrete marks (dots, bars, rects).
- Font: ABC Areal Mono (`src/assets/fonts`), applied globally in
  `src/style.css`.
- Verify with `npx tsc --noEmit` and `npm run build` (the >500 kB chunk
  warning is expected).

## Data notes

- `timestamps.csv`: one row per commute day with `leave home`,
  `arrive school`, `leave school`, `arrive home`. Times are recorded only at
  the ends of each leg, not per vehicle.
- `vehicles.csv`: one row per vehicle ridden (`order`, line `name`,
  `returning`, destination, `model number`, `route modifier`). The export is
  padded with blank rows, and the `rides` view filters them out. Model number
  and route modifier are mostly empty.
- `lines.csv`: line → authority (CTA/PACE), vehicle type, alias.
- `course-schedule.csv`: weekly class meetings (no Friday classes).
- `timestamps` and `vehicles` cover the same 40 days. If they ever disagree,
  look for mistyped dates in `vehicles.csv` (Oct 8 rides were once dated
  Oct 7). Fix them in the collection spreadsheet too, or the next export
  brings the error back.
- Route usage: to campus is almost always `226 → Blue Line`. Returns vary:
  `Blue Line →` 226 (most), 100, 85A, or 270.

## Current charts

| Chart | Page | Query | Question |
|---|---|---|---|
| Commute timeline (Gantt-like, with class overlay) | dashboard | `commute-intervals`, `class-overlay` | Q1, Q4 |
| Weekly course schedule | dashboard | `course-schedule` | context |
| Commute heatmap (GitHub-style, weekday × week, tint = total minutes) | dashboard | `commute-heatmap` | Q3 |
| Downtime before first class (strip plot by weekday, median tick, zero line) | dashboard | `downtime-before-class` | Q4 |
| Leg duration by route (dots per line sequence, median tick, colored by leg) | dashboard | `route-durations` | Q2 |
| Total commute by weekday (strip plot, median tick) | dashboard | `commute-heatmap` (shared with the heatmap) | Q3 |
| Time away from home (bars from zero: to campus / on campus / to home, median rule, sort toggle) | dashboard | `time-away` | Q1 |
| Vehicle sequence per day | exploratory | `vehicle-sequence` | Q2 |
| Line frequency (pie) | exploratory | `line-frequency` | context |
| Commute legs, to campus vs. to home (grouped bars, weekday sort toggle) | exploratory | `commute-legs` | Q3 |

## User study (Assignment 3)

Assignment 3 compares a static and an interactive version of one Assignment 2
chart, the commute durations chart, in a within-subject study (10+
participants, accuracy and completion time).

- Page: `study.html?condition=static` or `?condition=interactive`. With no
  condition, it shows links to both.
- Spec: `src/charts/study-commute-legs-spec.ts`. Static = small multiples,
  one panel per weekday (three columns, so no scrolling). Interactive = one
  chart with a weekday radio filter ("All days" by default).
- Data: `queries/study-commute-legs.sql` reads the frozen
  `app/data/study/timestamps.csv`, not the live data.
- Fairness rules: both versions share marks, colors, bar width (28px per
  date), panel height, and a fixed 0–180 min y scale. Tooltips and the
  export menu are off in both, so the weekday filter is the only
  difference. Don't add interactions to one version only.
- Once the main study starts, don't change the specs, the page, or the
  snapshot.
- The study design (hypotheses, tasks A/B with two variants each,
  expected answers, groups G1–G4, procedure, CSV columns) is in
  `assignment-3/docs/PROCESS_DOCUMENTATION.md` under T2. The expected
  answers are computed from the frozen snapshot.
- Not built yet: a harness that times and records answers to CSV.

## Planned / recommended charts

Not yet implemented, in priority order:

1. **Departure time vs. duration scatter:** checks rush-hour effects.
2. **Duration over the semester:** dots against date, unconnected.

## Git

- Conventional commits (`feat:`, `fix:`, `refactor:`, `style:`, …), kept
  atomic: one logical change per commit.
- Commit only when asked.
