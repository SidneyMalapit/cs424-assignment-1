// The "Selected day" panel (details on demand): the full record of the day
// selected in any view, with the chosen measure compared to that weekday's
// median so the day can be judged against a typical one.
import { isVisible, weekdayMedian } from './derive'
import { METRICS, type DayRow, type ExplorerState, type Ride } from './types'

const esc = (value: unknown) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const hm = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`

const signed = (n: number, unit = 'min') => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)} ${unit}`

function rideLine(r: Ride) {
  const parts = [`<strong>${esc(r.line)}</strong>`]
  if (r.destination) parts.push(`toward ${esc(r.destination)}`)
  if (r.model_number) parts.push(`vehicle #${esc(r.model_number)}`)
  if (r.route_modifier) parts.push(`(${esc(r.route_modifier)})`)
  return `<li>${parts.join(' ')}</li>`
}

export function renderDetails(el: HTMLElement, s: ExplorerState, days: DayRow[], rides: Ride[]) {
  const d = days.find((x) => x.day === s.selectedDay && x.has_data)
  if (!d) {
    el.innerHTML = '<p class="details-empty">Click a day in any chart to see its details here.</p>'
    return
  }

  const dayRides = rides.filter((r) => r.day === d.day).sort((a, b) => a.ride_order - b.ride_order)
  const outbound = dayRides.filter((r) => r.direction === 'Outbound')
  const inbound = dayRides.filter((r) => r.direction === 'Return')

  const value = d[s.metric]
  const typical = weekdayMedian(days, d.weekday, s.metric)
  const comparison =
    value !== null && typical !== null
      ? `<p class="details-compare">${esc(METRICS[s.metric].short)}: <strong>${value} min</strong>,
         ${signed(Math.round(value - typical))} vs. the median ${esc(d.weekday)} (${typical} min)</p>`
      : ''

  const downtime =
    d.downtime_min === null
      ? 'No class'
      : d.downtime_min >= 0
        ? `${d.downtime_min} min before ${esc(d.first_course)} (${esc(d.first_class_time)})`
        : `<span class="late">${-d.downtime_min} min late</span> for ${esc(d.first_course)} (${esc(d.first_class_time)})`

  el.innerHTML = `
    <h3>${esc(d.full_date)}</h3>
    ${isVisible(d, s) ? '' : '<p class="details-note">Hidden by the current filters.</p>'}
    ${comparison}
    <dl class="details-grid">
      <dt>To campus</dt>
      <dd>${esc(d.leave_home)} → ${esc(d.arrive_school)} · <strong>${d.to_campus_min} min</strong></dd>
      <dt>To home</dt>
      <dd>${esc(d.leave_school)} → ${esc(d.arrive_home)} · <strong>${d.to_home_min} min</strong></dd>
      <dt>Total commute</dt>
      <dd>${d.total_min} min</dd>
      <dt>Time away</dt>
      <dd>${hm(d.time_away_min as number)}, of which ${hm((d.leave_school_min as number) - (d.arrive_school_min as number))} on campus</dd>
      <dt>First class</dt>
      <dd>${downtime}</dd>
    </dl>
    <div class="details-rides">
      <div><h4>Rides to campus</h4><ol>${outbound.map(rideLine).join('') || '<li>Not recorded</li>'}</ol></div>
      <div><h4>Rides home</h4><ol>${inbound.map(rideLine).join('') || '<li>Not recorded</li>'}</ol></div>
    </div>`
}
