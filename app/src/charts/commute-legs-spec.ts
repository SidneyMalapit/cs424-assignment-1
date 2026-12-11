// Grouped bar chart: to-campus vs to-home commute duration per day.
// Data comes from queries/commute-legs.sql (one row per day per leg), so the
// spec only handles the interactive sort, marks, and channels.
export const commuteLegsSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Commute duration comparison: to campus vs to home per day",
  "params": [
    {
      "name": "sortByWeekday",
      "value": false,
      "bind": { "input": "checkbox", "name": "Sort by weekday: " }
    }
  ],
  "data": { "url": "./data/commute-legs.json" },
  "transform": [
    {
      "calculate": "sortByWeekday ? datum.weekday_num : -toNumber(toDate(datum.day))",
      "as": "sort_key"
    }
  ],
  "mark": { "type": "bar", "opacity": 0.9 },
  "encoding": {
    "x": {
      "field": "formatted_date",
      "type": "nominal",
      "title": "Date",
      "sort": { "field": "sort_key", "op": "min", "order": "ascending" },
      "axis": { "titlePadding": 15, "labelAngle": -45 }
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
      "axis": { "titlePadding": 15 }
    },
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
      { "field": "duration_min", "title": "Duration (min)" }
    ]
  },
  "width": "container",
  "height": 400,
  "autosize": { "type": "fit", "contains": "padding" },
  "padding": { "right": 20 },
  "config": {
    "scale": {
      "bandPaddingInner": 0.2
    }
  }
} as const
