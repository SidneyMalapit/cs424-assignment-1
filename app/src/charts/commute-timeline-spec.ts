import { courseColors, type CourseName } from '../constants/course-colors'
import { coursePatternFill } from '../styles/course-patterns'

const courseKeys = Object.keys(courseColors) as CourseName[]
const courseValues = Object.values(courseColors)

// Shared y encoding: one row per commute day, most recent at the top
const dateRow = {
  "field": "formatted_date",
  "type": "nominal",
  "sort": { "field": "day", "op": "max", "order": "descending" },
  "title": "Date",
  "axis": {
    "titlePadding": 15,
    "grid": true,
    "gridDash": [3, 3],
    "gridColor": "#cbd5e1",
    "bandPosition": 0.5
  }
} as const

// Gantt-like timeline: each commute leg as a bar spanning departure to
// arrival, with that day's classes optionally overlaid.
// Data comes from queries/commute-intervals.sql and queries/class-overlay.sql.
export const commuteTimelineSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Daily commute intervals with course schedule overlay",
  "params": [
    {
      "name": "showOverlay",
      "value": true,
      "bind": { "input": "checkbox", "name": "Show Course Schedule Overlay: " }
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
        "format": ".0f",
        "values": [420, 480, 540, 600, 660, 720, 780, 840, 900, 960, 1020, 1080, 1140, 1200, 1260],
        "labelExpr": "floor(datum.value / 60) + ':' + pad(datum.value % 60, 2, '0')"
      }
    },
    "x2": { "field": "end_min" }
  },
  "layer": [
    // Class overlay: course-colored stripes with a dashed outline
    {
      "data": { "url": "./data/class-overlay.json", "format": { "parse": { "day": "date" } } },
      "transform": [{ "filter": "showOverlay" }],
      "mark": {
        "type": "bar",
        "strokeWidth": 1.5,
        "strokeDash": [4, 2],
        "opacity": 0.85
      },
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
          { "field": "full_date", "title": "Date" },
          { "field": "course", "title": "Class" },
          { "field": "start_time", "title": "Class Start" },
          { "field": "end_time", "title": "Class End" }
        ]
      }
    },
    // Commute legs
    {
      "data": { "url": "./data/commute-intervals.json", "format": { "parse": { "day": "date" } } },
      "mark": { "type": "bar", "opacity": 0.9 },
      "encoding": {
        "color": {
          "field": "leg",
          "type": "nominal",
          "title": "Commute Leg",
          "scale": {
            "domain": ["To campus", "To home"],
            "range": ["#2563eb", "#dc2626"]
          }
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
  "height": 580,
  "config": {
    "scale": { "bandPaddingInner": 0.22 }
  }
} as const
