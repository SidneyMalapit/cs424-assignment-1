-- One row per weekday from the first collection week through the last, with
-- every per-day measure the commute explorer uses. All explorer views filter
-- on these same rows, so they always agree. Weekdays without a commute are
-- kept (has_data = false) so the calendar can show them as empty cells.
WITH bounds AS (
  SELECT
    date_trunc('week', min(day))::DATE                     AS first_monday,
    (date_trunc('week', max(day)) + INTERVAL 4 DAY)::DATE  AS last_friday
  FROM commutes
),
weekdays AS (
  SELECT d::DATE AS day
  FROM bounds, generate_series(first_monday, last_friday, INTERVAL 1 DAY) AS t(d)
  WHERE isodow(d) <= 5
),
first_class AS (
  SELECT
    weekday,
    min(start_time)               AS start_time,
    arg_min(course, start_time)   AS course
  FROM courses
  GROUP BY weekday
),
routes AS (
  SELECT
    day,
    string_agg(line, ' → ' ORDER BY ride_order) FILTER (WHERE NOT is_return) AS outbound_route,
    string_agg(line, ' → ' ORDER BY ride_order) FILTER (WHERE is_return)     AS return_route
  FROM rides
  GROUP BY day
)
SELECT
  w.day,
  short_date(w.day)                              AS formatted_date,
  long_date(w.day)                               AS full_date,
  strftime(w.day, '%a')                          AS weekday,
  isodow(w.day)::INTEGER                         AS weekday_num,
  date_trunc('week', w.day)::DATE                AS week_start,
  strftime(date_trunc('week', w.day), '%b %-d')  AS week_label,
  c.day IS NOT NULL                              AS has_data,

  -- Times of day, as "hh:mm" and as minutes since midnight
  hhmm(c.leave_home)                             AS leave_home,
  hhmm(c.arrive_school)                          AS arrive_school,
  hhmm(c.leave_school)                           AS leave_school,
  hhmm(c.arrive_home)                            AS arrive_home,
  to_minutes(c.leave_home)                       AS leave_home_min,
  to_minutes(c.arrive_school)                    AS arrive_school_min,
  to_minutes(c.leave_school)                     AS leave_school_min,
  to_minutes(c.arrive_home)                      AS arrive_home_min,

  -- Durations, in minutes
  to_minutes(c.arrive_school) - to_minutes(c.leave_home)   AS to_campus_min,
  to_minutes(c.arrive_home) - to_minutes(c.leave_school)   AS to_home_min,
  (to_minutes(c.arrive_school) - to_minutes(c.leave_home))
    + (to_minutes(c.arrive_home) - to_minutes(c.leave_school)) AS total_min,
  to_minutes(c.arrive_home) - to_minutes(c.leave_home)     AS time_away_min,

  -- First class of the day; downtime is negative when arriving late and
  -- NULL on days without classes
  fc.course                                      AS first_course,
  hhmm(fc.start_time)                            AS first_class_time,
  CASE WHEN c.day IS NOT NULL
    THEN to_minutes(fc.start_time) - to_minutes(c.arrive_school)
  END                                            AS downtime_min,

  r.outbound_route,
  r.return_route
FROM weekdays w
LEFT JOIN commutes c USING (day)
LEFT JOIN first_class fc ON fc.weekday = dayname(w.day)
LEFT JOIN routes r ON r.day = c.day
ORDER BY w.day;
