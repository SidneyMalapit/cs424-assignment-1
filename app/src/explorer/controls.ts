// The explorer's control bar: metric, weekday filter (or compare groups),
// the active route and date range filters, a reset button, and a count of
// the days shown. Built once; update() syncs it to the state.
import type { Store } from './store'
import { initialState } from './store'
import { METRICS, WEEKDAYS, type ExplorerState, type Metric, type Weekday } from './types'

const WEEKDAY_NAMES: Record<Weekday, string> = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday'
}

const formatDate = (t: number) =>
  new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

function chipRow(label: string, onClick: (w: Weekday) => void) {
  const row = document.createElement('div')
  row.className = 'chip-row'
  const name = document.createElement('span')
  name.className = 'control-label'
  name.textContent = label
  row.append(name)
  const chips = new Map<Weekday, HTMLButtonElement>()
  for (const w of WEEKDAYS) {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.className = 'chip'
    chip.textContent = w
    chip.title = WEEKDAY_NAMES[w]
    chip.addEventListener('click', () => onClick(w))
    row.append(chip)
    chips.set(w, chip)
  }
  return { row, chips }
}

const toggle = (list: Weekday[], w: Weekday) =>
  list.includes(w) ? list.filter((x) => x !== w) : WEEKDAYS.filter((x) => x === w || list.includes(x))

export function createControls(
  root: HTMLElement,
  store: Store,
  options: { clearDateRange: () => void; countVisible: (s: ExplorerState) => number; total: number }
) {
  // Metric
  const metricLabel = document.createElement('label')
  metricLabel.className = 'control'
  metricLabel.innerHTML = '<span class="control-label">Measure</span>'
  const metric = document.createElement('select')
  for (const [value, { label }] of Object.entries(METRICS)) {
    metric.add(new Option(label, value))
  }
  metric.addEventListener('change', () => store.set({ metric: metric.value as Metric }))
  metricLabel.append(metric)

  // Weekday filter (normal mode). At least one weekday stays selected.
  const weekdays = chipRow('Weekdays', (w) => {
    const next = toggle(store.get().weekdays, w)
    if (next.length > 0) store.set({ weekdays: next })
  })

  // Compare mode: two disjoint groups. Adding a weekday to one group takes
  // it out of the other; each group keeps at least one weekday.
  const compareLabel = document.createElement('label')
  compareLabel.className = 'control'
  const compare = document.createElement('input')
  compare.type = 'checkbox'
  compare.addEventListener('change', () => store.set({ compare: compare.checked }))
  compareLabel.append(compare, ' Compare two groups of weekdays')

  const setGroup = (group: 'groupA' | 'groupB', w: Weekday) => {
    const s = store.get()
    const other = group === 'groupA' ? 'groupB' : 'groupA'
    const next = toggle(s[group], w)
    const otherNext = s[other].filter((x) => x !== w)
    if (next.length > 0 && otherNext.length > 0) store.set({ [group]: next, [other]: otherNext })
  }
  const groupA = chipRow('Group A', (w) => setGroup('groupA', w))
  const groupB = chipRow('Group B', (w) => setGroup('groupB', w))
  const groups = document.createElement('div')
  groups.className = 'compare-groups'
  groups.append(groupA.row, groupB.row)

  // Active filters, each clearable
  const filters = document.createElement('div')
  filters.className = 'active-filters'

  const routeChip = document.createElement('button')
  routeChip.type = 'button'
  routeChip.className = 'chip chip-filter'
  routeChip.addEventListener('click', () => store.set({ route: null }))

  const dateChip = document.createElement('button')
  dateChip.type = 'button'
  dateChip.className = 'chip chip-filter'
  dateChip.addEventListener('click', options.clearDateRange)

  const reset = document.createElement('button')
  reset.type = 'button'
  reset.className = 'reset'
  reset.textContent = 'Reset filters'
  reset.addEventListener('click', () => {
    options.clearDateRange()
    store.set({ ...initialState, metric: store.get().metric })
  })

  const status = document.createElement('span')
  status.className = 'status'

  filters.append(routeChip, dateChip, reset, status)

  const top = document.createElement('div')
  top.className = 'controls-row'
  top.append(metricLabel, weekdays.row, compareLabel)
  root.prepend(top, groups, filters)

  return function update(s: ExplorerState) {
    metric.value = s.metric
    compare.checked = s.compare
    weekdays.row.hidden = s.compare
    groups.hidden = !s.compare
    for (const [w, chip] of weekdays.chips) chip.setAttribute('aria-pressed', String(s.weekdays.includes(w)))
    for (const [w, chip] of groupA.chips) chip.setAttribute('aria-pressed', String(s.groupA.includes(w)))
    for (const [w, chip] of groupB.chips) chip.setAttribute('aria-pressed', String(s.groupB.includes(w)))

    routeChip.hidden = s.route === null
    routeChip.textContent = s.route ? `Route: ${s.route.leg.toLowerCase()} via ${s.route.route} ✕` : ''

    dateChip.hidden = s.dateRange === null
    dateChip.textContent = s.dateRange
      ? `Dates: ${formatDate(s.dateRange[0])} – ${formatDate(s.dateRange[1])} ✕`
      : ''

    status.textContent = `Showing ${options.countVisible(s)} of ${options.total} commute days`
  }
}
