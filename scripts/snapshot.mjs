// Morning snapshot: pull the latest ESPN data and write public/snapshot.json.
// Reuses the exact same fetch logic the app uses (no logic drift). Run via
// `npm run snapshot`, manually or on a schedule. The localStorage cache reads
// inside fetchTopScorers safely no-op in Node (caught), so it fetches fresh.
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchStandings, fetchMatches, fetchTopScorers, TOURNAMENT_RANGE } from '../src/data/espnApi.js'

const here = dirname(fileURLToPath(import.meta.url))
const outPath = resolve(here, '../public/snapshot.json')

console.log('Fetching live ESPN data for snapshot…')
const [standings, matches, scorers] = await Promise.all([
  fetchStandings().catch((e) => (console.warn('standings failed:', e.message), null)),
  fetchMatches(TOURNAMENT_RANGE).catch((e) => (console.warn('matches failed:', e.message), null)),
  fetchTopScorers().catch((e) => (console.warn('scorers failed:', e.message), null)),
])

const snapshot = { generatedAt: new Date().toISOString(), standings, matches, scorers }

mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, JSON.stringify(snapshot, null, 2))

console.log(`\n✓ Snapshot written → public/snapshot.json`)
console.log(`  generatedAt : ${snapshot.generatedAt}`)
console.log(`  standings   : ${standings ? Object.keys(standings).length + ' groups' : 'FAILED'}`)
console.log(`  matches     : ${matches ? matches.length : 'FAILED'}`)
console.log(`  top scorers : ${scorers ? scorers.length : 'FAILED'}`)

// Non-zero exit if everything failed, so a scheduler can detect a bad run.
if (!standings && !matches && !scorers) process.exit(1)
