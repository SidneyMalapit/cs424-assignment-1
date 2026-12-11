-- Total commute time (to campus + to home) for every weekday from the first
-- collection week through the last, GitHub-activity style: one row per
-- weekday cell. Days without data are kept with NULL totals so the heatmap
-- can draw them as empty cells.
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
)
SELECT
  w.day,
  long_date(w.day)                              AS full_date,
  strftime(w.day, '%a')                         AS weekday,
  isodow(w.day)::INTEGER                        AS weekday_num,
  date_trunc('week', w.day)::DATE               AS week_start,
  strftime(date_trunc('week', w.day), '%b %-d') AS week_label,
  to_minutes(c.arrive_school) - to_minutes(c.leave_home)  AS to_campus_min,
  to_minutes(c.arrive_home) - to_minutes(c.leave_school)  AS to_home_min,
  (to_minutes(c.arrive_school) - to_minutes(c.leave_home))
    + (to_minutes(c.arrive_home) - to_minutes(c.leave_school)) AS total_min
FROM weekdays w
LEFT JOIN commutes c USING (day)
ORDER BY w.day;
