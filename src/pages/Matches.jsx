import { useEffect, useState } from 'react'
import { fetchMatches, fetchStandings, loadSnapshot, TOURNAMENT_RANGE } from '../data/espnApi'
import { GROUP_STAGE_FIXTURES, KNOCKOUT_ROUNDS } from '../data/fixtures'
import PlayerImage from '../components/PlayerImage'
import SectionTitle from '../components/ds/SectionTitle'
import Icon from '../components/Icon'
import LiveBadge from '../components/LiveBadge'
import styles from './Matches.module.css'

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}
function formatTime(d) {
  return new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

// Curated fixtures → same shape as live, used only if ESPN is unreachable.
function curatedFallback() {
  return GROUP_STAGE_FIXTURES.map((f) => ({
    id: f.id,
    date: `${f.date}T${f.kickoff}:00Z`,
    group: f.group,
    state: 'pre',
    completed: false,
    statusText: f.kickoff,
    home: { name: f.home.name, crest: null, flag: f.home.flag, score: null },
    away: { name: f.away.name, crest: null, flag: f.away.flag, score: null },
    venue: `${f.venue.stadium}, ${f.venue.city}`,
  }))
}

export default function Matches() {
  const [matches, setMatches] = useState([])
  const [live, setLive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [group, setGroup] = useState('All')
  const [status, setStatus] = useState('All')

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchMatches(TOURNAMENT_RANGE), fetchStandings().catch(() => null)])
      .then(([games, standings]) => {
        if (cancelled) return
        // Derive each match's group from the standings team→group map.
        const teamGroup = {}
        if (standings) {
          for (const [letter, teams] of Object.entries(standings)) {
            teams.forEach((t) => (teamGroup[t.name] = letter))
          }
        }
        const tagged = games.map((m) => ({
          ...m,
          group: m.group || (teamGroup[m.home.name] && teamGroup[m.home.name] === teamGroup[m.away.name] ? teamGroup[m.home.name] : ''),
        }))
        setMatches(tagged)
        setLive(true)
      })
      .catch(async () => {
        const snap = await loadSnapshot()
        if (cancelled) return
        if (snap?.matches?.length) {
          setMatches(snap.matches)
          setLive(true)
        } else {
          setMatches(curatedFallback())
          setLive(false)
        }
      })
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const groupsAvail = ['All', ...Array.from(new Set(matches.map((m) => m.group).filter(Boolean))).sort()]

  const filtered = matches.filter((m) => {
    const grpOk = group === 'All' || m.group === group
    const stOk =
      status === 'All' ||
      (status === 'Live' && m.state === 'in') ||
      (status === 'Finished' && m.completed) ||
      (status === 'Upcoming' && m.state === 'pre')
    return grpOk && stOk
  })

  const byDate = filtered.reduce((acc, m) => {
    const day = m.date.slice(0, 10)
    ;(acc[day] ??= []).push(m)
    return acc
  }, {})
  const sortedDays = Object.keys(byDate).sort()

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Matches</h1>
            <p className={styles.subtitle}>104 matches · June 11 – July 19, 2026</p>
          </div>
          {live
            ? <LiveBadge label="Live" />
            : <span className="badge badge-gold">Schedule</span>}
        </div>

        <div className={styles.controls}>
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Group</span>
            <div className={styles.chips}>
              {groupsAvail.map((g) => (
                <button key={g} className={`${styles.chip} ${group === g ? styles.chipActive : ''}`} onClick={() => setGroup(g)}>
                  {g === 'All' ? 'All' : g}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Status</span>
            <div className={styles.chips}>
              {['All', 'Live', 'Finished', 'Upcoming'].map((s) => (
                <button key={s} className={`${styles.chip} ${status === s ? styles.chipActive : ''}`} onClick={() => setStatus(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="state-container"><div className="spinner" /><span>Loading matches…</span></div>
        ) : (
          <>
            <p className={styles.count}>{filtered.length} matches</p>
            {sortedDays.map((day) => (
              <section key={day} className={styles.dateBlock}>
                <h2 className={styles.dateHeading}><span className={styles.dateDot} />{formatDate(day)}</h2>
                <div className={styles.matchList}>
                  {byDate[day].map((m) => (
                    <div key={m.id} className={styles.match}>
                      <div className={styles.matchGroup}>{m.group ? `Grp ${m.group}` : 'KO'}</div>
                      <div className={styles.team}>
                        <span className={styles.teamName}>{m.home.name}</span>
                        <span className={styles.crest}>
                          {m.home.crest ? <PlayerImage src={m.home.crest} name={m.home.name} /> : m.home.flag}
                        </span>
                      </div>
                      <div className={styles.scoreBox}>
                        {m.completed || m.state === 'in' ? (
                          <span className={`${styles.score} ${m.state === 'in' ? styles.scoreLive : ''}`}>
                            {m.home.score} - {m.away.score}
                          </span>
                        ) : (
                          <span className={styles.kickoff}>{formatTime(m.date)}</span>
                        )}
                        {m.state === 'in' && <span className={styles.liveTag}>LIVE</span>}
                        {m.completed && <span className={styles.ftTag}>FT</span>}
                      </div>
                      <div className={`${styles.team} ${styles.teamAway}`}>
                        <span className={styles.crest}>
                          {m.away.crest ? <PlayerImage src={m.away.crest} name={m.away.name} /> : m.away.flag}
                        </span>
                        <span className={styles.teamName}>{m.away.name}</span>
                      </div>
                      <div className={styles.venue}>
                        <span className={styles.venueStadium}>{m.venue}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </>
        )}

        {/* Knockout bracket overview */}
        <SectionTitle kicker="Bracket" tone="blue" style={{ marginTop: '48px' }}>Knockout Stage</SectionTitle>
        <div className={styles.knockoutGrid}>
          {KNOCKOUT_ROUNDS.map((k) => (
            <div key={k.round} className={`${styles.koCard} ${k.round === 'Final' ? styles.koFinal : ''}`}>
              <div className={styles.koRound}>{k.round}</div>
              <div className={styles.koMatches}>{k.matches} {k.matches === 1 ? 'match' : 'matches'}</div>
              <div className={styles.koDate}>{k.date}</div>
              {k.venue && <div className={styles.koVenue}><Icon name="pin" size={13} /> {k.venue}</div>}
            </div>
          ))}
        </div>

        <p className={styles.note}>
          {live
            ? 'Fixtures, scores & live status are pulled live from ESPN. Knockout overview dates are scheduled.'
            : 'Showing curated schedule (ESPN feed unreachable). Pairings from the draw; times illustrative.'}
        </p>
      </div>
    </div>
  )
}
