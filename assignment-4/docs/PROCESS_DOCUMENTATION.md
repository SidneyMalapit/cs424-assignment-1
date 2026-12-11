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

## T2: Findings

All numbers below come from the 40 commute days I collected
(Sep 16 – Nov 24), through the same per-day data the explorer uses
(`app/queries/days.sql`). Each finding links to the explorer view
behind it; the links work with `npm run dev` running.

### Finding 1: When I'm late to class, it's because I left home late, not because the trip was slow (Q4)

**Question:** How much downtime do I usually have before my first
class, and what makes me late when I don't have any?

**Process:** I set the measure to downtime
([`/#metric=downtime_min`](http://localhost:5173/#metric=downtime_min)).
Late days show up as red cells in the calendar and as dots left of
the zero line in the weekday plot. Clicking each one opened its
details, where I compared when I left home with how long the trip
took. Then I filtered to Tuesdays and Thursdays, the days with a
9:30 class.

**Finding:** I arrived after my first class started on **8 of 39**
class days. Five of them were 9:30 Tuesday/Thursday classes (four
were Thursdays). On those days, when I left home matters much more
than the trip itself:

| Tue/Thu, leaving home… | Days | Late | Median downtime | Median trip |
|---|---|---|---|---|
| by 8:15 | 17 | 2 (by 6 and 11 min) | 39 min early | 64 min |
| after 8:15 | 3 | 3 (by 89–144 min) | 103 min late | 87 min |

The two small late arrivals were both slow trips (89 and 99 min,
against a typical 64). The three large ones were late departures:
two of those trips took an ordinary 75 and 87 minutes. The clearest
case is Monday, Nov 23, when I left home at 11:30, after my 11:00
class had already started.

![Downtime measure, Nov 23 selected](./img/finding1-downtime.png)

**Interpretation and limitations:** Lateness comes in two kinds:
a few minutes from a slow trip, and an hour or more from leaving
late. Leaving by about 8:15 on Tue/Thu almost always gets me there
with time to spare. The data can't tell why I left late: some of
those days I may have meant to miss the lecture, or a class may have
been cancelled, and neither is recorded. Downtime is also measured
against the scheduled start time, not when class actually started.

### Finding 2: No weekday is slower than the others, but Tuesdays vary the most, mostly on the trip home (Q3)

**Question:** Are certain days more prone to variation in my
commute?

**Process:** In compare mode
([`/#compare=1`](http://localhost:5173/#compare=1)), I compared my
two class schedules (Tue + Thu vs. Mon + Wed) using the summary
under the weekday plot. Then I looked at the spread of each
weekday's row in the weekday plot, and switched the measure between
the trip to campus and the trip home
([`/#metric=to_home_min`](http://localhost:5173/#metric=to_home_min))
to see which leg the variation comes from. Clicking the darkest
calendar cells showed what the outlier days had in common.

**Finding:** Typical commutes are almost the same every weekday, so
no day is reliably slower. The two schedules differ by only 5
minutes in median total commute (155 vs. 160 min). What differs is
how much the days vary:

| Weekday | Days | Median total | Range | Interquartile range |
|---|---|---|---|---|
| Mon | 9 | 162 min | 135–185 | 28 min |
| Tue | 10 | 160.5 min | 125–218 | 38.5 min |
| Wed | 10 | 156 min | 134–246 | 23.75 min |
| Thu | 10 | 150.5 min | 131–216 | 16 min |

Tuesdays vary the most from day to day. Wednesday has the widest
range, but only because of two extreme days (Sep 30 and Nov 18).
Without them, its interquartile range is 16.75 min, as tight as
Thursday's. So Wednesdays are usually consistent, with rare
very bad days, while Tuesdays vary constantly.

Most of the variation comes from the trip home: its standard
deviation is 22.8 min, against 15.7 min for the trip to campus. The
three longest trips home (175, 146, and 133 min) all left campus in
the afternoon, between 14:21 and 15:59.

![Trip home measure, Nov 18 selected](./img/finding2-trip-home.png)

This also confirms an observation from Assignment 2, where the trip
to campus was longer than the trip home on 7 of 26 days (27%). With
40 days, it's 11 of 40 (28%), so the pattern held up.

**Interpretation:** Tuesdays end up being the most variable in
terms of the time it takes for me to get back home. While my
class schedule lists a class that lasts until 6:40 pm, the
instructor usually ends the class before the true ending time,
sometimes up to 3 hours before class end. On Tuesdays, the
instructor usually kept our class until late, usually after 5:30
pm. This matters since the bus which takes me straight from
Jefferson Park to my house (the PACE 226) has its last northbound
trip around 6:20 pm. If that bus is not available, I'd have to
take two buses back to my house, but I instead ride a bus north
(either the PACE Pulse Milwaukee or CTA 85A) and wait for
someone to pick me up and bring me home.

### Finding 3: Which way I go home depends on when I leave, and only the 85A is reliably slower (Q2)

**Question:** Which routes end up taking the longest?

**Process:** In the route plot, I clicked each route home to filter
every view to the days I took it, e.g. the 85A
([link](http://localhost:5173/#route=To+home%7CBlue+Line+%E2%86%92+85A)),
and read when I left campus from the timeline.

**Finding:** My route home is decided by the time I leave. Every
time I left campus at 18:00 or later (8 days), I took the 100, 270,
or 85A, and never the 226. Before 18:00, I almost always took the
226. The evening routes aren't slower, though:

| Route home | Days | Median | Range | Left campus |
|---|---|---|---|---|
| Blue Line → 226 | 27 | 79 min | 65–175 | 13:51–17:36 |
| Blue Line → 100 | 4 | 78.5 min | 68–86 | 18:15–19:14 |
| Blue Line → 270 | 3 | 79 min | 72–94 | 18:00–19:03 |
| Blue Line → 85A | 3 | 112 min | 98–116 | 16:06–18:34 |
| Blue Line → 226 → 226 | 2 | 129 min | 112–146 | 15:40–15:59 |

The 85A is the only alternative that's consistently slower, by
about half an hour. The two days I rode two 226 buses in a row were
also slow. Those days were when I stopped by King Pho
(5414 W Devon Ave, Chicago, IL 60646) and boarded another 226 bus
back home after finishing.

![Filtered to days I took the 85A home](./img/finding3-route-85a.png)

**Interpretation and limitations:** If I'm leaving in the evening,
the 100 and the 270 are as good as my usual 226, and the 85A is the
one to avoid. But route and time of day are tied together: the 100
and 270 might be fast because evening traffic is lighter, not
because they're better routes, and with this data I can't separate
the two. The alternatives also have only 3–4 days each.

### Finding 4: My time away depends on my schedule and on how long I stay afterward (Q1)

**Question:** How long am I away from home on days I commute to
campus?

**Process:** I set the measure to time away from home
([`/#metric=time_away_min`](http://localhost:5173/#metric=time_away_min)),
then compared weekdays in the weekday plot. To see why Monday and
Wednesday looked alike, I filtered to those two days and compared
when the trip home (red) started with when classes end in the
timeline's class overlay.

**Finding:**

| Weekday | Median time away | Last class ends | When I usually leave campus |
|---|---|---|---|
| Tue | 11h 58m | 18:40 | about 15 min before it ends |
| Thu | 9h 40m | 15:40 | about 1h 20m after |
| Mon | 9h 12m | 18:40 | about 2h 15m before |
| Wed | 9h 08m | 12:15 | about 3h 45m after |

Tuesday is by far my longest day. Wednesday is the surprise: I have
one class, and it ends at 12:15, yet I'm away about as long as on
Monday, because I usually stay on campus almost four hours after
class. That matches what I expected in Assignment 1 about spending
time with friends after class. On Mondays, I usually leave well
before DES 420's scheduled 18:40 end.

![Time away, Mondays and Wednesdays, with the class overlay](./img/finding4-time-away.png)

**Interpretation and limitations:** My time away is driven as much
by what I choose to do after class as by the class schedule.
Wednesdays could be my shortest day if I went home after class. The
comparison uses scheduled class times, though, not when classes
actually ended (a long studio class may end early, which would
explain Mondays). The data also doesn't record what I did with the
extra time on campus.

### What the data couldn't answer: where on a route the time goes

I wanted to know which part of a slow trip makes it slow: the Blue
Line, the bus, or waiting to transfer. My timestamps only mark the
start and end of each leg (leave home, arrive at school, leave
school, arrive home), not each vehicle. So a 175-minute trip home
can't be split into its parts, which is also why Finding 3 compares
whole routes rather than lines. Recording a timestamp at every
transfer would fix this.

The data also can't explain outlier days (I didn't record delays or
weather), and it says almost nothing about Fridays, since I only
commuted on one.
