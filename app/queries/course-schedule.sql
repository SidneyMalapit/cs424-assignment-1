-- Weekly class meetings, as minutes since midnight.
SELECT
  course,
  weekday,
  to_minutes(start_time)  AS start_min,
  to_minutes(end_time)    AS end_min,
  hhmm(start_time)        AS start_time,
  hhmm(end_time)          AS end_time
FROM courses
ORDER BY weekday, start_min;
