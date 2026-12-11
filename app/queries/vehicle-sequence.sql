-- Every vehicle ridden, in the order it was taken each day.
SELECT
  day,
  short_date(day)  AS formatted_date,
  long_date(day)   AS full_date,
  ride_order,
  line,
  CASE WHEN is_return THEN 'Return' ELSE 'Outbound' END AS direction,
  destination,
  model_number,
  route_modifier
FROM rides
ORDER BY day, ride_order;
