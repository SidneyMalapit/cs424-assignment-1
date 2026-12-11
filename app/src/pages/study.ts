// Assignment 3 user study page. The condition comes from the URL:
//   study.html?condition=static       small multiples, no interaction
//   study.html?condition=interactive  single chart with a weekday filter
// With no (or an unknown) condition, it shows links to both.
import '../style.css'
import embed from 'vega-embed'
import { studyInteractiveSpec, studyStaticSpec } from '../charts/study-commute-legs-spec'

const specs = {
  static: studyStaticSpec,
  interactive: studyInteractiveSpec
} as const

type Condition = keyof typeof specs

const isCondition = (value: string | null): value is Condition =>
  value !== null && value in specs

document.addEventListener('DOMContentLoaded', async () => {
  const condition = new URLSearchParams(window.location.search).get('condition')

  if (!isCondition(condition)) {
    document.querySelector<HTMLElement>('.study-chooser')!.hidden = false
    return
  }

  document.body.dataset.condition = condition
  document.querySelector<HTMLElement>('.study-hint')!.hidden = condition !== 'interactive'

  // No tooltips or export menu in either condition, so the weekday filter
  // is the only interaction
  await embed('#vis-study', specs[condition] as any, { actions: false, tooltip: false })
})
