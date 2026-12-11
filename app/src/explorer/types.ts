// Types shared by the commute explorer (the dashboard page).

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'

export const WEEKDAYS: readonly Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export type Leg = 'To campus' | 'To home'

// One row of queries/days.sql: one weekday cell, with or without a commute
export interface DayRow {
  day: string
  formatted_date: string
  full_date: string
  weekday: Weekday
  weekday_num: number
  week_start: string
  week_label: string
  has_data: boolean
  leave_home: string | null
  arrive_school: string | null
  leave_school: string | null
  arrive_home: string | null
  leave_home_min: number | null
  arrive_school_min: number | null
  leave_school_min: number | null
  arrive_home_min: number | null
  to_campus_min: number | null
  to_home_min: number | null
  total_min: number | null
  time_away_min: number | null
  first_course: string | null
  first_class_time: string | null
  downtime_min: number | null
  outbound_route: string | null
  return_route: string | null
}

// One row of queries/vehicle-sequence.sql: one vehicle ridden
export interface Ride {
  day: string
  ride_order: number
  line: string
  direction: 'Outbound' | 'Return'
  destination: string | null
  model_number: string | null
  route_modifier: string | null
}

// One row of queries/class-overlay.sql: one class meeting on a commute day
export interface ClassMeeting {
  day: string
  formatted_date: string
  course: string
  start_min: number
  end_min: number
  start_time: string
  end_time: string
}

// What the calendar and the distribution view measure
export type Metric = 'total_min' | 'to_campus_min' | 'to_home_min' | 'time_away_min' | 'downtime_min'

export const METRICS: Record<Metric, { label: string; short: string }> = {
  total_min: { label: 'Total commute (to campus + to home)', short: 'Total commute' },
  to_campus_min: { label: 'Trip to campus', short: 'To campus' },
  to_home_min: { label: 'Trip home', short: 'To home' },
  time_away_min: { label: 'Time away from home', short: 'Time away' },
  downtime_min: { label: 'Downtime before first class (negative = late)', short: 'Downtime' }
}

// A route filter: the sequence of lines ridden on one leg
export interface RouteFilter {
  leg: Leg
  route: string
}

export interface ExplorerState {
  metric: Metric
  // Normal mode: which weekdays are shown
  weekdays: Weekday[]
  // Compare mode: two disjoint groups of weekdays, compared side by side
  compare: boolean
  groupA: Weekday[]
  groupB: Weekday[]
  // Bounds from the date range brush as timestamps (local midnight of each
  // day falls inside or outside them), or null for no date filter
  dateRange: [number, number] | null
  route: RouteFilter | null
  selectedDay: string | null
}
