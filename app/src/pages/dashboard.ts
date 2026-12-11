import '../style.css'
import embed from 'vega-embed'
import { commuteTimelineSpec } from '../charts/commute-timeline-spec'
import { injectCoursePatterns } from '../styles/course-patterns'

document.addEventListener('DOMContentLoaded', async () => {
  injectCoursePatterns()
  await embed('#vis-commute-timeline', commuteTimelineSpec as any, { actions: false })
})
