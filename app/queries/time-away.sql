-- Time away from home per commute day, split into three segments (travel to
-- campus, on campus, travel home). Each segment is given as minutes since
-- leaving home, so every day's bar starts at zero.
WITH days AS (
  SELECT
    day,
    leave_home,
    arrive_school,
    leave_school,
    arrive_home,
    to_minutes(arrive_school) - to_minutes(leave_home)  AS campus_offset,
    to_minutes(leave_school) - to_minutes(leave_home)   AS leave_offset,
    to_minutes(arrive_home) - to_minutes(leave_home)    AS total_min
  FROM commutes
),
segments AS (
  SELECT day, 1 AS segment_order, 'To campus' AS segment, 0 AS start_min, campus_offset AS end_min,
         hhmm(leave_home) AS from_time, hhmm(arrive_school) AS to_time, total_min
  FROM days
  UNION ALL
  SELECT day, 2, 'On campus', campus_offset, leave_offset,
         hhmm(arrive_school), hhmm(leave_school), total_min
  FROM days
  UNION ALL
  SELECT day, 3, 'To home', leave_offset, total_min,
         hhmm(leave_school), hhmm(arrive_home), total_min
  FROM days
)
SELECT
  day,
  short_date(day)       AS formatted_date,
  long_date(day)        AS full_date,
  segment_order,
  segment,
  start_min,
  end_min,
  end_min - start_min   AS duration_min,
  from_time,
  to_time,
  total_min,
  -- Total away as "h:mm" for tooltips
  (total_min // 60) || ':' || lpad((total_min % 60)::VARCHAR, 2, '0') AS total_hhmm
FROM segments
ORDER BY day, segment_order;
