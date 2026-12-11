// Commute explorer (the dashboard page). Every view is a separate Vega-Lite
// chart, linked through one shared store (src/explorer/store.ts):
//
// - controls and the date range brush write filters to the store
// - clicking a day in any chart selects it; clicking a route row filters
//   by route
// - on every change, the rows each chart draws are re-derived from the
//   store (src/explorer/derive.ts) and pushed into the charts' named
//   datasets, so every view always applies the same filters
import '../style.css'
import embed from 'vega-embed'
import type { View } from 'vega'
import { calendarSpec, type CalendarScale } from '../charts/explorer/calendar-spec'
import { dateRangeSpec, DATE_RANGE_PARAM } from '../charts/explorer/date-range-spec'
import { distributionSpec } from '../charts/explorer/distribution-spec'
import { routesSpec } from '../charts/explorer/routes-spec'
import { timelineSpec } from '../charts/explorer/timeline-spec'
import { createControls } from '../explorer/controls'
import {
  calendarRows,
  compareStats,
  dayNum,
  distributionRows,
  routeRows,
  timelineRows,
  visibleDays
} from '../explorer/derive'
import { renderDetails } from '../explorer/details'
import { createStore } from '../explorer/store'
import { decodeState, encodeState } from '../explorer/url-state'
import { METRICS, type ClassMeeting, type DayRow, type ExplorerState, type Leg, type Ride } from '../explorer/types'
import { injectCoursePatterns } from '../styles/course-patterns'

const loadJson = async <T>(file: string): Promise<T> => (await fetch(`./data/${file}`)).json()

// Vega measures text to lay out axes, so it must measure in the same font the
// page draws in (style.css forces it on all chart text), or labels get clipped
const FONT = "'ABC Areal Mono Variable', 'Courier New', monospace"

const embedView = async (selector: string, spec: object) =>
  (await embed(selector, spec as any, { actions: false, config: { font: FONT } })).view

const scaleFor = (s: ExplorerState): CalendarScale =>
  s.metric === 'downtime_min' ? 'diverging' : 'sequential'

const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!

function renderCompareSummary(el: HTMLElement, days: DayRow[], s: ExplorerState) {
  el.hidden = !s.compare
  if (!s.compare) return
  const [a, b] = compareStats(days, s)
  const line = (g: typeof a) =>
    g.n === 0
      ? `<li><strong>${g.label}</strong> (${g.weekdays.join(', ')}): no days shown</li>`
      : `<li><strong>${g.label}</strong> (${g.weekdays.join(', ')}): ${g.n} days, median ${g.median} min, range ${g.min}–${g.max} min</li>`
  const diff =
    a.median !== null && b.median !== null
      ? `<li>Difference in medians (A − B): <strong>${a.median - b.median > 0 ? '+' : ''}${a.median - b.median} min</strong></li>`
      : ''
  el.innerHTML = `<ul>${line(a)}${line(b)}${diff}</ul>`
}

document.addEventListener('DOMContentLoaded', async () => {
  injectCoursePatterns()
  // Load the chart font before any chart measures text
  await document.fonts.load(`12px ${FONT}`)

  const [days, rides, classes] = await Promise.all([
    loadJson<DayRow[]>('days.json'),
    loadJson<Ride[]>('vehicle-sequence.json'),
    loadJson<ClassMeeting[]>('class-overlay.json')
  ])
  const commuteDays = days.filter((d) => d.has_data)
  const commuteDayIds = new Set(commuteDays.map((d) => d.day))

  // Start from the state in the URL, if any, and keep the URL in sync
  const startState = decodeState(window.location.hash)
  const store = createStore(startState)
  store.subscribe((s) => {
    const hash = encodeState(s)
    history.replaceState(null, '', hash ? `#${hash}` : window.location.pathname)
  })

  let calendarScale = scaleFor(startState)
  let calendar = await embedView('#vis-calendar', calendarSpec(calendarScale))
  const [distribution, routes, timeline, dateRange] = await Promise.all([
    embedView('#vis-distribution', distributionSpec),
    embedView('#vis-routes', routesSpec),
    embedView('#vis-timeline', timelineSpec),
    embedView('#vis-date-range', dateRangeSpec)
  ])

  // Date range brush: filled once, never refilled, so the brush stays put
  await dateRange
    .data('days', commuteDays.map((d) => ({ ...d, day_num: dayNum(d.day) })))
    .runAsync()
  dateRange.addSignalListener(DATE_RANGE_PARAM, (_name, value) => {
    const extent = value?.day_num as [number | Date, number | Date] | undefined
    store.set({ dateRange: extent ? [Number(extent[0]), Number(extent[1])] : null })
  })
  // A date range from the URL: draw the brush over it
  if (startState.dateRange) {
    const x = dateRange.scale('x')
    await dateRange.signal(`${DATE_RANGE_PARAM}_x`, startState.dateRange.map((t) => x(t))).runAsync()
  }
  const clearDateRange = () => {
    dateRange.signal(`${DATE_RANGE_PARAM}_x`, []).runAsync()
    store.set({ dateRange: null })
  }

  // Clicking: a commute day's mark selects it (click again to deselect); a route
  // row's band toggles the route filter
  const listenForClicks = (view: View) =>
    view.addEventListener('click', (_event, item) => {
      const datum = (item as { datum?: Record<string, unknown> } | null)?.datum
      if (!datum) return
      const s = store.get()
      if (datum.kind === 'route-band') {
        const leg = datum.leg as Leg
        const route = datum.route as string
        const active = s.route?.leg === leg && s.route.route === route
        store.set({ route: active ? null : { leg, route } })
      } else if (typeof datum.day === 'string' && commuteDayIds.has(datum.day)) {
        store.set({ selectedDay: s.selectedDay === datum.day ? null : datum.day })
      }
    })
  for (const view of [calendar, distribution, routes, timeline]) listenForClicks(view)

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') store.set({ selectedDay: null })
  })

  const updateControls = createControls($('#controls'), store, {
    clearDateRange,
    countVisible: (s) => visibleDays(days, s).length,
    total: commuteDays.length
  })

  async function render(s: ExplorerState) {
    // A scale can't change type at runtime, so swap the calendar's spec when
    // the metric switches between durations and downtime
    if (scaleFor(s) !== calendarScale) {
      calendarScale = scaleFor(s)
      calendar.finalize()
      calendar = await embedView('#vis-calendar', calendarSpec(calendarScale))
      listenForClicks(calendar)
    }

    const isDowntime = s.metric === 'downtime_min'
    const routeData = routeRows(days, s)
    const timelineData = timelineRows(days, classes, s)

    calendar.data('cells', calendarRows(days, s))
    distribution.data('dots', distributionRows(days, s)).signal('isDowntime', isDowntime)
    routes.data('dots', routeData.dots).data('bands', routeData.bands)
    timeline.data('intervals', timelineData.intervals).data('classes', timelineData.classes)
    await Promise.all([calendar, distribution, routes, timeline].map((v) => v.runAsync()))

    updateControls(s)
    for (const el of document.querySelectorAll<HTMLElement>('[data-metric-label]')) {
      el.textContent = METRICS[s.metric].short
    }
    $('#distribution-by').textContent = s.compare ? 'group' : 'weekday'
    renderCompareSummary($('#compare-summary'), days, s)
    renderDetails($('#day-details'), s, days, rides)
  }

  // Render changes one at a time, always from the latest state
  let queue = Promise.resolve()
  const scheduleRender = () => {
    queue = queue.then(() => render(store.get()))
  }
  store.subscribe(scheduleRender)
  scheduleRender()
})
