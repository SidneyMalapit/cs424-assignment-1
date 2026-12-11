import '../style.css'
import embed from 'vega-embed'
import { commuteLegsSpec } from '../charts/commute-legs-spec'
import { vehicleSequenceSpec } from '../charts/vehicle-sequence-spec'

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([
    embed('#vis-vehicle-sequence', vehicleSequenceSpec as any, { actions: false }),
    embed('#vis-commute-legs', commuteLegsSpec as any, { actions: false })
  ])
})
