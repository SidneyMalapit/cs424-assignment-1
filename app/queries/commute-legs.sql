-- Duration of each commute leg (to campus, to home) per day, in minutes.
WITH legs AS (
  SELECT day, 'To campus' AS leg, to_minutes(arrive_school) - to_minutes(leave_home) AS duration_min
  FROM commutes
  UNION ALL
  SELECT day, 'To home' AS leg, to_minutes(arrive_home) - to_minutes(leave_school) AS duration_min
  FROM commutes
)
SELECT
  day,
  short_date(day)       AS formatted_date,
  long_date(day)        AS full_date,
  isodow(day)::INTEGER  AS weekday_num,
  leg,
  duration_min
FROM legs
ORDER BY day, leg;
