-- Time span of each commute leg (to campus, to home) per day, as minutes
-- since midnight, for the commute timeline.
WITH intervals AS (
  SELECT day, 'To campus' AS leg, leave_home AS depart, arrive_school AS arrive
  FROM commutes
  UNION ALL
  SELECT day, 'To home' AS leg, leave_school AS depart, arrive_home AS arrive
  FROM commutes
)
SELECT
  day,
  short_date(day)     AS formatted_date,
  long_date(day)      AS full_date,
  leg,
  to_minutes(depart)  AS start_min,
  to_minutes(arrive)  AS end_min,
  hhmm(depart)        AS depart_time,
  hhmm(arrive)        AS arrive_time
FROM intervals
ORDER BY day, leg;
