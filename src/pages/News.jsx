import { useEffect, useState } from 'react'
import { MOCK_ARTICLES } from '../data/mockNews'
import NewsImage from '../components/NewsImage'
import Icon from '../components/Icon'
import styles from './News.module.css'

const QUERIES = [
  'FIFA World Cup 2026',
  'World Cup 2026 group stage',
  'World Cup 2026 qualifiers',
]

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

export default function News() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [usingMock, setUsingMock] = useState(false)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState(QUERIES[0])

  useEffect(() => {
    setLoading(true)
    const key = import.meta.env.VITE_NEWS_API_KEY
    if (!key) {
      setTimeout(() => {
        setArticles(MOCK_ARTICLES)
        setUsingMock(true)
        setLoading(false)
      }, 400)
      return
    }
    fetch(`/api/news?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=20&apiKey=${key}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.articles?.length) {
          setArticles(data.articles)
        } else {
          setArticles(MOCK_ARTICLES)
          setUsingMock(true)
        }
      })
      .catch(() => {
        setArticles(MOCK_ARTICLES)
        setUsingMock(true)
      })
      .finally(() => setLoading(false))
  }, [query])

  const filtered = articles.filter((a) =>
    !search ||
    a.title?.toLowerCase().includes(search.toLowerCase()) ||
    a.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>News</h1>
            <p className={styles.subtitle}>Latest World Cup 2026 stories</p>
          </div>
          {usingMock && (
            <span className="badge badge-gold">Sample data</span>
          )}
        </div>

        <div className={styles.controls}>
          <div className={styles.queryBtns}>
            {QUERIES.map((q) => (
              <button
                key={q}
                className={`${styles.queryBtn} ${query === q ? styles.queryBtnActive : ''}`}
                onClick={() => setQuery(q)}
              >
                {q}
              </button>
            ))}
          </div>
          <input
            className={styles.search}
            type="search"
            placeholder="Filter articles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {usingMock && (
          <p className={styles.mockNote}>
            Add <code>VITE_NEWS_API_KEY</code> to <code>.env</code> for live news from NewsAPI.org
          </p>
        )}

        {loading ? (
          <div className="state-container">
            <div className="spinner" />
            <span>Loading articles…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="state-container">
            <Icon name="search" size={30} stroke={1.6} />
            <span>No articles match "{search}"</span>
          </div>
        ) : (
          <>
            <p className={styles.count}>{filtered.length} articles</p>

            {/* Featured lead story */}
            {(() => {
              const lead = filtered[0]
              return (
                <a
                  href={lead.url !== '#' ? lead.url : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.featured}
                >
                  <div className={styles.featuredImg}>
                    <NewsImage src={lead.urlToImage} alt={lead.title} fallbackClass={styles.cardImgFallback} />
                    <div className={styles.featuredGradient} />
                    <span className={styles.featuredBadge}><Icon name="star" size={11} stroke={0} style={{ fill: 'currentColor' }} /> Top Story</span>
                  </div>
                  <div className={styles.featuredBody}>
                    <div className={styles.cardMeta}>
                      <span className="badge badge-gold">{lead.source.name}</span>
                      <span className={styles.cardDate}>{formatDate(lead.publishedAt)}</span>
                    </div>
                    <h2 className={styles.featuredTitle}>{lead.title}</h2>
                    <p className={styles.featuredDesc}>{lead.description}</p>
                    <span className={styles.featuredCta}>Read full story →</span>
                  </div>
                </a>
              )
            })()}

            {/* Rest of the feed */}
            <div className={styles.grid}>
              {filtered.slice(1).map((a, i) => (
                <a
                  key={i}
                  href={a.url !== '#' ? a.url : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.gridCard}
                >
                  <div className={styles.gridImg}>
                    <NewsImage src={a.urlToImage} alt={a.title} fallbackClass={styles.cardImgFallback} />
                  </div>
                  <div className={styles.gridBody}>
                    <div className={styles.cardMeta}>
                      <span className="badge badge-gold">{a.source.name}</span>
                      <span className={styles.cardDate}>{formatDate(a.publishedAt)}</span>
                    </div>
                    <h2 className={styles.gridTitle}>{a.title}</h2>
                    <p className={styles.gridDesc}>{a.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
