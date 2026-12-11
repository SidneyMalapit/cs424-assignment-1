// Commute heatmap, after GitHub's contribution graph: one cell per weekday
// (rows Mon-Fri, columns = weeks), tinted by total commute time that day
// (to campus + to home). Lighter = shorter, darker = longer. Days with no
// data are drawn as plain gray cells. Answers Q3: a row with widely varying
// tints is a weekday prone to variation.
// Data comes from queries/commute-heatmap.sql (one row per weekday cell).
export const commuteHeatmapSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Total commute time per weekday, by week",
  "data": { "url": "./data/commute-heatmap.json" },
  "encoding": {
    "x": {
      "field": "week_label",
      "type": "ordinal",
      "title": "Week of",
      "sort": { "field": "week_start" },
      "axis": { "orient": "top", "labelAngle": 0, "domain": false, "ticks": false, "titlePadding": 10 }
    },
    "y": {
      "field": "weekday",
      "type": "ordinal",
      "title": null,
      "sort": ["Mon", "Tue", "Wed", "Thu", "Fri"],
      "axis": { "domain": false, "ticks": false, "labelPadding": 8 }
    }
  },
  "layer": [
    {
      // Empty background cell for every weekday, so gaps in collection
      // show up as gray squares like GitHub's zero-activity days
      "transform": [{ "calculate": "'No data'", "as": "no_data" }],
      "mark": { "type": "rect", "fill": "#ebedf0", "cornerRadius": 3 },
      "encoding": {
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "no_data", "title": "Total" }
        ]
      }
    },
    {
      "transform": [{ "filter": "datum.total_min != null" }],
      "mark": { "type": "rect", "cornerRadius": 3 },
      "encoding": {
        "color": {
          "field": "total_min",
          "type": "quantitative",
          "title": "Total commute (min)",
          "scale": {
            "range": ["#cce3fd", "#6aabf1", "#2370cd", "#0e3d7e"],
            "zero": false,
            "nice": true
          },
          "legend": {
            "orient": "bottom",
            "direction": "horizontal",
            "gradientLength": 220,
            "titleOrient": "left",
            "titleBaseline": "middle"
          }
        },
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "total_min", "title": "Total (min)" },
          { "field": "to_campus_min", "title": "To campus (min)" },
          { "field": "to_home_min", "title": "To home (min)" }
        ]
      }
    }
  ],
  // Fixed step sizes keep the cells square, like GitHub's
  "width": { "step": 40 },
  "height": { "step": 40 },
  "padding": { "right": 20 },
  "config": {
    "view": { "stroke": null },
    "scale": { "bandPaddingInner": 0.12 }
  }
} as const
