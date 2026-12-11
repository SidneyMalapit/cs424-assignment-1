-- Duration of each commute leg (to campus, to home) per day, in minutes.
WITH commutes AS (
  SELECT
    day,
    "leave home"::TIME    AS leave_home,
    "arrive school"::TIME AS arrive_school,
    "leave school"::TIME  AS leave_school,
    "arrive home"::TIME   AS arrive_home
  FROM read_csv('data/timestamps.csv', types = {'day': 'DATE'})
),
legs AS (
  SELECT day, 'To campus' AS leg, date_diff('minute', leave_home, arrive_school)::INTEGER AS duration_min
  FROM commutes
  UNION ALL
  SELECT day, 'To home' AS leg, date_diff('minute', leave_school, arrive_home)::INTEGER AS duration_min
  FROM commutes
)
SELECT
  day,
  strftime(day, '%a, %b %-d')     AS formatted_date,
  strftime(day, '%A, %B %d, %Y')  AS full_date,
  isodow(day)::INTEGER            AS weekday_num,
  leg,
  duration_min
FROM legs
ORDER BY day, leg;
