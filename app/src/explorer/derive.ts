// Turns the shared state plus the loaded data into the rows each view draws.
// All filtering happens here, so every view applies exactly the same rules.
//
// Overview views (calendar, distribution, routes) keep filtered-out days in
// place but faded, so context isn't lost; the timeline, a detail view, shows
// only the days that pass the filters.
import type { ClassMeeting, DayRow, ExplorerState, Leg, Weekday } from './types'

export type Group = 'Group A' | 'Group B'

export const median = (values: number[]): number | null => {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

// Local midnight of a "YYYY-MM-DD" day, as a timestamp (matches how the
// date range brush's temporal scale places days)
export const dayNum = (day: string) => Date.parse(`${day}T00:00:00`)

const inDateRange = (d: DayRow, range: ExplorerState['dateRange']) =>
  range === null || (dayNum(d.day) >= range[0] && dayNum(d.day) <= range[1])

const routeOf = (d: DayRow, leg: Leg) => (leg === 'To campus' ? d.outbound_route : d.return_route)

const matchesRoute = (d: DayRow, route: ExplorerState['route']) =>
  route === null || routeOf(d, route.leg) === route.route

export const groupOf = (d: DayRow, s: ExplorerState): Group | null =>
  s.groupA.includes(d.weekday) ? 'Group A' : s.groupB.includes(d.weekday) ? 'Group B' : null

// Passes the date range and route filters (shared by both modes)
const passesSharedFilters = (d: DayRow, s: ExplorerState) =>
  d.has_data && inDateRange(d, s.dateRange) && matchesRoute(d, s.route)

export const isVisible = (d: DayRow, s: ExplorerState) =>
  passesSharedFilters(d, s) && (s.compare ? groupOf(d, s) !== null : s.weekdays.includes(d.weekday))

export const visibleDays = (days: DayRow[], s: ExplorerState) => days.filter((d) => isVisible(d, s))

// Calendar: every weekday cell, valued by the chosen metric
export const calendarRows = (days: DayRow[], s: ExplorerState) =>
  days.map((d) => ({
    day: d.day,
    full_date: d.full_date,
    weekday: d.weekday,
    week_start: d.week_start,
    week_label: d.week_label,
    has_data: d.has_data,
    value: d[s.metric],
    note: !d.has_data ? 'No commute recorded' : d[s.metric] === null ? 'No class that day' : null,
    visible: isVisible(d, s),
    selected: d.day === s.selectedDay
  }))

// Distribution: one dot per commute day, in a row per weekday (normal mode)
// or per group (compare mode). In compare mode, days in neither group are
// left out, since they aren't part of the comparison.
export const distributionRows = (days: DayRow[], s: ExplorerState) =>
  days
    .filter((d) => d.has_data && d[s.metric] !== null && (!s.compare || groupOf(d, s) !== null))
    .map((d) => {
      const group = groupOf(d, s)
      return {
        day: d.day,
        full_date: d.full_date,
        row: s.compare ? `${group} (${(group === 'Group A' ? s.groupA : s.groupB).join(', ')})` : d.weekday,
        row_order: s.compare ? (group === 'Group A' ? 0 : 1) : d.weekday_num,
        value: d[s.metric] as number,
        visible: isVisible(d, s),
        selected: d.day === s.selectedDay
      }
    })

// Routes: one dot per commute leg, in a row per sequence of lines ridden.
// Row labels and order come from all days so they don't jump as filters
// change.
export function routeRows(days: DayRow[], s: ExplorerState) {
  const legs = days
    .filter((d) => d.has_data)
    .flatMap((d) =>
      (['To campus', 'To home'] as const)
        .filter((leg) => routeOf(d, leg) !== null)
        .map((leg) => ({
          day: d.day,
          full_date: d.full_date,
          leg,
          route: routeOf(d, leg) as string,
          duration_min: (leg === 'To campus' ? d.to_campus_min : d.to_home_min) as number,
          visible: isVisible(d, s),
          selected: d.day === s.selectedDay
        }))
    )

  const byRoute = new Map<string, number[]>()
  for (const l of legs) {
    const key = `${l.leg}|${l.route}`
    byRoute.set(key, [...(byRoute.get(key) ?? []), l.duration_min])
  }

  const meta = (leg: Leg, route: string) => {
    const durations = byRoute.get(`${leg}|${route}`) ?? []
    return {
      route_label: `${route} (${durations.length})`,
      // Group by leg, then order by median duration
      route_sort: (leg === 'To campus' ? 0 : 1000) + (median(durations) ?? 0)
    }
  }

  const dots = legs.map((l) => ({ ...l, ...meta(l.leg, l.route) }))

  // One clickable band per route row, for filtering by route
  const bands = [...byRoute.keys()].map((key) => {
    const [leg, route] = key.split('|') as [Leg, string]
    return {
      kind: 'route-band',
      leg,
      route,
      ...meta(leg, route),
      active: s.route?.leg === leg && s.route?.route === route
    }
  })

  return { dots, bands }
}

// Timeline: the two legs of each visible day, plus that day's classes
export function timelineRows(days: DayRow[], classes: ClassMeeting[], s: ExplorerState) {
  const shown = visibleDays(days, s)
  const shownDays = new Set(shown.map((d) => d.day))

  const intervals = shown.flatMap((d) => [
    {
      day: d.day,
      day_num: dayNum(d.day),
      formatted_date: d.formatted_date,
      full_date: d.full_date,
      leg: 'To campus',
      start_min: d.leave_home_min,
      end_min: d.arrive_school_min,
      depart_time: d.leave_home,
      arrive_time: d.arrive_school,
      selected: d.day === s.selectedDay
    },
    {
      day: d.day,
      day_num: dayNum(d.day),
      formatted_date: d.formatted_date,
      full_date: d.full_date,
      leg: 'To home',
      start_min: d.leave_school_min,
      end_min: d.arrive_home_min,
      depart_time: d.leave_school,
      arrive_time: d.arrive_home,
      selected: d.day === s.selectedDay
    }
  ])

  const classRows = classes
    .filter((c) => shownDays.has(c.day))
    .map((c) => ({ ...c, day_num: dayNum(c.day) }))

  return { intervals, classes: classRows }
}

export interface GroupStats {
  label: string
  weekdays: Weekday[]
  n: number
  median: number | null
  min: number | null
  max: number | null
}

// Compare mode summary: the chosen metric for each group's visible days
export function compareStats(days: DayRow[], s: ExplorerState): [GroupStats, GroupStats] {
  const stats = (label: Group, weekdays: Weekday[]): GroupStats => {
    const values = days
      .filter((d) => isVisible(d, s) && groupOf(d, s) === label && d[s.metric] !== null)
      .map((d) => d[s.metric] as number)
    return {
      label,
      weekdays,
      n: values.length,
      median: median(values),
      min: values.length ? Math.min(...values) : null,
      max: values.length ? Math.max(...values) : null
    }
  }
  return [stats('Group A', s.groupA), stats('Group B', s.groupB)]
}

// Median of the chosen metric for one weekday over all commute days, for
// putting a selected day in context
export const weekdayMedian = (days: DayRow[], weekday: Weekday, metric: ExplorerState['metric']) =>
  median(
    days
      .filter((d) => d.has_data && d.weekday === weekday && d[metric] !== null)
      .map((d) => d[metric] as number)
  )
