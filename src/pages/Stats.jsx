import { useEffect, useState } from 'react'
import { MOCK_TOP_SCORERS, MOCK_TEAM_STATS } from '../data/mockStats'
import { STAR_PLAYERS } from '../data/players'
import { fetchStandings, fetchTopScorers, loadSnapshot } from '../data/espnApi'
import PlayerImage from '../components/PlayerImage'
import Icon from '../components/Icon'
import LiveBadge from '../components/LiveBadge'
import styles from './Stats.module.css'

const PLAYER_IMAGES = Object.fromEntries(
  STAR_PLAYERS.map((p) => [p.name, p.image])
)

// Flatten ESPN group standings into a single ranked team table.
function flattenStandings(groups) {
  return Object.values(groups)
    .flat()
    .sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf)
    .map((t, i) => ({
      rank: i + 1, team: t.name, crest: t.crest,
      played: t.played, wins: t.wins, gf: t.gf, ga: t.ga, pts: t.pts,
    }))
}

// Both team standings AND top scorers come LIVE from ESPN's free API — scorers
// are aggregated from each completed match's goal events (see fetchTopScorers).

export default function Stats() {
  const [scorers, setScorers] = useState([])
  const [teamStats, setTeamStats] = useState([])
  const [teamsLive, setTeamsLive] = useState(false)
  const [scorersLive, setScorersLive] = useState(false)
  const [scorersUpdating, setScorersUpdating] = useState(true)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('scorers')

  useEffect(() => {
    let cancelled = false
    let gotLiveScorers = false
    setScorers(MOCK_TOP_SCORERS) // curated placeholder until snapshot/live arrives
    const snapP = loadSnapshot()

    // Team standings: live → snapshot → curated
    fetchStandings()
      .then((groups) => {
        if (cancelled) return
        setTeamStats(flattenStandings(groups))
        setTeamsLive(true)
      })
      .catch(async () => {
        const snap = await snapP
        if (cancelled) return
        if (snap?.standings) {
          setTeamStats(flattenStandings(snap.standings))
          setTeamsLive(true)
        } else {
          setTeamStats(MOCK_TEAM_STATS)
        }
      })
      .finally(() => !cancelled && setLoading(false))

    // Top scorers: snapshot first (fast, real — skips ~40 live requests),
    // then a live refresh in the background for the most current numbers.
    snapP.then((snap) => {
      if (cancelled || gotLiveScorers) return
      if (snap?.scorers?.length) {
        setScorers(snap.scorers)
        setScorersLive(true)
      }
    })
    fetchTopScorers()
      .then((list) => {
        if (cancelled || !list?.length) return
        gotLiveScorers = true
        setScorers(list)
        setScorersLive(true)
      })
      .catch(() => {})
      .finally(() => !cancelled && setScorersUpdating(false))

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Stats</h1>
            <p className={styles.subtitle}>Player & team statistics · Group stage</p>
          </div>
          {teamsLive
            ? <LiveBadge label="Live" />
            : <span className="badge badge-gold">Illustrative</span>}
        </div>

        <p className={styles.mockNote}>
          {!teamsLive
            ? 'Curated sample stats — the ESPN feed is unreachable right now.'
            : scorersLive
              ? 'Live from ESPN — team standings and top scorers, aggregated from every completed match\'s goals.'
              : scorersUpdating
                ? 'Team standings are live. Building top scorers from match data…'
                : 'Team standings are live. Top scorers are curated (live scorer build unavailable).'}
        </p>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === 'scorers' ? styles.tabActive : ''}`}
            onClick={() => setTab('scorers')}
          >
            <Icon name="target" size={16} /> Top Scorers
          </button>
          <button
            className={`${styles.tab} ${tab === 'teams' ? styles.tabActive : ''}`}
            onClick={() => setTab('teams')}
          >
            <Icon name="trophy" size={16} /> Team Stats
          </button>
        </div>

        {loading ? (
          <div className="state-container">
            <div className="spinner" />
            <span>Loading statistics…</span>
          </div>
        ) : tab === 'scorers' ? (
          <div className={styles.table}>
            <div className={`${styles.tableRow} ${styles.tableHead}`}>
              <span className={styles.cellRank}>#</span>
              <span className={styles.cellPlayer}>Player</span>
              <span className={styles.cellTeam}>Team</span>
              <span className={styles.cellNum}>Goals</span>
              <span className={styles.cellNum}>Assists</span>
              <span className={styles.cellNum}>G+A</span>
            </div>
            {scorers.map((s) => (
              <div key={s.rank} className={styles.tableRow}>
                <span className={styles.cellRank}>
                  {s.rank <= 3 ? (
                    <span className={`${styles.medal} ${s.rank === 1 ? styles.gold : s.rank === 2 ? styles.silver : styles.bronze}`}>
                      {s.rank}
                    </span>
                  ) : s.rank}
                </span>
                <span className={styles.cellPlayer}>
                  <span className={styles.playerAvatar}>
                    <PlayerImage src={PLAYER_IMAGES[s.player]} name={s.player} />
                  </span>
                  <span className={styles.playerName}>{s.player}</span>
                </span>
                <span className={styles.cellTeam}>
                  {s.flag && <span>{s.flag} </span>}{s.team}
                </span>
                <span className={`${styles.cellNum} ${styles.goals}`}>{s.goals}</span>
                <span className={styles.cellNum}>{s.assists}</span>
                <span className={`${styles.cellNum} ${styles.total}`}>{s.goals + s.assists}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className={`${styles.table} ${styles.tableTeams}`}>
            <div className={`${styles.tableRow} ${styles.tableHead}`}>
              <span className={styles.cellRank}>#</span>
              <span className={styles.cellTeam}>Team</span>
              <span className={styles.cellNum}>P</span>
              <span className={styles.cellNum}>W</span>
              <span className={styles.cellNum}>GF</span>
              <span className={styles.cellNum}>GA</span>
              <span className={`${styles.cellNum} ${styles.pts}`}>Pts</span>
            </div>
            {teamStats.map((t) => (
              <div key={t.rank} className={styles.tableRow}>
                <span className={styles.cellRank}>{t.rank}</span>
                <span className={styles.cellTeam}>
                  <span className={styles.teamCrest}>
                    {t.crest ? <PlayerImage src={t.crest} name={t.team} /> : t.flag}
                  </span>
                  <strong>{t.team}</strong>
                </span>
                <span className={styles.cellNum}>{t.played}</span>
                <span className={styles.cellNum}>{t.wins}</span>
                <span className={styles.cellNum}>{t.gf}</span>
                <span className={styles.cellNum}>{t.ga}</span>
                <span className={`${styles.cellNum} ${styles.pts}`}>{t.pts}</span>
              </div>
            ))}
          </div>
        )}

        <div className={styles.info}>
          <div className={styles.infoCard}>
            <span className={styles.infoIcon}><Icon name="chart" size={18} /></span>
            <div>
              <div className={styles.infoTitle}>Data Source</div>
              <div className={styles.infoDesc}>ESPN free API · standings live, scorers aggregated from match goal events</div>
            </div>
          </div>
          <div className={styles.infoCard}>
            <span className={styles.infoIcon}><Icon name="refresh" size={18} /></span>
            <div>
              <div className={styles.infoTitle}>Last Updated</div>
              <div className={styles.infoDesc}>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
            </div>
          </div>
          <div className={styles.infoCard}>
            <span className={styles.infoIcon}><Icon name="info" size={18} /></span>
            <div>
              <div className={styles.infoTitle}>Note</div>
              <div className={styles.infoDesc}>Shootout goals &amp; own goals excluded from scorer tallies</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
