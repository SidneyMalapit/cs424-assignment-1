-- Shared macros and views. Everything in queries/shared/ is run before the
-- other queries and is not written out as data.

-- Time helpers
CREATE MACRO to_minutes(t) AS (hour(t::TIME) * 60 + minute(t::TIME))::INTEGER;
CREATE MACRO hhmm(t) AS left(t::TIME::VARCHAR, 5);

-- Date label helpers (e.g. "Wed, Sep 16" and "Wednesday, September 16, 2026")
CREATE MACRO short_date(d) AS strftime(d, '%a, %b %-d');
CREATE MACRO long_date(d) AS strftime(d, '%A, %B %d, %Y');

-- One row per commute day
CREATE VIEW commutes AS
SELECT
  day,
  "leave home"::TIME    AS leave_home,
  "arrive school"::TIME AS arrive_school,
  "leave school"::TIME  AS leave_school,
  "arrive home"::TIME   AS arrive_home
FROM read_csv('data/timestamps.csv', types = {'day': 'DATE'});

-- One row per weekly class meeting
CREATE VIEW courses AS
SELECT
  course,
  day           AS weekday,
  start::TIME   AS start_time,
  "end"::TIME   AS end_time
FROM read_csv('data/course-schedule.csv');

-- One row per vehicle ridden; the spreadsheet export pads the file with
-- blank rows, so drop anything without a day
CREATE VIEW rides AS
SELECT
  day,
  "order"::INTEGER       AS ride_order,
  name                   AS line,
  "returning"            AS is_return,
  "vehicle destination"  AS destination,
  "model number"         AS model_number,
  "route modifier"       AS route_modifier
FROM read_csv('data/vehicles.csv', types = {'day': 'DATE', 'name': 'VARCHAR', 'model number': 'VARCHAR', 'route modifier': 'VARCHAR'})
WHERE day IS NOT NULL;

-- One row per transit line
CREATE VIEW lines AS
SELECT name AS line, authority, "vehicle type" AS vehicle_type, alias
FROM read_csv('data/lines.csv', types = {'name': 'VARCHAR'});
