import { useEffect, useState } from 'react'
import { fetchStandings } from '../data/espnApi'
import PlayerImage from './PlayerImage'
import styles from './GroupLeaders.module.css'

export default function GroupLeaders() {
  const [leaders, setLeaders] = useState([])
  const [ok, setOk] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchStandings()
      .then((groups) => {
        if (cancelled) return
        const tops = Object.entries(groups).map(([letter, teams]) => ({
          group: letter,
          ...teams[0],
        }))
        setLeaders(tops)
        setOk(true)
      })
      .catch(() => !cancelled && setOk(false))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [])

  if (loading) {
    return (
      <div className={styles.grid}>
        {Array.from({ length: 12 }).map((_, i) => <div key={i} className={`placeholder-card ${styles.cardPlaceholder}`} />)}
      </div>
    )
  }
  if (!ok) return null

  return (
    <div className={styles.grid}>
      {leaders.map((l) => (
        <div key={l.group} className={styles.card}>
          <span className={styles.group}>{l.group}</span>
          <span className={styles.crest}>
            {l.crest ? <PlayerImage src={l.crest} name={l.name} /> : l.flag}
          </span>
          <span className={styles.name}>{l.name}</span>
          <span className={styles.pts}>{l.pts}<small>pts</small></span>
        </div>
      ))}
    </div>
  )
}
