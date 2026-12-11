// Leg duration by route (Q2): one dot per commute leg, in a row for the
// sequence of lines ridden. Rows are grouped by leg and ordered by median
// duration, and the row label gives the number of days. Individual dots
// rather than box plots, since most alternate routes have only 1-4 days.
// A tick marks each route's median.
// Data comes from queries/route-durations.sql.
const routeRow = {
  "field": "route_label",
  "type": "nominal",
  "title": null,
  "sort": { "field": "route_sort", "op": "min", "order": "ascending" },
  "axis": { "domain": false, "ticks": false, "labelPadding": 8, "labelLimit": 260 }
} as const

const legColor = {
  "field": "leg",
  "type": "nominal",
  "title": "Commute Leg",
  "scale": {
    "domain": ["To campus", "To home"],
    "range": ["#2563eb", "#dc2626"]
  }
} as const

export const routeDurationsSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Commute leg duration by sequence of lines ridden",
  "data": { "url": "./data/route-durations.json" },
  "layer": [
    {
      "mark": { "type": "point", "filled": true, "size": 90, "opacity": 0.6 },
      "encoding": {
        "x": {
          "field": "duration_min",
          "type": "quantitative",
          "title": "Leg duration (minutes)",
          "scale": { "zero": false },
          "axis": { "titlePadding": 12 }
        },
        "y": routeRow,
        "color": legColor,
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "leg", "title": "Leg" },
          { "field": "route", "title": "Route" },
          { "field": "duration_min", "title": "Duration (min)" }
        ]
      }
    },
    // Median per route
    {
      "mark": { "type": "tick", "thickness": 3, "size": 24 },
      "encoding": {
        "x": { "field": "duration_min", "aggregate": "median", "type": "quantitative" },
        "y": routeRow,
        "color": { ...legColor, "legend": null },
        "tooltip": [
          { "field": "route", "title": "Route" },
          { "field": "route_days", "aggregate": "min", "title": "Days" },
          { "field": "duration_min", "aggregate": "median", "title": "Median (min)" }
        ]
      }
    }
  ],
  "width": "container",
  "height": { "step": 36 },
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": { "right": 20 }
} as const
