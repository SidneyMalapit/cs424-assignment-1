import '../style.css'
import embed from 'vega-embed'
import { commuteHeatmapSpec } from '../charts/commute-heatmap-spec'
import { commuteTimelineSpec } from '../charts/commute-timeline-spec'
import { courseScheduleSpec } from '../charts/course-schedule-spec'
import { injectCoursePatterns } from '../styles/course-patterns'

document.addEventListener('DOMContentLoaded', async () => {
  injectCoursePatterns()
  await Promise.all([
    embed('#vis-commute-timeline', commuteTimelineSpec as any, { actions: false }),
    embed('#vis-course-schedule', courseScheduleSpec as any, { actions: false }),
    embed('#vis-commute-heatmap', commuteHeatmapSpec as any, { actions: false })
  ])
})
