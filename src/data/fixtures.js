import { GROUPS } from './teams'

// Host-nation venues used to assign matches (illustrative rotation).
const VENUES = [
  { stadium: 'SoFi Stadium', city: 'Los Angeles', country: 'USA' },
  { stadium: 'MetLife Stadium', city: 'New York', country: 'USA' },
  { stadium: 'Estadio Azteca', city: 'Mexico City', country: 'Mexico' },
  { stadium: 'AT&T Stadium', city: 'Dallas', country: 'USA' },
  { stadium: 'BMO Field', city: 'Toronto', country: 'Canada' },
  { stadium: 'Hard Rock Stadium', city: 'Miami', country: 'USA' },
  { stadium: 'Mercedes-Benz Stadium', city: 'Atlanta', country: 'USA' },
  { stadium: 'BC Place', city: 'Vancouver', country: 'Canada' },
  { stadium: 'Estadio Akron', city: 'Guadalajara', country: 'Mexico' },
  { stadium: 'Lincoln Financial Field', city: 'Philadelphia', country: 'USA' },
]

// Single round-robin pairing pattern for a group of 4 across 3 matchdays.
const ROUND_ROBIN = [
  [[0, 1], [2, 3]], // Matchday 1
  [[0, 2], [3, 1]], // Matchday 2
  [[3, 0], [1, 2]], // Matchday 3
]

// Group stage runs June 11–27, 2026. Spread matchdays across the window.
const MATCHDAY_DATES = ['2026-06-11', '2026-06-17', '2026-06-24']
const KICKOFFS = ['16:00', '19:00', '22:00']

function buildGroupStage() {
  const fixtures = []
  let venueIdx = 0
  let id = 1

  Object.entries(GROUPS).forEach(([group, teams]) => {
    ROUND_ROBIN.forEach((pairs, md) => {
      pairs.forEach(([a, b], i) => {
        const venue = VENUES[venueIdx % VENUES.length]
        venueIdx++
        fixtures.push({
          id: id++,
          group,
          matchday: md + 1,
          date: MATCHDAY_DATES[md],
          kickoff: KICKOFFS[(i + md) % KICKOFFS.length],
          home: teams[a],
          away: teams[b],
          venue,
          // Results go live here if a football API key is added later.
          status: 'scheduled',
          homeScore: null,
          awayScore: null,
        })
      })
    })
  })

  return fixtures.sort((x, y) => x.date.localeCompare(y.date) || x.group.localeCompare(y.group))
}

export const GROUP_STAGE_FIXTURES = buildGroupStage()

export const KNOCKOUT_ROUNDS = [
  { round: 'Round of 32', date: 'Jun 28 – Jul 3, 2026', matches: 16 },
  { round: 'Round of 16', date: 'Jul 4 – Jul 7, 2026', matches: 8 },
  { round: 'Quarter-finals', date: 'Jul 9 – Jul 11, 2026', matches: 4 },
  { round: 'Semi-finals', date: 'Jul 14 – Jul 15, 2026', matches: 2 },
  { round: 'Third place', date: 'Jul 18, 2026', matches: 1 },
  { round: 'Final', date: 'Jul 19, 2026', matches: 1, venue: 'SoFi Stadium, Los Angeles' },
]
