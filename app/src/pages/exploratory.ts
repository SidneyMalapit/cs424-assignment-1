import '../style.css'
import embed from 'vega-embed'
import { commuteLegsSpec } from '../charts/commute-legs-spec'

document.addEventListener('DOMContentLoaded', async () => {
  await embed('#vis-commute-legs', commuteLegsSpec as any, { actions: false })
})
