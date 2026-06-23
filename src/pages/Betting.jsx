import { useEffect, useState } from 'react'
import { fetchOdds, fmtOdds, impliedProb } from '../data/espnApi'
import PlayerImage from '../components/PlayerImage'
import Icon from '../components/Icon'
import LiveBadge from '../components/LiveBadge'
import styles from './Betting.module.css'

function formatDay(d) {
  return new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}
function formatTime(d) {
  return new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}
function pct(odds) {
  const p = impliedProb(odds)
  return p == null ? '' : `${Math.round(p * 100)}%`
}

// A single 3-way outcome (home / draw / away).
function Outcome({ label, crest, odds, favorite }) {
  const price = fmtOdds(odds)
  return (
    <div className={`${styles.outcome} ${favorite ? styles.favorite : ''} ${price ? '' : styles.empty}`}>
      <span className={styles.outcomeLabel}>
        {crest !== undefined && (
          <span className={styles.outcomeCrest}>
            {crest ? <PlayerImage src={crest} name={label} /> : null}
          </span>
        )}
        <span className={styles.outcomeName}>{label}</span>
        {favorite && <span className={styles.favTag}>Favourite</span>}
      </span>
      <span className={styles.outcomePrice}>{price || '—'}</span>
      <span className={styles.outcomeProb}>{pct(odds)}</span>
    </div>
  )
}

export default function Betting() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [live, setLive] = useState(false)
  const [filter, setFilter] = useState('upcoming')

  useEffect(() => {
    let cancelled = false
    fetchOdds()
      .then((rows) => {
        if (cancelled) return
        setMatches(rows)
        setLive(true)
      })
      .catch(() => !cancelled && setLive(false))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [])

  const filtered = matches.filter((m) => (filter === 'upcoming' ? m.state === 'pre' : true))
  const byDate = filtered.reduce((acc, m) => {
    const day = m.date.slice(0, 10)
    ;(acc[day] ??= []).push(m)
    return acc
  }, {})
  const days = Object.keys(byDate).sort()

  // Which outcome is most likely (for the highlight)?
  const favOf = (m) => {
    const probs = { home: impliedProb(m.home.odds) || 0, draw: impliedProb(m.draw) || 0, away: impliedProb(m.away.odds) || 0 }
    return Object.entries(probs).sort((a, b) => b[1] - a[1])[0][0]
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Betting Odds</h1>
            <p className={styles.subtitle}>Match odds &amp; favourites · via DraftKings</p>
          </div>
          {live ? <LiveBadge label="Markets Open" /> : <span className="badge badge-gold">Odds</span>}
        </div>

        {/* Responsible gambling disclaimer */}
        <div className={styles.disclaimer}>
          <span className={styles.disclaimerIcon}><Icon name="info" size={18} /></span>
          <div>
            <strong>For information only.</strong> Odds are sourced from DraftKings and change constantly — always confirm
            with the operator before betting. 18+ (21+ in some regions). If gambling is affecting you or someone you know,
            call <a href="tel:1-800-426-2537">1-800-GAMBLER</a>. Please bet responsibly.
          </div>
        </div>

        <div className={styles.controls}>
          <div className={styles.chips}>
            {['upcoming', 'all'].map((f) => (
              <button key={f} className={`${styles.chip} ${filter === f ? styles.chipActive : ''}`} onClick={() => setFilter(f)}>
                {f === 'upcoming' ? 'Upcoming' : 'All Matches'}
              </button>
            ))}
          </div>
          <span className={styles.legend}>Odds shown American · % = implied probability</span>
        </div>

        {loading ? (
          <div className="state-container"><div className="spinner" /><span>Loading odds…</span></div>
        ) : filtered.length === 0 ? (
          <div className="state-container">
            <Icon name="chart" size={30} stroke={1.6} />
            <span>No odds available for this filter.</span>
          </div>
        ) : (
          <>
            <p className={styles.count}>{filtered.length} matches priced</p>
            {days.map((day) => (
              <section key={day} className={styles.dateBlock}>
                <h2 className={styles.dateHeading}><span className={styles.dateDot} />{formatDay(day)}</h2>
                <div className={styles.cards}>
                  {byDate[day].map((m) => {
                    const fav = favOf(m)
                    return (
                      <div key={m.id} className={styles.card}>
                        <div className={styles.cardHead}>
                          <span className={styles.kickoff}>
                            {m.completed ? 'Full time' : m.state === 'in' ? 'Live' : formatTime(m.date)}
                          </span>
                          {m.overUnder && <span className={styles.ou}>O/U {m.overUnder}</span>}
                        </div>
                        <div className={styles.outcomes}>
                          <Outcome label={m.home.name} crest={m.home.crest} odds={m.home.odds} favorite={fav === 'home'} />
                          <Outcome label="Draw" odds={m.draw} favorite={fav === 'draw'} />
                          <Outcome label={m.away.name} crest={m.away.crest} odds={m.away.odds} favorite={fav === 'away'} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))}
          </>
        )}

        <p className={styles.footnote}>
          Odds provided by DraftKings via ESPN and may be delayed or unavailable for some fixtures. This page does not
          accept wagers and is not affiliated with any sportsbook.
        </p>
      </div>
    </div>
  )
}
