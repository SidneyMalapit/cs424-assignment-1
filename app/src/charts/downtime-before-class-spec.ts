// Downtime before first class (Q4): one dot per commute day, placed by the
// minutes between arriving on campus and that weekday's first class.
// Dots left of the zero line are days the class had already started.
// A tick marks each weekday's median.
// Data comes from queries/downtime-before-class.sql.
const weekdayRow = {
  "field": "weekday",
  "type": "nominal",
  "title": null,
  "sort": ["Mon", "Tue", "Wed", "Thu"],
  "axis": { "domain": false, "ticks": false, "labelPadding": 8 }
} as const

export const downtimeBeforeClassSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Minutes between arriving on campus and the first class of the day",
  "data": { "url": "./data/downtime-before-class.json" },
  "layer": [
    // Zero line: the first class starts here
    {
      "data": { "values": [{ "x": 0 }] },
      "layer": [
        {
          "mark": { "type": "rule", "color": "#64748b", "strokeDash": [4, 3] },
          "encoding": { "x": { "field": "x", "type": "quantitative" } }
        },
        {
          "mark": { "type": "text", "align": "left", "dx": 5, "dy": -4, "color": "#64748b", "fontSize": 11 },
          "encoding": {
            "x": { "field": "x", "type": "quantitative" },
            "y": { "value": 0 },
            "text": { "value": "Class starts" }
          }
        }
      ]
    },
    {
      "mark": { "type": "point", "filled": true, "size": 90, "opacity": 0.65, "color": "#2563eb" },
      "encoding": {
        "x": {
          "field": "downtime_min",
          "type": "quantitative",
          "title": "Minutes before first class (negative = late)",
          "axis": { "titlePadding": 12, "tickCount": 10 }
        },
        "y": weekdayRow,
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "first_course", "title": "First class" },
          { "field": "class_time", "title": "Class starts" },
          { "field": "arrive_time", "title": "Arrived" },
          { "field": "downtime_min", "title": "Downtime (min)" }
        ]
      }
    },
    // Median per weekday
    {
      "mark": { "type": "tick", "color": "#0e3d7e", "thickness": 3, "size": 30 },
      "encoding": {
        "x": { "field": "downtime_min", "aggregate": "median", "type": "quantitative" },
        "y": weekdayRow,
        "tooltip": [
          { "field": "weekday", "title": "Weekday" },
          { "field": "downtime_min", "aggregate": "median", "title": "Median downtime (min)" }
        ]
      }
    }
  ],
  "width": "container",
  "height": { "step": 50 },
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": { "right": 20, "top": 16 }
} as const
