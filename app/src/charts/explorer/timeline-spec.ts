// Explorer view D: commute timeline (Gantt-like). Each commute leg is a bar
// from departure to arrival on a time-of-day axis, with that day's classes
// optionally overlaid. Unlike the overview views, this detail view shows only
// the days that pass the filters. The selected day's row is shaded.
// Clicking a bar selects that day.
//
// Data: "intervals" and "classes" (derive.ts timelineRows), filled by the page.
import { courseColors, type CourseName } from '../../constants/course-colors'
import { coursePatternFill } from '../../styles/course-patterns'

const courseKeys = Object.keys(courseColors) as CourseName[]
const courseValues = Object.values(courseColors)

const dateRow = {
  "field": "formatted_date",
  "type": "nominal",
  "title": null,
  "sort": { "field": "day_num", "op": "max", "order": "descending" },
  "axis": { "grid": true, "gridDash": [3, 3], "gridColor": "#cbd5e1", "bandPosition": 0.5, "labelPadding": 6 }
} as const

const HOUR_TICKS = Array.from({ length: 15 }, (_, i) => 420 + i * 60)

export const timelineSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Commute legs by time of day, with classes overlaid",
  "params": [
    {
      "name": "showOverlay",
      "value": true,
      "bind": { "input": "checkbox", "name": "Show classes: " }
    }
  ],
  "encoding": {
    "y": dateRow,
    "x": {
      "field": "start_min",
      "type": "quantitative",
      "title": "Time of day",
      "scale": { "domain": [420, 1260] },
      "axis": {
        "orient": "top",
        "values": HOUR_TICKS,
        "labelExpr": "floor(datum.value / 60) + ':00'"
      }
    },
    "x2": { "field": "end_min" }
  },
  "layer": [
    // Selected day row
    {
      "data": { "name": "intervals" },
      "transform": [{ "filter": "datum.selected && datum.leg == 'To campus'" }],
      "mark": { "type": "rect", "fill": "#fde68a", "opacity": 0.6 },
      "encoding": { "x": { "value": 0 }, "x2": { "value": "width" } }
    },
    // Classes: course-colored stripes with a dashed outline
    {
      "data": { "name": "classes" },
      "transform": [{ "filter": "showOverlay" }],
      "mark": { "type": "bar", "strokeWidth": 1.5, "strokeDash": [4, 2], "opacity": 0.85 },
      "encoding": {
        "stroke": {
          "field": "course",
          "type": "nominal",
          "scale": { "domain": courseKeys, "range": courseValues },
          "title": "Course"
        },
        "fill": {
          "field": "course",
          "type": "nominal",
          "scale": { "domain": courseKeys, "range": courseKeys.map(coursePatternFill) },
          "title": "Course"
        },
        "tooltip": [
          { "field": "course", "title": "Class" },
          { "field": "start_time", "title": "Starts" },
          { "field": "end_time", "title": "Ends" }
        ]
      }
    },
    // Commute legs
    {
      "data": { "name": "intervals" },
      "mark": { "type": "bar", "opacity": 0.9, "cursor": "pointer" },
      "encoding": {
        "color": {
          "field": "leg",
          "type": "nominal",
          "title": "Commute Leg",
          "scale": { "domain": ["To campus", "To home"], "range": ["#2563eb", "#dc2626"] }
        },
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "leg", "title": "Leg" },
          { "field": "depart_time", "title": "Depart" },
          { "field": "arrive_time", "title": "Arrive" }
        ]
      }
    }
  ],
  "resolve": { "scale": { "color": "independent" } },
  "width": "container",
  "height": { "step": 18 },
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": { "right": 20 },
  "config": { "scale": { "bandPaddingInner": 0.22 } }
} as const
