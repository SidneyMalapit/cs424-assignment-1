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

- `index.html` → `src/pages/dashboard.ts`: the **commute explorer**, the
  final Assignment 4 interface (see below)
- `exploratory.html` → `src/pages/exploratory.ts`: exploratory charts
- Each chart sits in a titled section (`<h2>`) in the HTML. Specs don't set
  their own titles.
- `study.html` → `src/pages/study.ts`: the Assignment 3 user study page (see
  below)

Data flows through DuckDB at build time, not in the browser:

1. `app/data/*.csv`: raw data exported from the collection spreadsheet
2. `queries/shared/*.sql`: macros and views (`commutes`, `courses`, `rides`,
   `lines`, plus helpers `to_minutes`, `hhmm`, `short_date`, `long_date`).
   These run first and produce no output.
3. `queries/*.sql`: run by `scripts/run-queries.ts`. Each writes
   `public/data/<query-name>.json` (gitignored, regenerated).
4. `src/charts/<name>-spec.ts`: a Vega-Lite spec exported as a `const` object
   that loads `./data/<name>.json`. Explorer specs (`src/charts/explorer/`)
   instead read named datasets that the page fills (see below).

`npm run dev` and `npm run build` run the queries first (`predev`/`prebuild`).
Run `npm run query` on its own to regenerate the JSON.

### Conventions

- Do the data shaping (joins, durations, labels, grid filling) in SQL and keep
  the specs to marks, encodings, and interaction. Reuse the shared views and
  macros; add new shared ones to `queries/shared/views.sql`.
- Standalone charts: name the query file and spec file after the chart:
  `queries/foo.sql` ↔ `src/charts/foo-spec.ts` ↔ container `#vis-foo`.
- Each spec file starts with a comment explaining what the chart shows and
  which query feeds it.
- Specs use `"width": "container"` with `autosize: fit-x` unless the chart
  needs fixed cell sizes (e.g. the calendar uses `step` sizing).
- Course colors live in `src/constants/course-colors.ts`, and stripe patterns
  for class overlays in `src/styles/course-patterns.ts`. Reuse them.
- Leg colors: To campus `#2563eb`, To home `#dc2626`.
- Sequential scales use one hue, light → dark (blue ramp
  `#cce3fd → #0e3d7e`). Mark missing data explicitly (gray `#ebedf0`)
  instead of leaving a gap.
- The author avoids line charts and interpolation, since collection days are
  irregular. Prefer discrete marks (dots, bars, rects).
- Font: ABC Areal Mono (`src/assets/fonts`), forced on all text, chart text
  included, in `src/style.css`. Vega measures text in its own configured
  font, so pass the same font in the embed `config` and wait for
  `document.fonts.load` before embedding, or axis labels get clipped (the
  explorer does this; older pages don't yet).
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

## Commute explorer (Assignment 4, `index.html`)

One page of coordinated views over one shared state. Separate dashboard
charts (heatmap, downtime, time away, etc.) were replaced by it; they're in
git history before this change (e.g. commit `ee9742e`).

- **Data:** `queries/days.sql` has one row per weekday cell (with
  `has_data`), holding every per-day measure, the first class, and the
  outbound/return route. Plus `vehicle-sequence.json` (rides, for the
  details panel) and `class-overlay.json` (timeline overlay).
- **State:** `src/explorer/store.ts` holds metric, weekdays, compare groups,
  date range (timestamps), route filter, and selected day. It's mirrored in
  the URL hash (`src/explorer/url-state.ts`), so every view can be linked.
- **Derivation:** `src/explorer/derive.ts` turns state + data into each
  view's rows. **All filtering lives here**, so views can't disagree. Rows
  carry `visible` and `selected` flags; specs only style by them.
- **Rendering:** `src/pages/dashboard.ts` embeds each spec once, then on every
  state change pushes rows into the specs' named datasets
  (`view.data(...)`) in a serialized render queue. Clicks are read with
  `view.addEventListener('click', …)` on each mark's datum: a `day` selects
  a day, a `kind: 'route-band'` row toggles the route filter. The brush is
  read from the `range` selection signal.
- **Highlight, don't hide:** overview views (calendar, distribution, routes)
  fade filtered-out days; only the timeline (a detail view) hides them.
- The calendar's color scale type differs for downtime (diverging around
  0) and durations (sequential); Vega-Lite can't switch scale type at
  runtime, so the page re-embeds the calendar when that changes.

| View | Spec (`src/charts/explorer/`) | Interaction | Question |
|---|---|---|---|
| Controls: measure, weekday chips, compare groups, active filter chips, reset | `src/explorer/controls.ts` | filter, dynamic measure | all |
| Date range strip | `date-range-spec.ts` | brush filters every view | Q3 |
| Calendar heatmap (weekday × week, tinted by measure) | `calendar-spec.ts` | click selects day | Q3 |
| Measure by weekday / by group (strip plot, medians) + compare summary | `distribution-spec.ts` | click selects day; compare mode | Q1, Q3, Q4 |
| Leg duration by route | `routes-spec.ts` | click row filters by route; click dot selects day | Q2 |
| Selected day details (times, rides, downtime, vs. weekday median) | `src/explorer/details.ts` | details on demand | all |
| Commute timeline (Gantt + class overlay) | `timeline-spec.ts` | click selects day | Q1, Q4 |

## Other charts

| Chart | Page | Query | Question |
|---|---|---|---|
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
