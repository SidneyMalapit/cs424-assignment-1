// Explorer date range control: one tick per commute day on a date axis.
// Dragging across it sets the date range filter for every view; clicking
// outside the brush clears it. The page reads the "range" selection.
//
// Data: the "days" dataset (commute days, with day_num as a timestamp),
// filled once by the page. It isn't refilled when filters change, so the
// brush is never disturbed.
export const DATE_RANGE_PARAM = 'range'

export const dateRangeSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Date range brush",
  "data": { "name": "days" },
  "params": [
    {
      "name": DATE_RANGE_PARAM,
      "select": { "type": "interval", "encodings": ["x"] }
    }
  ],
  "mark": { "type": "tick", "color": "#475569", "thickness": 2, "size": 18 },
  "encoding": {
    "x": {
      "field": "day_num",
      "type": "temporal",
      "title": null,
      "axis": { "format": "%b %d", "tickCount": "week", "grid": false }
    },
    "tooltip": [{ "field": "full_date", "title": "Date" }]
  },
  "width": "container",
  "height": 26,
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": { "right": 20, "left": 10 },
  "config": { "view": { "stroke": "#e2e8f0" } }
} as const
