// Live 2026 World Cup data from ESPN's free public API (no key, CORS-open).
// Unofficial/undocumented but stable in practice. Every consumer falls back to
// curated data if a call fails, so the UI never breaks.

const BASE = 'https://site.api.espn.com/apis'
const SLUG = 'soccer/fifa.world'

async function getJSON(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`ESPN ${res.status} for ${url}`)
  return res.json()
}

function crestOf(team) {
  return team?.logos?.[0]?.href || team?.logo || null
}

// --- Standings: { A: [ {name, crest, played, wins, draws, losses, gf, ga, gd, pts, rank} ], ... }
export async function fetchStandings() {
  const data = await getJSON(`${BASE}/v2/sports/${SLUG}/standings`)
  const groups = {}
  for (const child of data.children || []) {
    const letter = (child.name || '').replace(/group/i, '').trim()
    const entries = child.standings?.entries || []
    groups[letter] = entries
      .map((e) => {
        const stat = (n) => e.stats?.find((s) => s.name === n)
        const num = (n) => Number(stat(n)?.value ?? 0)
        return {
          name: e.team.displayName,
          crest: crestOf(e.team),
          abbr: e.team.abbreviation || '',
          played: num('gamesPlayed'),
          wins: num('wins'),
          draws: num('ties'),
          losses: num('losses'),
          gf: num('pointsFor'),
          ga: num('pointsAgainst'),
          gd: stat('pointDifferential')?.displayValue || '0',
          pts: num('points'),
          rank: num('rank'),
        }
      })
      .sort((a, b) => (a.rank || 99) - (b.rank || 99) || b.pts - a.pts)
  }
  if (!Object.keys(groups).length) throw new Error('ESPN standings empty')
  return groups
}

// --- Matches for a date range "YYYYMMDD-YYYYMMDD" → normalized fixtures
export async function fetchMatches(dateRange) {
  const data = await getJSON(`${BASE}/site/v2/sports/${SLUG}/scoreboard?dates=${dateRange}`)
  return (data.events || []).map((e) => {
    const comp = e.competitions?.[0] || {}
    const cs = comp.competitors || []
    const home = cs.find((c) => c.homeAway === 'home') || cs[0]
    const away = cs.find((c) => c.homeAway === 'away') || cs[1]
    const st = e.status?.type || {}
    const grp = comp.notes?.[0]?.headline || comp.groupId || ''
    return {
      id: e.id,
      date: e.date,
      group: (String(grp).match(/Group ([A-L])/) || [, ''])[1],
      state: st.state, // pre | in | post
      completed: !!st.completed,
      statusText: st.shortDetail || st.description || '',
      home: { name: home?.team?.displayName || 'TBD', crest: crestOf(home?.team), score: home?.score ?? null },
      away: { name: away?.team?.displayName || 'TBD', crest: crestOf(away?.team), score: away?.score ?? null },
      venue: comp.venue?.fullName || '',
    }
  })
}

// Group-stage window (Jun 11–27); knockouts run to Jul 19.
export const TOURNAMENT_RANGE = '20260611-20260719'

// --- Betting odds (DraftKings, via ESPN). Informational display only.
// Normalizes American odds and computes implied probability for each match.
export function impliedProb(american) {
  const n = Number(american)
  if (!n) return null
  return n < 0 ? -n / (-n + 100) : 100 / (n + 100)
}

export function fmtOdds(american) {
  if (american == null || american === '') return null
  const n = Number(american)
  if (Number.isNaN(n)) return String(american)
  return n > 0 ? `+${n}` : `${n}`
}

