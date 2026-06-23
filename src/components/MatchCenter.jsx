import { useEffect, useState } from 'react'
import { fetchMatches, TOURNAMENT_RANGE } from '../data/espnApi'
import PlayerImage from './PlayerImage'
import styles from './MatchCenter.module.css'

function timeOf(d) {
  return new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}
function dayOf(d) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function MatchCard({ m }) {
  const live = m.state === 'in'
  const done = m.completed
  const homeWin = done && Number(m.home.score) > Number(m.away.score)
  const awayWin = done && Number(m.away.score) > Number(m.home.score)
  return (
    <div className={`${styles.card} ${live ? styles.cardLive : ''}`}>
      <div className={styles.cardTop}>
        <span className={styles.day}>{dayOf(m.date)}</span>
        {live ? (
          <span className={styles.liveTag}>● LIVE</span>
        ) : done ? (
          <span className={styles.ftTag}>FT</span>
        ) : (
          <span className={styles.timeTag}>{timeOf(m.date)}</span>
        )}
      </div>
      <div className={`${styles.side} ${awayWin ? styles.dim : ''}`}>
        <span className={styles.crest}>
          {m.home.crest ? <PlayerImage src={m.home.crest} name={m.home.name} /> : m.home.flag}
        </span>
        <span className={styles.name}>{m.home.name}</span>
        <span className={styles.scoreNum}>{done || live ? m.home.score : ''}</span>
      </div>
      <div className={`${styles.side} ${homeWin ? styles.dim : ''}`}>
        <span className={styles.crest}>
          {m.away.crest ? <PlayerImage src={m.away.crest} name={m.away.name} /> : m.away.flag}
        </span>
        <span className={styles.name}>{m.away.name}</span>
        <span className={styles.scoreNum}>{done || live ? m.away.score : ''}</span>
      </div>
    </div>
  )
}

export default function MatchCenter() {
  const [results, setResults] = useState([])
  const [upcoming, setUpcoming] = useState([])
  const [live, setLive] = useState([])
  const [loading, setLoading] = useState(true)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchMatches(TOURNAMENT_RANGE)
      .then((games) => {
        if (cancelled) return
        const now = Date.now()
        setLive(games.filter((g) => g.state === 'in').slice(0, 8))
        setResults(
          games.filter((g) => g.completed).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10)
        )
        setUpcoming(
          games.filter((g) => g.state === 'pre' && new Date(g.date) >= now).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 10)
        )
        setOk(true)
      })
      .catch(() => !cancelled && setOk(false))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [])

  if (loading) {
    return (
      <div className={styles.row}>
        {[1, 2, 3, 4].map((i) => <div key={i} className={`placeholder-card ${styles.cardPlaceholder}`} />)}
      </div>
    )
  }
  if (!ok) return null

  return (
    <div className={styles.wrap}>
      {live.length > 0 && (
        <div className={styles.block}>
          <h3 className={styles.blockTitle}><span className={styles.pulse} /> Live Now</h3>
          <div className={styles.row}>{live.map((m) => <MatchCard key={m.id} m={m} />)}</div>
        </div>
      )}
      <div className={styles.block}>
        <h3 className={styles.blockTitle}>Latest Results</h3>
        <div className={styles.row}>{results.map((m) => <MatchCard key={m.id} m={m} />)}</div>
      </div>
      <div className={styles.block}>
        <h3 className={styles.blockTitle}>Upcoming</h3>
        <div className={styles.row}>{upcoming.map((m) => <MatchCard key={m.id} m={m} />)}</div>
      </div>
    </div>
  )
}
