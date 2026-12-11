# process and documentation

Before implementing more features into the visualizations, I
thought it might be a good idea to rewrite the web app. I'm not
satisfied with the way it stands currently — it will continue to
use Vega-Lite for visualizations, but one feature I thought about
implementing was specifying SQL queries which retrieve the data
necessary for a certain visualization. In essence,

1. define an SQL query
2. use the query's results for data that Vega-Lite can read from
3. specify the marks and channels through Vega-Lite

The queries will only run once on prebuild.

## T1: Interaction

In implementing interaction, I chose to build off one of the
exploratory visualizations, the commute duration bar chart. The
static version of the visualization(s) splits the full chart by
weekday (Monday, Tuesday, Wednesday...) into multiple bar
charts, while the interactive version allows the user to choose
which weekday they want to focus on, and shows it in one bar
chart.

The interactive version appeared to be useful for direct
comparison between charts, but filtering by weekday seemed
slightly restrictive. The static version allows for the user to
see each chart at once.
