// Explorer view A: calendar heatmap, after GitHub's contribution graph. One
// cell per weekday (rows Mon-Fri, columns = weeks), tinted by the chosen
// metric. Filtered-out days fade; the selected day gets a dark outline.
// Clicking a cell selects that day.
//
// Data: the "cells" dataset (derive.ts calendarRows), filled by the page.
//
// Durations use one blue hue (light = shorter, dark = longer). Downtime can
// be negative (late), so it uses a diverging scale centered on zero: red =
// late, gray = just on time, blue = time to spare. A Vega-Lite scale can't
// change type at runtime, so the page builds the spec for the current kind
// and re-embeds the calendar when the metric switches between the two.
export type CalendarScale = 'sequential' | 'diverging'

const FADED = 0.18

const colorScales = {
  sequential: { "range": ["#cce3fd", "#6aabf1", "#2370cd", "#0e3d7e"], "zero": false },
  diverging: { "range": ["#dc2626", "#f1f5f9", "#2370cd"], "domainMid": 0, "interpolate": "rgb" }
} as const

export const calendarSpec = (scale: CalendarScale) => ({
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Calendar heatmap of the chosen metric",
  "data": { "name": "cells" },
  "encoding": {
    "x": {
      "field": "week_label",
      "type": "ordinal",
      "title": "Week of",
      "sort": { "field": "week_start" },
      "axis": { "orient": "top", "labelAngle": 0, "domain": false, "ticks": false, "titlePadding": 8 }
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
    // Every cell, gray: days without a commute (or without a value for
    // this metric, e.g. downtime on a day with no class) stay gray
    {
      "mark": { "type": "rect", "fill": "#ebedf0", "cornerRadius": 3 },
      "encoding": {
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "note", "title": "Note" }
        ]
      }
    },
    // Cells with a value, tinted by it
    {
      "transform": [{ "filter": "datum.value != null" }],
      "mark": { "type": "rect", "cornerRadius": 3, "cursor": "pointer" },
      "encoding": {
        "color": {
          "field": "value",
          "type": "quantitative",
          "title": "Minutes",
          "scale": colorScales[scale],
          "legend": { "orient": "bottom", "direction": "horizontal", "gradientLength": 200, "titleOrient": "left", "titleBaseline": "middle" }
        },
        "opacity": { "condition": { "test": "datum.visible", "value": 1 }, "value": FADED },
        "tooltip": [
          { "field": "full_date", "title": "Date" },
          { "field": "value", "title": "Minutes" }
        ]
      }
    },
    // Selected day outline
    {
      "transform": [{ "filter": "datum.selected" }],
      "mark": { "type": "rect", "fill": null, "stroke": "#111827", "strokeWidth": 2.5, "cornerRadius": 3 }
    }
  ],
  // Wide enough for week labels in the monospace font; cells stay square-ish
  "width": { "step": 46 },
  "height": { "step": 34 },
  "padding": { "right": 10 },
  "config": {
    "view": { "stroke": null },
    "scale": { "bandPaddingInner": 0.12 }
  }
})
