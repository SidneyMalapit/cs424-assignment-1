-- Classes held on each commute day (matched by weekday), as minutes since
-- midnight, for the class overlay on the commute timeline.
SELECT
  c.day,
  short_date(c.day)           AS formatted_date,
  long_date(c.day)            AS full_date,
  s.course,
  to_minutes(s.start_time)    AS start_min,
  to_minutes(s.end_time)      AS end_min,
  hhmm(s.start_time)          AS start_time,
  hhmm(s.end_time)            AS end_time
FROM commutes c
JOIN courses s ON s.weekday = dayname(c.day)
ORDER BY c.day, start_min;
