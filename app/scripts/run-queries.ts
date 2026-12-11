// Runs every query in queries/ against DuckDB and writes each result to
// public/data/<query-name>.json, where the Vega-Lite specs load it from.
// Files in queries/shared/ (macros and views used by several queries) run
// first and produce no output.
// Paths inside the queries (e.g. read_csv('data/timestamps.csv')) are
// relative to the app directory.
import { DuckDBInstance } from '@duckdb/node-api'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'

const QUERY_DIR = 'queries'
const SHARED_DIR = join(QUERY_DIR, 'shared')
const OUT_DIR = join('public', 'data')

const instance = await DuckDBInstance.create(':memory:')
const connection = await instance.connect()

await mkdir(OUT_DIR, { recursive: true })

const listSql = async (dir: string) =>
  (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()

for (const file of await listSql(SHARED_DIR)) {
  await connection.run(await readFile(join(SHARED_DIR, file), 'utf8'))
}

const queryFiles = await listSql(QUERY_DIR)

for (const file of queryFiles) {
  const sql = await readFile(join(QUERY_DIR, file), 'utf8')
  const reader = await connection.runAndReadAll(sql)
  const rows = reader.getRowObjectsJson()
  const outFile = join(OUT_DIR, `${basename(file, '.sql')}.json`)
  await writeFile(outFile, JSON.stringify(rows, null, 2) + '\n')
  console.log(`${file} -> ${outFile} (${rows.length} rows)`)
}

connection.closeSync()
instance.closeSync()
