// Keeps the explorer's state in the URL hash, so any view can be shared or
// bookmarked (e.g. to link the exact view behind a finding), e.g.
//   #metric=downtime_min&weekdays=Tue,Thu&from=2026-10-01&to=2026-10-31&day=2026-10-08
// Only values that differ from the initial state are written.
import { dayNum } from './derive'
import { initialState } from './store'
import { METRICS, WEEKDAYS, type ExplorerState, type Leg, type Metric, type Weekday } from './types'

const toDay = (t: Date) =>
  `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`

const DAY_MS = 24 * 60 * 60 * 1000

// First and last whole days inside the brush's [start, end] timestamps
const rangeToDays = ([start, end]: [number, number]) => {
  const first = new Date(start)
  if (dayNum(toDay(first)) < start) first.setTime(dayNum(toDay(new Date(start + DAY_MS))))
  return [toDay(first), toDay(new Date(end))] as const
}

const parseWeekdays = (value: string | null): Weekday[] | null => {
  if (value === null) return null
  const list = WEEKDAYS.filter((w) => value.split(',').includes(w))
  return list.length > 0 ? list : null
}

const sameList = (a: readonly string[], b: readonly string[]) => a.join() === b.join()

export function encodeState(s: ExplorerState): string {
  const p = new URLSearchParams()
  if (s.metric !== initialState.metric) p.set('metric', s.metric)
  if (!sameList(s.weekdays, initialState.weekdays)) p.set('weekdays', s.weekdays.join(','))
  if (s.compare) p.set('compare', '1')
  if (!sameList(s.groupA, initialState.groupA)) p.set('a', s.groupA.join(','))
  if (!sameList(s.groupB, initialState.groupB)) p.set('b', s.groupB.join(','))
  if (s.dateRange) {
    const [from, to] = rangeToDays(s.dateRange)
    p.set('from', from)
    p.set('to', to)
  }
  if (s.route) p.set('route', `${s.route.leg}|${s.route.route}`)
  if (s.selectedDay) p.set('day', s.selectedDay)
  return p.toString()
}

export function decodeState(hash: string): ExplorerState {
  const p = new URLSearchParams(hash.replace(/^#/, ''))
  const s: ExplorerState = { ...initialState }

  const metric = p.get('metric')
  if (metric && metric in METRICS) s.metric = metric as Metric
  s.weekdays = parseWeekdays(p.get('weekdays')) ?? s.weekdays
  s.compare = p.get('compare') === '1'
  const a = parseWeekdays(p.get('a'))
  const b = parseWeekdays(p.get('b'))
  if (a && b && !a.some((w) => b.includes(w))) {
    s.groupA = a
    s.groupB = b
  }

  const from = p.get('from')
  const to = p.get('to')
  if (from && to && !Number.isNaN(dayNum(from)) && !Number.isNaN(dayNum(to))) {
    s.dateRange = [dayNum(from), dayNum(to)]
  }

  const route = p.get('route')
  if (route?.includes('|')) {
    const [leg, ...rest] = route.split('|')
    if (leg === 'To campus' || leg === 'To home') s.route = { leg: leg as Leg, route: rest.join('|') }
  }

  const day = p.get('day')
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) s.selectedDay = day
  return s
}
