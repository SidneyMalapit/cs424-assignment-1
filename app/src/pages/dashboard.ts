import '../style.css'
import embed from 'vega-embed'
import { commuteByWeekdaySpec } from '../charts/commute-by-weekday-spec'
import { commuteHeatmapSpec } from '../charts/commute-heatmap-spec'
import { commuteTimelineSpec } from '../charts/commute-timeline-spec'
import { courseScheduleSpec } from '../charts/course-schedule-spec'
import { downtimeBeforeClassSpec } from '../charts/downtime-before-class-spec'
import { routeDurationsSpec } from '../charts/route-durations-spec'
import { timeAwaySpec } from '../charts/time-away-spec'
import { injectCoursePatterns } from '../styles/course-patterns'

document.addEventListener('DOMContentLoaded', async () => {
  injectCoursePatterns()
  await Promise.all([
    embed('#vis-commute-timeline', commuteTimelineSpec as any, { actions: false }),
    embed('#vis-course-schedule', courseScheduleSpec as any, { actions: false }),
    embed('#vis-commute-heatmap', commuteHeatmapSpec as any, { actions: false }),
    embed('#vis-commute-by-weekday', commuteByWeekdaySpec as any, { actions: false }),
    embed('#vis-downtime-before-class', downtimeBeforeClassSpec as any, { actions: false }),
    embed('#vis-route-durations', routeDurationsSpec as any, { actions: false }),
    embed('#vis-time-away', timeAwaySpec as any, { actions: false })
  ])
})
