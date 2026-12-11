// Explorer view B: the chosen metric per day, one row per weekday (or per
// group in compare mode). A tick marks each row's median over the days that
// pass the filters. Filtered-out days fade; the selected day gets a dark
// ring. Clicking a dot selects that day.
//
// Data: the "dots" dataset (derive.ts distributionRows), filled by the page.
// Signal: isDowntime adds a zero line ("class starts").
export const distributionSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Chosen metric per day, by weekday or group",
  "data": { "name": "dots" },
  "params": [{ "name": "isDowntime", "value": false }],
  "encoding": {
    "y": {
      "field": "row",
      "type": "nominal",
      "title": null,
      "sort": { "field": "row_order", "op": "min", "order": "ascending" },
      "axis": { "domain": false, "ticks": false, "labelPadding": 8, "labelLimit": 220 }
    }
  },
  "layer": [
    // Zero line, only for downtime
    {
      "data": { "values": [{ "zero": 0 }] },
      "transform": [{ "filter": "isDowntime" }],
      "mark": { "type": "rule", "color": "#64748b", "strokeDash": [4, 3] },
      "encoding": { "x": { "field": "zero", "type": "quantitative" }, "y": null }
    },
    {
      "mark": { "type": "point", "filled": true, "size": 80, "color": "#1b64be", "cursor": "pointer", "stroke": "#111827" },
      "encoding": {
        "x": {
          "field": "value",
          "type": "quantitative",
          "title": "Minutes",
          "scale": { "zero": false },
          "axis": { "titlePadding": 10, "tickCount": 8 }
        },
        "opacity": { "condition": { "test": "datum.visible", "value": 0.7 }, "value": 0.1 },
        "strokeWidth": { "condition": { "test": "datum.selected", "value": 2.5 }, "value": 0 },
        "size": { "condition": { "test": "datum.selected", "value": 180 }, "value": 80 },
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "value", "title": "Minutes" }
        ]
      }
    },
    // Median of the days that pass the filters
    {
      "transform": [{ "filter": "datum.visible" }],
      "mark": { "type": "tick", "color": "#0e3d7e", "thickness": 3, "size": 28 },
      "encoding": {
        "x": { "field": "value", "aggregate": "median", "type": "quantitative" },
        "tooltip": [
          { "field": "row", "title": "Row" },
          { "field": "value", "aggregate": "count", "title": "Days" },
          { "field": "value", "aggregate": "median", "title": "Median (min)" }
        ]
      }
    }
  ],
  "width": "container",
  "height": { "step": 44 },
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": { "right": 20 }
} as const
