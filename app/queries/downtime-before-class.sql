-- Downtime between arriving on campus and that weekday's first class, in
-- minutes. Negative means the class had already started. Days with no
-- classes (Fridays) have no first class and are left out.
WITH first_class AS (
  SELECT
    weekday,
    min(start_time)               AS start_time,
    arg_min(course, start_time)   AS course
  FROM courses
  GROUP BY weekday
)
SELECT
  c.day,
  short_date(c.day)                 AS formatted_date,
  long_date(c.day)                  AS full_date,
  strftime(c.day, '%a')             AS weekday,
  fc.course                         AS first_course,
  hhmm(c.arrive_school)             AS arrive_time,
  hhmm(fc.start_time)               AS class_time,
  to_minutes(fc.start_time) - to_minutes(c.arrive_school) AS downtime_min
FROM commutes c
JOIN first_class fc ON fc.weekday = dayname(c.day)
ORDER BY c.day;
