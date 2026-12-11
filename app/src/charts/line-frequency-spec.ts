// Line frequency: share of all rides taken on each transit line.
// Data comes from queries/line-frequency.sql (already counted per line).
export const lineFrequencySpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Frequency of transit lines used",
  "data": { "url": "./data/line-frequency.json" },
  "mark": { "type": "arc", "innerRadius": 0 },
  "encoding": {
    "theta": {
      "field": "rides",
      "type": "quantitative",
      "title": "Number of Observations"
    },
    "color": {
      "field": "line",
      "type": "nominal",
      "title": "Transit Line",
      "legend": { "orient": "right" },
      "sort": { "field": "rides", "order": "descending" }
    },
    "order": { "field": "rides", "sort": "descending" },
    "tooltip": [
      { "field": "line", "title": "Line" },
      { "field": "rides", "title": "Count" }
    ]
  },
  "width": "container",
  "height": 350,
  "autosize": { "type": "fit", "contains": "padding" },
  "padding": { "right": 20 }
} as const
