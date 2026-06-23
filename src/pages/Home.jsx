import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MOCK_ARTICLES } from '../data/mockNews'
import { STAR_PLAYERS } from '../data/players'
import StarPlayers from '../components/StarPlayers'
import NewsImage from '../components/NewsImage'
import MatchCenter from '../components/MatchCenter'
import GroupLeaders from '../components/GroupLeaders'
import Reveal from '../components/Reveal'
import Icon from '../components/Icon'
import Button from '../components/ds/Button'
import SectionTitle from '../components/ds/SectionTitle'
import styles from './Home.module.css'

const HERO_FACES = STAR_PLAYERS.filter((p) => p.image).slice(0, 6)

const TOURNAMENT_START = new Date('2026-06-11T16:00:00Z')
const FINAL_DATE = new Date('2026-07-19T23:00:00Z')

function useCountdown(target) {
  const [diff, setDiff] = useState(target - Date.now())
  useEffect(() => {
    const id = setInterval(() => setDiff(target - Date.now()), 1000)
    return () => clearInterval(id)
  }, [target])
  return diff
}

function pad(n) {
  return String(Math.max(0, n)).padStart(2, '0')
}

function formatDiff(ms) {
  if (ms <= 0) return null
  const s = Math.floor(ms / 1000)
  const days = Math.floor(s / 86400)
  const hours = Math.floor((s % 86400) / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = s % 60
  return { days, hours: pad(hours), mins: pad(mins), secs: pad(secs) }
}

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

export default function Home() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [usingMock, setUsingMock] = useState(false)

  const navigate = useNavigate()
  const diff = useCountdown(TOURNAMENT_START)
  const countdown = formatDiff(diff)

  useEffect(() => {
    const key = import.meta.env.VITE_NEWS_API_KEY
    if (!key) {
      setArticles(MOCK_ARTICLES.slice(0, 3))
      setUsingMock(true)
      setLoading(false)
      return
    }
    fetch(`/api/news?q=FIFA+World+Cup+2026&language=en&sortBy=publishedAt&pageSize=3&apiKey=${key}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.articles?.length) {
          setArticles(data.articles.slice(0, 3))
        } else {
          setArticles(MOCK_ARTICLES.slice(0, 3))
          setUsingMock(true)
        }
      })
      .catch(() => {
        setArticles(MOCK_ARTICLES.slice(0, 3))
        setUsingMock(true)
      })
      .finally(() => setLoading(false))
  }, [])

  const venues = [
    { city: 'Los Angeles', country: 'USA', stadium: 'SoFi Stadium', cap: '70,240', host: true },
    { city: 'New York', country: 'USA', stadium: 'MetLife Stadium', cap: '82,500', host: false },
    { city: 'Mexico City', country: 'Mexico', stadium: 'Estadio Azteca', cap: '87,523', host: false },
    { city: 'Toronto', country: 'Canada', stadium: 'BMO Field', cap: '45,000', host: false },
    { city: 'Dallas', country: 'USA', stadium: 'AT&T Stadium', cap: '80,000', host: false },
    { city: 'Miami', country: 'USA', stadium: 'Hard Rock Stadium', cap: '65,000', host: false },
  ]

  return (
    <div className={styles.page}>
      {/* Hero — cinematic editorial */}
      <section className={styles.hero}>
        <div className={styles.heroMedia} aria-hidden="true">
          {HERO_FACES.map((p) => (
            <div key={p.name} className={styles.heroPhoto}>
              <img src={p.image} alt="" onError={(e) => { e.currentTarget.parentElement.style.opacity = 0 }} />
            </div>
          ))}
          <div className={styles.heroScrim} />
        </div>

        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <span className={styles.heroKicker}>FIFA World Cup&nbsp;&nbsp;·&nbsp;&nbsp;United States · Canada · Mexico</span>
            <h1 className={styles.heroTitle}>
              The road to<br />
              <span className={styles.heroYear}>2026</span>
            </h1>
            <p className={styles.heroSub}>
              48 nations. 104 matches. One champion. The biggest World Cup ever, live across three nations this summer.
            </p>

            <div className={styles.heroCtas}>
              <Button variant="primary" size="lg" leadingIcon={<Icon name="play" size={17} />} onClick={() => navigate('/matches')}>
                Watch Live
              </Button>
              <Button variant="light" size="lg" trailingIcon={<Icon name="arrowRight" size={17} />} onClick={() => navigate('/teams')}>
                Explore Teams
              </Button>
            </div>

            <div className={styles.heroMeta}>
              {diff > 0 && countdown ? (
                <span className={styles.heroCountdown}>
                  <strong>{countdown.days}</strong> days <strong>{countdown.hours}</strong>:<strong>{countdown.mins}</strong>:<strong>{countdown.secs}</strong> to kickoff
                </span>
              ) : (
                <span className={styles.heroLiveTag}><span className={styles.heroLiveDot} /> Tournament underway</span>
              )}
              <span className={styles.heroMetaDiv} />
              <span className={styles.heroDates}>June 11 – July 19, 2026</span>
            </div>

            <div className={styles.heroStrip}>
              <div className={styles.heroStat}><strong>48</strong><span>Teams</span></div>
              <span className={styles.heroStripDiv} />
              <div className={styles.heroStat}><strong>104</strong><span>Matches</span></div>
              <span className={styles.heroStripDiv} />
              <div className={styles.heroStat}><strong>16</strong><span>Stadiums</span></div>
              <span className={styles.heroStripDiv} />
              <div className={styles.heroStat}><strong>3</strong><span>Host Nations</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Match Center — live results & upcoming */}
      <section className={styles.section}>
        <div className="container">
          <SectionTitle kicker="Matchday" tone="red">Match Center</SectionTitle>
          <MatchCenter />
        </div>
      </section>

      {/* Group Leaders */}
      <Reveal as="section" className={styles.section}>
        <div className="container">
          <SectionTitle kicker="Standings" tone="green">Group Leaders</SectionTitle>
          <p className={styles.starsSub}>Top of each group right now →</p>
          <GroupLeaders />
        </div>
      </Reveal>

      {/* Latest News */}
      <section className={styles.section}>
        <div className="container">
          <SectionTitle kicker="Latest" tone="blue" action="See all news" onAction={() => window.location.assign('/news')}>Latest News</SectionTitle>
          {usingMock && (
            <p className={styles.mockNote}>
              Add <code>VITE_NEWS_API_KEY</code> in <code>.env</code> for live news · showing sample articles
            </p>
          )}
          {loading ? (
            <div className="grid-3">
              {[1,2,3].map((i) => (
                <div key={i} className={`placeholder-card ${styles.newsCardPlaceholder}`} />
              ))}
            </div>
          ) : (
            <div className="grid-3">
              {articles.map((a, i) => (
                <a
                  key={i}
                  href={a.url !== '#' ? a.url : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.newsCard}
                >
                  <div className={styles.newsCardImg}>
                    <NewsImage src={a.urlToImage} alt={a.title} fallbackClass={styles.newsCardImgPlaceholder} />
                  </div>
                  <div className={styles.newsCardBody}>
                    <div className={styles.newsCardMeta}>
                      <span className="badge badge-gold">{a.source.name}</span>
                      <span className={styles.newsCardDate}>{formatDate(a.publishedAt)}</span>
                    </div>
                    <h3 className={styles.newsCardTitle}>{a.title}</h3>
                    <p className={styles.newsCardDesc}>{a.description}</p>
                  </div>
                </a>
              ))}
            </div>
          )}
          <div className={styles.seeAll}>
            <Link to="/news" className={styles.seeAllBtn}>See all news →</Link>
          </div>
        </div>
      </section>

      {/* Stars to Watch */}
      <section className={styles.section}>
        <div className="container">
          <SectionTitle kicker="Players" tone="gold">Stars to Watch</SectionTitle>
          <p className={styles.starsSub}>The players set to light up North America this summer →</p>
        </div>
        <div className="container">
          <StarPlayers />
        </div>
      </section>

      {/* Venues */}
      <section className={styles.section}>
        <div className="container">
          <SectionTitle kicker="Venues" tone="red">Host Venues</SectionTitle>
          <div className={styles.venueGrid}>
            {venues.map((v) => (
              <div key={v.stadium} className={`${styles.venueCard} ${v.host ? styles.venueCardFinal : ''}`}>
                <div className={styles.venueIcon}><Icon name="stadium" size={22} stroke={1.8} /></div>
                <div>
                  <div className={styles.venueStadium}>{v.stadium}</div>
                  <div className={styles.venueCity}>{v.city}, {v.country}</div>
                  <div className={styles.venueCap}>Capacity: {v.cap}</div>
                </div>
                {v.host && <span className="badge badge-gold" style={{marginLeft:'auto'}}>Final</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>World Cup 2026 Hub — live data via ESPN &amp; NewsAPI</p>
        <p className={styles.footerSub}>Final · {FINAL_DATE.toDateString()} · SoFi Stadium, Los Angeles</p>
      </footer>
    </div>
  )
}
