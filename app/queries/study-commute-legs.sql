-- Commute leg durations for the Assignment 3 user study (static vs.
-- interactive commute durations chart). Reads the frozen snapshot in
-- data/study/ rather than the live data/timestamps.csv, so the expected
-- answers to study tasks can't change as more days are collected. Don't
-- edit the snapshot once the main study has started.
WITH commutes AS (
  SELECT
    day,
    "leave home"::TIME    AS leave_home,
    "arrive school"::TIME AS arrive_school,
    "leave school"::TIME  AS leave_school,
    "arrive home"::TIME   AS arrive_home
  FROM read_csv('data/study/timestamps.csv', types = {'day': 'DATE'})
),
legs AS (
  SELECT day, 'To campus' AS leg, to_minutes(arrive_school) - to_minutes(leave_home) AS duration_min
  FROM commutes
  UNION ALL
  SELECT day, 'To home' AS leg, to_minutes(arrive_home) - to_minutes(leave_school) AS duration_min
  FROM commutes
)
SELECT
  day,
  short_date(day)         AS formatted_date,
  long_date(day)          AS full_date,
  strftime(day, '%a')     AS weekday,
  strftime(day, '%A')     AS weekday_name,
  isodow(day)::INTEGER    AS weekday_num,
  leg,
  duration_min
FROM legs
ORDER BY day, leg;
