// Vehicle sequence per day: the ordered rides of each commute.
// Data comes from queries/vehicle-sequence.sql.
export const vehicleSequenceSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "description": "Vehicle sequence per commute day",
  "data": { "url": "./data/vehicle-sequence.json", "format": { "parse": { "day": "date" } } },
  "mark": { "type": "point", "filled": true, "size": 100 },
  "encoding": {
    "x": {
      "field": "ride_order",
      "type": "ordinal",
      "title": "Sequence Order",
      "axis": { "labelAngle": 0 }
    },
    "y": {
      "field": "formatted_date",
      "type": "nominal",
      "title": "Date",
      "sort": { "field": "day", "op": "max", "order": "descending" },
      "axis": { "titlePadding": 15 }
    },
    "color": {
      "field": "direction",
      "type": "nominal",
      "scale": {
        "domain": ["Outbound", "Return"],
        "range": ["#2563eb", "#dc2626"]
      },
      "title": "Direction"
    },
    "shape": {
      "field": "line",
      "type": "nominal",
      "title": "Line/Vehicle"
    },
    "tooltip": [
      { "field": "full_date", "title": "Date" },
      { "field": "ride_order", "title": "Order" },
      { "field": "line", "title": "Line" },
      { "field": "direction", "title": "Direction" },
      { "field": "destination", "title": "Destination" },
      { "field": "model_number", "title": "Model" },
      { "field": "route_modifier", "title": "Route Modifier" }
    ]
  },
  "width": "container",
  "height": 500,
  "autosize": { "type": "fit", "contains": "padding" },
  "padding": { "right": 20 }
} as const
