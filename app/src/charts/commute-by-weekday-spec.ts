// Total commute by weekday (Q3): one dot per commute day, placed by total
// commute time (to campus + to home), in a row per weekday. A wide spread in
// a row means that weekday varies more. A tick marks each weekday's median.
// This is a position-based companion to the commute heatmap, and it reuses
// that chart's data: queries/commute-heatmap.sql (empty days filtered out).
const weekdayRow = {
  "field": "weekday",
  "type": "nominal",
  "title": null,
  "sort": ["Mon", "Tue", "Wed", "Thu", "Fri"],
  "axis": { "domain": false, "ticks": false, "labelPadding": 8 }
} as const

export const commuteByWeekdaySpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Total commute time per day, grouped by weekday",
  "data": { "url": "./data/commute-heatmap.json" },
  "transform": [{ "filter": "datum.total_min != null" }],
  "layer": [
    {
      "mark": { "type": "point", "filled": true, "size": 90, "opacity": 0.6, "color": "#1b64be" },
      "encoding": {
        "x": {
          "field": "total_min",
          "type": "quantitative",
          "title": "Total commute (minutes)",
          "scale": { "zero": false },
          "axis": { "titlePadding": 12, "tickCount": 10 }
        },
        "y": weekdayRow,
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "total_min", "title": "Total (min)" },
          { "field": "to_campus_min", "title": "To campus (min)" },
          { "field": "to_home_min", "title": "To home (min)" }
        ]
      }
    },
    // Median per weekday
    {
      "mark": { "type": "tick", "color": "#0e3d7e", "thickness": 3, "size": 30 },
      "encoding": {
        "x": { "field": "total_min", "aggregate": "median", "type": "quantitative" },
        "y": weekdayRow,
        "tooltip": [
          { "field": "weekday", "title": "Weekday" },
          { "field": "total_min", "aggregate": "count", "title": "Days" },
          { "field": "total_min", "aggregate": "median", "title": "Median (min)" }
        ]
      }
    }
  ],
  "width": "container",
  "height": { "step": 50 },
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": { "right": 20 }
} as const
