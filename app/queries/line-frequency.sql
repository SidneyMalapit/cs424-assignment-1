-- Number of rides taken on each transit line.
SELECT
  line,
  count(*)::INTEGER AS rides
FROM rides
GROUP BY line
ORDER BY rides DESC, line;
