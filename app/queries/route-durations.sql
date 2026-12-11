-- Duration of each commute leg, labeled with the sequence of lines ridden on
-- it (e.g. "Blue Line → 226"), for comparing routes. Times are only recorded
-- at the ends of each leg, so durations are for the whole route.
WITH routes AS (
  SELECT
    day,
    is_return,
    string_agg(line, ' → ' ORDER BY ride_order) AS route
  FROM rides
  GROUP BY day, is_return
),
legs AS (
  SELECT
    r.day,
    CASE WHEN r.is_return THEN 'To home' ELSE 'To campus' END AS leg,
    r.route,
    CASE
      WHEN r.is_return THEN to_minutes(c.arrive_home) - to_minutes(c.leave_school)
      ELSE to_minutes(c.arrive_school) - to_minutes(c.leave_home)
    END AS duration_min
  FROM routes r
  JOIN commutes c USING (day)
)
SELECT
  day,
  short_date(day)  AS formatted_date,
  long_date(day)   AS full_date,
  leg,
  route,
  duration_min,
  count(*) OVER (PARTITION BY leg, route)::INTEGER AS route_days,
  route || ' (' || count(*) OVER (PARTITION BY leg, route) || ')' AS route_label,
  -- Group rows by leg, then order routes within a leg by median duration
  (CASE leg WHEN 'To campus' THEN 0 ELSE 1000 END)
    + median(duration_min) OVER (PARTITION BY leg, route) AS route_sort
FROM legs
ORDER BY leg, route_sort, day;
