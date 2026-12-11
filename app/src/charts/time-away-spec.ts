// Time away from home (Q1): one bar per commute day, starting at zero when
// leaving home and split into travel to campus, time on campus, and travel
// home. Unlike the commute timeline (time of day), lining every bar up at
// zero makes total time away directly comparable. A dashed rule marks the
// median, and a checkbox sorts days by total time away instead of by date.
// Data comes from queries/time-away.sql.
const HOUR_TICKS = Array.from({ length: 14 }, (_, i) => i * 60)

export const timeAwaySpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Time away from home per commute day, split into travel and time on campus",
  "params": [
    {
      "name": "sortByTotal",
      "value": false,
      "bind": { "input": "checkbox", "name": "Sort by time away: " }
    }
  ],
  "data": { "url": "./data/time-away.json" },
  "transform": [
    {
      "calculate": "sortByTotal ? -datum.total_min : -toNumber(toDate(datum.day))",
      "as": "sort_key"
    }
  ],
  "encoding": {
    "x": {
      "type": "quantitative",
      "title": "Hours since leaving home",
      "scale": { "domain": [0, 780] },
      "axis": {
        "values": HOUR_TICKS,
        "labelExpr": "datum.value / 60 + 'h'",
        "titlePadding": 12,
        "grid": true,
        "gridColor": "#e2e8f0"
      }
    }
  },
  "layer": [
    {
      "mark": { "type": "bar", "stroke": "white", "strokeWidth": 1 },
      "encoding": {
        "x": { "field": "start_min" },
        "x2": { "field": "end_min" },
        "y": {
          "field": "formatted_date",
          "type": "nominal",
          "title": "Date",
          "sort": { "field": "sort_key", "op": "min", "order": "ascending" },
          "axis": { "titlePadding": 15 }
        },
        "color": {
          "field": "segment",
          "type": "nominal",
          "title": "Segment",
          "scale": {
            "domain": ["To campus", "On campus", "To home"],
            "range": ["#2563eb", "#cbd5e1", "#dc2626"]
          }
        },
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "segment", "title": "Segment" },
          { "field": "from_time", "title": "From" },
          { "field": "to_time", "title": "To" },
          { "field": "duration_min", "title": "Duration (min)" },
          { "field": "total_hhmm", "title": "Total away (h:mm)" }
        ]
      }
    },
    // Median total time away (one row per day, so take the last segment)
    {
      "transform": [
        { "filter": "datum.segment_order == 3" },
        { "aggregate": [{ "op": "median", "field": "total_min", "as": "median_total" }] },
        {
          "calculate": "'Median ' + floor(datum.median_total / 60) + ':' + pad(round(datum.median_total % 60), 2, '0')",
          "as": "median_label"
        }
      ],
      "layer": [
        {
          "mark": { "type": "rule", "color": "#334155", "strokeDash": [4, 3], "strokeWidth": 1.5 },
          "encoding": { "x": { "field": "median_total" } }
        },
        {
          "mark": { "type": "text", "align": "left", "dx": 5, "dy": -6, "color": "#334155", "fontSize": 11 },
          "encoding": {
            "x": { "field": "median_total" },
            "y": { "value": 0 },
            "text": { "field": "median_label", "type": "nominal" }
          }
        }
      ]
    }
  ],
  "width": "container",
  "height": { "step": 16 },
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": { "right": 20, "top": 16 },
  "config": {
    "scale": { "bandPaddingInner": 0.2 }
  }
} as const
