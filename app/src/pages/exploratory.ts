import '../style.css'
import embed from 'vega-embed'
import { commuteByWeekdaySpec } from '../charts/commute-by-weekday-spec'
import { commuteLegsSpec } from '../charts/commute-legs-spec'
import { downtimeBeforeClassSpec } from '../charts/downtime-before-class-spec'
import { lineFrequencySpec } from '../charts/line-frequency-spec'
import { routeDurationsSpec } from '../charts/route-durations-spec'
import { timeAwaySpec } from '../charts/time-away-spec'
import { vehicleSequenceSpec } from '../charts/vehicle-sequence-spec'

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([
    embed('#vis-vehicle-sequence', vehicleSequenceSpec as any, { actions: false }),
    embed('#vis-line-frequency', lineFrequencySpec as any, { actions: false }),
    embed('#vis-commute-legs', commuteLegsSpec as any, { actions: false }),
    embed('#vis-downtime-before-class', downtimeBeforeClassSpec as any, { actions: false }),
    embed('#vis-route-durations', routeDurationsSpec as any, { actions: false }),
    embed('#vis-commute-by-weekday', commuteByWeekdaySpec as any, { actions: false }),
    embed('#vis-time-away', timeAwaySpec as any, { actions: false })
  ])
})