export async function fetchOdds(dateRange = TOURNAMENT_RANGE) {
  const data = await getJSON(`${BASE}/site/v2/sports/${SLUG}/scoreboard?dates=${dateRange}`)
  return (data.events || [])
    .map((e) => {
      const comp = e.competitions?.[0] || {}
      const cs = comp.competitors || []
      const home = cs.find((c) => c.homeAway === 'home') || cs[0]
      const away = cs.find((c) => c.homeAway === 'away') || cs[1]
      const od = comp.odds?.[0]
      if (!od) return null
      const ml = od.moneyline || {}
      const pick = (side) => side?.close?.odds ?? side?.open?.odds ?? null
      const homeOdds = pick(ml.home)
      const awayOdds = pick(ml.away)
      const drawOdds = od.drawOdds?.moneyLine != null ? String(od.drawOdds.moneyLine) : null
      if (homeOdds == null && awayOdds == null) return null
      const st = e.status?.type || {}
      return {
        id: e.id,
        date: e.date,
        state: st.state, // pre | in | post
        completed: !!st.completed,
        provider: od.provider?.name || 'DraftKings',
        overUnder: od.overUnder != null ? String(od.overUnder) : null,
        home: { name: home?.team?.displayName || 'TBD', crest: crestOf(home?.team), odds: homeOdds },
        away: { name: away?.team?.displayName || 'TBD', crest: crestOf(away?.team), odds: awayOdds },
        draw: drawOdds,
      }
    })
    .filter(Boolean)
}

// Last-good data snapshot written by `npm run snapshot` (refreshed each morning).
// Served from /snapshot.json, so overwriting the file updates the site with no
// rebuild. Used as a fast source (skips the live scorer aggregation) and as a
// resilient fallback if ESPN is unreachable. Fetched once and memoized.
let _snapshot
export function loadSnapshot() {
  if (!_snapshot) {
    _snapshot = fetch('/snapshot.json')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
  }
  return _snapshot
}

// --- Live top scorers, aggregated from each completed match's goal events.
// ESPN has no tournament-level scorer feed, so we tally goals/assists across
// match summaries. Cached in localStorage and only refetched when the number
// of completed matches changes (or after the TTL), to avoid re-hitting ~N calls.
const SCORER_CACHE_KEY = 'wc26_scorers_v1'
const SCORER_TTL = 6 * 60 * 60 * 1000 // 6h

export async function fetchTopScorers() {
  // 1) which matches are done?
  const board = await getJSON(`${BASE}/site/v2/sports/${SLUG}/scoreboard?dates=${TOURNAMENT_RANGE}`)
  const completedIds = (board.events || [])
    .filter((e) => e.status?.type?.completed)
    .map((e) => e.id)
  if (!completedIds.length) return []

  // 2) serve cache if nothing new finished and it's fresh
  try {
    const cached = JSON.parse(localStorage.getItem(SCORER_CACHE_KEY) || 'null')
    if (cached && cached.count === completedIds.length && Date.now() - cached.ts < SCORER_TTL && Array.isArray(cached.data)) {
      return cached.data
    }
  } catch { /* ignore bad cache */ }

  // 3) fetch every completed match's summary in parallel
  const summaries = await Promise.allSettled(
    completedIds.map((id) => getJSON(`${BASE}/site/v2/sports/${SLUG}/summary?event=${id}`))
  )

  // 4) tally goals + assists per player
  const tally = {}
  const bump = (athlete, team, field) => {
    if (!athlete?.displayName) return
    const key = athlete.id || athlete.displayName
    if (!tally[key]) tally[key] = { player: athlete.displayName, team: team || '', goals: 0, assists: 0 }
    if (team && !tally[key].team) tally[key].team = team
    tally[key][field] += 1
  }

  for (const res of summaries) {
    if (res.status !== 'fulfilled') continue
    for (const ev of res.value.keyEvents || []) {
      if (ev.type?.type !== 'goal') continue
      if (ev.shootout) continue // penalty-shootout goals don't count
      const text = `${ev.type?.text || ''} ${ev.text || ''}`
      if (/own goal/i.test(text)) continue // don't credit own goals
      const team = ev.team?.displayName
      bump(ev.participants?.[0]?.athlete, team, 'goals')
      bump(ev.participants?.[1]?.athlete, team, 'assists')
    }
  }

  const list = Object.values(tally)
    .filter((p) => p.goals > 0)
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.player.localeCompare(b.player))
    .slice(0, 15)
    .map((p, i) => ({ rank: i + 1, ...p }))

  try {
    localStorage.setItem(SCORER_CACHE_KEY, JSON.stringify({ ts: Date.now(), count: completedIds.length, data: list }))
  } catch { /* storage full / disabled — fine */ }

  return list
}
