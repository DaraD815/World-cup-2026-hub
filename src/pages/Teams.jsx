import { useEffect, useState } from 'react'
import { GROUPS as CURATED_GROUPS } from '../data/teams'
import { STAR_PLAYERS } from '../data/players'
import { fetchStandings, loadSnapshot } from '../data/espnApi'
import PlayerImage from '../components/PlayerImage'
import Icon from '../components/Icon'
import LiveBadge from '../components/LiveBadge'
import styles from './Teams.module.css'

// Star player per team, for the photo treatment. Key by curated names; ESPN
// uses a few different labels (e.g. "United States"), so we alias on lookup.
const TEAM_STAR = STAR_PLAYERS.reduce((acc, p) => {
  if (!acc[p.team]) acc[p.team] = p
  return acc
}, {})
const NAME_ALIAS = { 'United States': 'USA' }
const starFor = (name) => TEAM_STAR[NAME_ALIAS[name] || name]

// Convert curated GROUPS to the live shape (no stats) for the offline fallback.
function curatedAsLive() {
  const out = {}
  for (const [letter, teams] of Object.entries(CURATED_GROUPS)) {
    out[letter] = teams.map((t, i) => ({
      name: t.name, flag: t.flag, crest: null, rank: i + 1,
      played: null, wins: null, draws: null, losses: null, gf: null, ga: null, pts: null,
    }))
  }
  return out
}

export default function Teams() {
  const [groups, setGroups] = useState(null)
  const [live, setLive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('groups')
  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('All')

  useEffect(() => {
    let cancelled = false
    fetchStandings()
      .then((g) => { if (!cancelled) { setGroups(g); setLive(true) } })
      .catch(async () => {
        const snap = await loadSnapshot()
        if (cancelled) return
        if (snap?.standings) { setGroups(snap.standings); setLive(true) }
        else { setGroups(curatedAsLive()); setLive(false) }
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [])

  const allTeams = groups
    ? Object.entries(groups).flatMap(([letter, teams]) => teams.map((t) => ({ ...t, group: letter })))
    : []
  const groupLetters = groups ? ['All', ...Object.keys(groups)] : ['All']

  const filteredTeams = allTeams.filter((t) => {
    const gOk = groupFilter === 'All' || t.group === groupFilter
    const sOk = !search || t.name.toLowerCase().includes(search.toLowerCase())
    return gOk && sOk
  })

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Teams</h1>
            <p className={styles.subtitle}>48 teams · 12 groups · 3 host nations</p>
          </div>
          <div className={styles.headerRight}>
            {live
              ? <LiveBadge label="Live" />
              : <span className="badge badge-gold">Curated</span>}
            <div className={styles.viewToggle}>
              <button className={`${styles.viewBtn} ${view === 'groups' ? styles.viewBtnActive : ''}`} onClick={() => setView('groups')}>Groups</button>
              <button className={`${styles.viewBtn} ${view === 'all' ? styles.viewBtnActive : ''}`} onClick={() => setView('all')}>All Teams</button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="state-container"><div className="spinner" /><span>Loading teams…</span></div>
        ) : view === 'groups' ? (
          <div className={styles.groupsGrid}>
            {Object.entries(groups).map(([letter, teams]) => (
              <div key={letter} className={styles.groupCard}>
                <div className={styles.groupHeader}>
                  <span className={styles.groupLetter}>Group {letter}</span>
                  {live && <span className={styles.groupCount}>P · W · D · L · Pts</span>}
                </div>
                <div className={styles.standTable}>
                  {teams.map((t, i) => (
                    <div key={t.name} className={`${styles.standRow} ${live && i < 2 ? styles.standQualify : ''}`}>
                      <span className={styles.standPos}>{i + 1}</span>
                      <span className={styles.standCrest}>
                        {t.crest ? <PlayerImage src={t.crest} name={t.name} /> : t.flag}
                      </span>
                      <span className={styles.standName}>{t.name}</span>
                      {live ? (
                        <>
                          <span className={styles.standStat}>{t.played}</span>
                          <span className={styles.standStat}>{t.wins}</span>
                          <span className={styles.standStat}>{t.draws}</span>
                          <span className={styles.standStat}>{t.losses}</span>
                          <span className={styles.standPts}>{t.pts}</span>
                        </>
                      ) : (
                        <span className={styles.standStat}>—</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className={styles.controls}>
              <div className={styles.confBtns}>
                {groupLetters.map((g) => (
                  <button key={g} className={`${styles.confBtn} ${groupFilter === g ? styles.confBtnActive : ''}`} onClick={() => setGroupFilter(g)}>
                    {g === 'All' ? 'All' : `Group ${g}`}
                  </button>
                ))}
              </div>
              <input className={styles.search} type="search" placeholder="Search team…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <p className={styles.count}>{filteredTeams.length} teams</p>
            <div className="grid-4">
              {filteredTeams.map((team) => {
                const star = starFor(team.name)
                return (
                  <div key={`${team.group}-${team.name}`} className={styles.teamCard}>
                    <div className={styles.teamCardPhoto}>
                      {star ? <PlayerImage src={star.image} name={star.name} /> : (
                        <div className={styles.teamCardCrest}>
                          {team.crest ? <PlayerImage src={team.crest} name={team.name} /> : <span className={styles.bigFlag}>{team.flag}</span>}
                        </div>
                      )}
                      <div className={styles.teamCardPhotoOverlay} />
                      <span className={styles.teamCardFlagBadge}>
                        {team.crest ? <span className={styles.badgeCrest}><PlayerImage src={team.crest} name={team.name} /></span> : team.flag}
                      </span>
                      {star && <span className={styles.teamCardStar}><Icon name="star" size={11} stroke={0} style={{ fill: 'currentColor' }} /> {star.name}</span>}
                    </div>
                    <div className={styles.teamCardBody}>
                      <div className={styles.teamCardName}>{team.name}</div>
                      <div className={styles.teamCardMeta}>
                        <span className={styles.teamCardGroup}>Group {team.group}</span>
                        {live && team.pts != null && <span className={styles.teamCardPts}>{team.pts} pts</span>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
