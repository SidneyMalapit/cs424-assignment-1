# process and documentation

Before implementing more features into the visualizations, I
thought it might be a good idea to rewrite the web app. I'm not
satisfied with the way it stands currently — it will continue to
use Vega-Lite for visualizations, but one feature I thought about
implementing was specifying SQL queries which retrieve the data
necessary for a certain visualization. In essence,

1. define an SQL query
2. use the query's results for data that Vega-Lite can read from
3. specify the marks and channels through Vega-Lite

The queries will only run once on prebuild.

## T1: Interaction

In implementing interaction, I chose to build off one of the
exploratory visualizations, the commute duration bar chart. The
static version of the visualization(s) splits the full chart by
weekday (Monday, Tuesday, Wednesday...) into multiple bar
charts, while the interactive version allows the user to choose
which weekday they want to focus on, and shows it in one bar
chart.

The interactive version appeared to be useful for direct
comparison between charts, but filtering by weekday seemed
slightly restrictive. The static version allows for the user to
see each chart at once.

## T2: Evaluation design

**Evaluation question:** Does filtering the commute duration chart
by weekday help people analyze my commutes, compared to seeing
every weekday at once as small multiples?

The two conditions are the two versions from T1, served from the
app's study page (`app/study.html`):

- **Static:** `study.html?condition=static`, one bar chart panel
  per weekday, no interaction
- **Interactive:** `study.html?condition=interactive`, one bar
  chart with a weekday filter (starts on "All days")

Both use a frozen snapshot of my data (`app/data/study/`, 40 days,
taken 2026-12-10), with the same bar colors and widths, panel
height, and a fixed 0–180 minute y axis. Tooltips are off in both,
so the weekday filter is the only difference.

**Hypotheses:** I'm splitting tasks into two kinds, since the
filter should affect them differently:

- **H1:** For tasks within a single weekday, there will be no
  meaningful difference in accuracy or time. Once filtered, the
  interactive chart is the same panel the static version already
  shows.
- **H2:** For tasks comparing two weekdays, the static version will
  be faster with similar accuracy. Both panels are visible at once,
  while the filter makes the participant switch weekdays and
  remember values in between (this is what felt restrictive in T1).

### Tasks

Two analytical tasks, each with two variants. The variants test the
same ability on different weekdays, so answers from the first
condition can't be reused in the second. Friday has only one day
and is left out of the tasks.

| Task | Variant 1 | Variant 2 |
|---|---|---|
| **A: Largest difference within a weekday** | Which **Monday** had the largest difference between the trip to campus and the trip home? | Which **Thursday** had the largest difference between the trip to campus and the trip home? |
| **B: Compare spread across two weekdays** | Which weekday had a wider range of **trip home** times (longest minus shortest): **Monday or Tuesday**? | Which weekday had a wider range of **trip to campus** times (longest minus shortest): **Wednesday or Thursday**? |

Expected answers (from the snapshot):

| Question | Answer | Margin |
|---|---|---|
| A1 | Mon, Sep 28 (56 vs. 112 min, difference 56) | next largest is Nov 9 (difference 47) |
| A2 | Thu, Oct 8 (128 vs. 88 min, difference 40) | next largest is Oct 1 and Oct 22 (difference 31) |
| B1 | Tuesday (range 68–146 = 78 min) | Monday's range is 67–116 = 49 min |
| B2 | Thursday (range 59–128 = 69 min) | Wednesday's range is 60–109 = 49 min |

I picked these so no answer is a near-tie. The winning answer leads
by at least 9 minutes (about 7px on the chart) in task A and at
least 20 minutes in task B. Both task A variants have the same
9-minute margin, so they should be about equally hard. Task B
requires comparing values across two weekdays; task A requires
comparing pairs of bars across a whole weekday.

### Counterbalancing

Two things are balanced: which condition comes first, and which
variant set each condition gets. Set 1 = {A1, B1}, set 2 = {A2, B2}.
That gives four groups:

| Group | First condition (set) | Second condition (set) |
|---|---|---|
| G1 | Static (set 1) | Interactive (set 2) |
| G2 | Static (set 2) | Interactive (set 1) |
| G3 | Interactive (set 1) | Static (set 2) |
| G4 | Interactive (set 2) | Static (set 1) |

I'm aiming for 12 participants, assigned in order of arrival: P01 →
G1, P02 → G2, P03 → G3, P04 → G4, P05 → G1, and so on, which gives
3 per group. Within a condition, task A always comes before task B.

### Procedure

1. **Setup:** same laptop, browser (Chrome, full screen), and room
   for every participant. I sit beside them and run the timer.
2. **Introduction** (read from a script): "This chart shows my
   commutes to and from campus. Each pair of bars is one day: blue
   is the trip to campus and red is the trip home, in minutes.
   You'll answer four questions. Answer as accurately and as quickly
   as you can, and say your answer out loud. Your first answer is
   final. I can't help during the questions."
3. **Practice** (not recorded), before each condition: "How long
   was the trip home on Friday, September 18?" (91 min). In the
   interactive condition, I show the weekday buttons first, and the
   participant uses them for the practice question.
4. **Questions:** I reload the page before each question so the
   interactive chart always starts on "All days". The question is
   shown on a printed card. The timer starts when the card is shown
   and stops when the participant says their answer.
5. **After each question:** the participant rates their confidence
   from 1 (guessing) to 5 (certain).
6. **After both conditions:** which version they preferred and why,
   and how familiar they are with charts (1–5).
