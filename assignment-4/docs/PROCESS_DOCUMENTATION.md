# process and documentation

## T1: Final visual analytics interface

The final interface is the **Commute Explorer**, which replaces the
dashboard page of the app. Instead of a grid of separate charts, it's
one page of views that all read from the same filters and the same
selected day, so changing anything in one view updates every other
view.

To run it:

```
cd app
npm install
npm run dev
```

then open the URL Vite prints (`http://localhost:5173/` by default).
`npm run dev` first runs the SQL queries in `app/queries/` with DuckDB
and writes their results to `app/public/data/`, which the charts load.

![Commute Explorer overview](./img/explorer-overview.png)

### Views

| View | What it shows | Question |
|---|---|---|
| **Controls bar** | Measure to show, weekday filter, compare mode, active filters, and how many days are shown | all |
| **Date strip** | One tick per commute day; drag across it to pick a date range | Q3 |
| **Calendar** | GitHub-style heatmap, weekday × week, tinted by the chosen measure | Q3 |
| **Measure by weekday** | One dot per day in a row per weekday, with a tick at each row's median | Q1, Q3, Q4 |
| **Leg duration by route** | One dot per commute leg, in a row per sequence of lines ridden, with medians | Q2 |
| **Selected day** | Everything recorded about one day: times, durations, rides, downtime before class, and how it compares to that weekday's median | all |
| **Commute timeline** | The Gantt-like chart from Assignment 1, with classes overlaid | Q1, Q4 |

The **measure selector** is what lets two views cover most of my
questions. It switches the calendar and the weekday plot between
total commute time, the trip to campus, the trip home, time away
from home (Q1), and downtime before the first class (Q4). For
downtime, the calendar switches to a red–blue scale centered on zero,
since a negative downtime means I arrived after class started.

### Coordinated interaction

All views share one state: the measure, the weekday filter (or the two
compare groups), the date range, the route filter, and the selected
day. The views are separate Vega-Lite charts, so they can't link
through Vega-Lite alone. Instead, a small store in TypeScript
(`app/src/explorer/store.ts`) holds the state. Whenever it changes,
the rows each chart draws are re-derived (`app/src/explorer/derive.ts`)
and pushed into the charts. All of the filtering happens in that one
module, so the views can never disagree about which days pass the
filters.

- **Filtering anywhere updates everything:** picking weekdays,
  dragging a date range, or clicking a route row filters every view
  at once.
- **Selecting a day links all views:** clicking a day in the
  calendar, the weekday plot, the route plot, or the timeline outlines
  it in the calendar, rings it in both dot plots, highlights its row
  in the timeline, and opens it in the selected-day panel.

![Filtered to Tuesdays and Thursdays in Oct 1 – Nov 15, measuring downtime, with Oct 8 selected](./img/explorer-filtered-downtime.png)

In the screenshot above, the explorer is filtered to Tuesdays and
Thursdays between Oct 1 and Nov 15 and measures downtime, with Thursday,
Oct 8 selected. Every view reflects the same 13 days. Oct 8 stands out
as a red cell in the calendar and the lowest dot on Thursdays, and the
panel shows why: I left home at 9:05 for a 9:30 class and arrived 103
minutes late.

### Analytical interactions

- **Filtering:** by weekday (any combination), date range (brush), and
  route (click a row in the route plot).
- **Selection and details on demand:** clicking a day opens the full
  record of that day, including which buses and trains I took.
- **Dynamic measure:** the measure selector changes what the calendar
  and the weekday plot encode.
- **Comparison:** compare mode, described below.

The state is also kept in the URL, e.g.
`/#metric=downtime_min&weekdays=Tue,Thu&from=2026-10-01&to=2026-11-15&day=2026-10-08`,
so any view can be bookmarked or linked. I use this to link the exact
view behind each finding in T2.

### New functionality: compare mode

Compare mode is the main capability that goes beyond Assignment 3. It
splits the weekdays into two groups (e.g. Tue + Thu vs. Mon + Wed,
which roughly matches my two class schedules). The weekday plot then
shows the two groups side by side with their medians. Below it, a
summary gives each group's number of days, median, and range, plus
the difference between the medians. Date range and route filters
still apply, so I can ask, for example, how the two schedules compare
only on days I took the 226 home.

![Compare mode: Tue + Thu vs. Mon + Wed, on days I took the 226 home](./img/explorer-compare-route.png)

Coordinated views are also new: in Assignment 3, the interactive
chart's filter only affected that one chart.

### Integration decisions

- **Fewer charts, one measure selector.** The old dashboard had seven
  charts, several showing the same days measured differently
  (downtime, time away, total commute). The measure selector folds
  them into the calendar and the weekday plot.
- **The selected-day panel replaces the vehicle sequence chart** as
  the place to see which vehicles I rode. The standalone course
  schedule chart was dropped too, since the timeline's class overlay
  shows the same information on the days it matters. Both old charts
  are still on the exploratory page or in git history.
- **Overview vs. detail.** The calendar, weekday plot, and route plot
  are overviews, so they fade filtered-out days instead of removing
  them (see below). The timeline is a detail view, so it shows only
  the days that pass the filters, which keeps it short enough to read.

### Evaluation-driven refinement

The Assignment 3 user study wasn't carried out, so there are no
participant results to draw on. The two refinements below come from
what I observed while building the static and interactive versions
(Assignment 3, T1) and from the reasoning behind my evaluation design
(Assignment 3, T2), not from measured performance.

**1. Several weekdays at once, plus compare mode, instead of a
single-weekday filter.** In Assignment 3, the interactive version
showed one weekday (or all days) at a time. While building it, I
noted that filtering by weekday felt restrictive, and my hypothesis
H2 predicted that comparing two weekdays would be slower with the
filter than with small multiples, because you have to switch views
and remember values in between. The explorer's weekday filter accepts
any combination, and compare mode puts two groups of weekdays side by
side with their summary numbers, so a comparison never requires
switching back and forth.

| Before (Assignment 3) | After |
|---|---|
| ![A3 interactive version: one weekday at a time](./img/a3-interactive-filter.png) | ![Compare mode](./img/explorer-compare-route.png) |

**2. Fade filtered-out days instead of hiding them.** The strength of
the static small multiples in Assignment 3 was that every weekday
stayed in view, while the filter removed everything else from the
chart. In the explorer's overview views, filtered-out days stay in
place but faded, so the filtered days can still be judged against the
rest of the semester (for example, whether a filtered week is typical
or unusual).

| Before (Assignment 3) | After |
|---|---|
| ![A3 static version: all weekdays visible as small multiples](./img/a3-static-small-multiples.png) | ![Filtered days stay visible, faded](./img/explorer-filtered-downtime.png) |

Without study results, I can't say whether these changes actually
make the analysis faster or more accurate. Running the Assignment 3
study as designed, or a similar one comparing the explorer to the old
single-filter chart, would be the way to test that.
