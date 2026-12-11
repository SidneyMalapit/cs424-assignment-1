// Explorer view C: leg duration by route. One dot per commute leg, in a row
// per sequence of lines ridden (with its number of days), grouped by leg and
// ordered by median duration. A tick marks each row's median over the days
// that pass the filters.
//
// Clicking a dot selects that day; clicking anywhere else in a row filters
// every view to days that took that route (the active row is shaded).
//
// Data: "bands" (one per route row) and "dots" (derive.ts routeRows), filled
// by the page.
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
  "scale": { "domain": ["To campus", "To home"], "range": ["#2563eb", "#dc2626"] },
  "legend": { "orient": "top", "direction": "horizontal" }
} as const

export const routesSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Commute leg duration by sequence of lines ridden",
  "layer": [
    // Clickable row bands; shaded when that route is the active filter
    {
      "data": { "name": "bands" },
      "mark": { "type": "rect", "cursor": "pointer" },
      "encoding": {
        "x": { "value": 0 },
        "x2": { "value": "width" },
        "y": routeRow,
        "fill": { "condition": { "test": "datum.active", "value": "#fde68a" }, "value": "#94a3b8" },
        "fillOpacity": { "condition": { "test": "datum.active", "value": 0.6 }, "value": 0.06 },
        "tooltip": { "value": "Click to show only days on this route (click again to clear)" }
      }
    },
    {
      "data": { "name": "dots" },
      "layer": [
        {
          "mark": { "type": "point", "filled": true, "size": 80, "cursor": "pointer", "stroke": "#111827" },
          "encoding": {
            "x": {
              "field": "duration_min",
              "type": "quantitative",
              "title": "Leg duration (minutes)",
              "scale": { "zero": false },
              "axis": { "titlePadding": 10, "tickCount": 8 }
            },
            "y": routeRow,
            "color": legColor,
            "opacity": { "condition": { "test": "datum.visible", "value": 0.7 }, "value": 0.1 },
            "strokeWidth": { "condition": { "test": "datum.selected", "value": 2.5 }, "value": 0 },
            "size": { "condition": { "test": "datum.selected", "value": 180 }, "value": 80 },
            "tooltip": [
              { "field": "full_date", "title": "Date" },
              { "field": "route", "title": "Route" },
              { "field": "duration_min", "title": "Duration (min)" }
            ]
          }
        },
        // Median of the days that pass the filters
        {
          "transform": [{ "filter": "datum.visible" }],
          "mark": { "type": "tick", "thickness": 3, "size": 22 },
          "encoding": {
            "x": { "field": "duration_min", "aggregate": "median", "type": "quantitative" },
            "y": routeRow,
            "color": legColor,
            "tooltip": [
              { "field": "route", "title": "Route" },
              { "field": "duration_min", "aggregate": "count", "title": "Days shown" },
              { "field": "duration_min", "aggregate": "median", "title": "Median (min)" }
            ]
          }
        }
      ]
    }
  ],
  "width": "container",
  "height": { "step": 30 },
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": { "right": 20 }
} as const
