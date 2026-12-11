// Assignment 3 user study: two versions of the commute durations chart
// (to campus vs. to home per day, grouped bars).
//
// - Static: small multiples, one panel per weekday, no interaction at all.
// - Interactive: one chart with a weekday filter (radio buttons, "All days"
//   by default). The filter is the only interaction.
//
// Both versions share the same marks, colors, bar width, panel height, and
// fixed y scale, and have no tooltips, so the filter is the only difference
// between them. Data comes from queries/study-commute-legs.sql (frozen
// snapshot). Don't change these specs once the main study has started.

const data = {
  "url": "./data/study-commute-legs.json",
  "format": { "parse": { "day": "date" } }
} as const

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

// Bar chart shared by both versions (one panel)
const panel = {
  "width": { "step": 28, "for": "position" },
  "height": 150,
  "mark": { "type": "bar", "opacity": 0.9 },
  "encoding": {
    "x": {
      "field": "formatted_date",
      "type": "nominal",
      "title": null,
      "sort": { "field": "day", "op": "min", "order": "ascending" },
      "axis": { "labelAngle": -45, "titlePadding": 10 }
    },
    "xOffset": {
      "field": "leg",
      "type": "nominal",
      "sort": ["To campus", "To home"]
    },
    "y": {
      "field": "duration_min",
      "type": "quantitative",
      "title": "Duration (minutes)",
      "scale": { "domain": [0, 180] },
      "axis": { "titlePadding": 10, "values": [0, 30, 60, 90, 120, 150, 180], "grid": true }
    },
    "color": {
      "field": "leg",
      "type": "nominal",
      "title": "Commute Leg",
      "scale": {
        "domain": ["To campus", "To home"],
        "range": ["#2563eb", "#dc2626"]
      },
      "legend": { "orient": "top", "direction": "horizontal" }
    }
  }
} as const

const config = {
  "scale": { "bandPaddingInner": 0.2 }
} as const

export const studyStaticSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Commute durations per day, one panel per weekday (static)",
  "data": data,
  // Wrapped into three columns so the whole chart fits on screen without
  // scrolling, like the interactive version
  "facet": {
    "field": "weekday_name",
    "type": "nominal",
    "title": null,
    "sort": WEEKDAYS,
    "header": {
      "labelAnchor": "start",
      "labelFontSize": 13,
      "labelFontWeight": "bold"
    }
  },
  "columns": 3,
  "spec": panel,
  // Each panel has its own dates, so both the date scale and the to campus /
  // to home offset within each date must be per panel. A shared offset scale
  // collapses the bars to hairlines drawn on top of each other.
  "resolve": { "scale": { "x": "independent", "xOffset": "independent" } },
  "spacing": 24,
  "config": config
} as const

// Renders the weekday filter into this element, above the chart
export const STUDY_FILTER_ELEMENT = '#study-filter'

export const studyInteractiveSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Commute durations per day with a weekday filter (interactive)",
  "data": data,
  "params": [
    {
      "name": "weekday",
      "value": "All",
      "bind": {
        "input": "radio",
        "options": ["All", "Mon", "Tue", "Wed", "Thu", "Fri"],
        "labels": ["All days", ...WEEKDAYS],
        "name": "Show: ",
        "element": STUDY_FILTER_ELEMENT
      }
    }
  ],
  "transform": [{ "filter": "weekday == 'All' || datum.weekday == weekday" }],
  ...panel,
  "config": config
} as const
