import { NavLink, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Icon from './Icon'
import styles from './Navbar.module.css'

const links = [
  { to: '/', label: 'Home', exact: true },
  { to: '/news', label: 'News' },
  { to: '/teams', label: 'Teams' },
  { to: '/matches', label: 'Matches' },
  { to: '/stats', label: 'Stats' },
  { to: '/odds', label: 'Odds' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Transparent overlay only over the Home hero (top of page), and never when the mobile menu is open.
  const overHero = location.pathname === '/' && !scrolled && !open

  return (
    <nav className={`${styles.nav} ${overHero ? styles.navTransparent : ''}`}>
      <div className={styles.inner}>
        <NavLink to="/" className={styles.logo} onClick={() => setOpen(false)}>
          <span className={styles.logoIcon}><Icon name="trophy" size={19} stroke={2.2} style={{ color: 'var(--on-accent)' }} /></span>
          <span>
            <span className={styles.logoMain}>World Cup</span>
            <span className={styles.logoYear}> 2026</span>
          </span>
        </NavLink>

        <div className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
          {links.map(({ to, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `${styles.link} ${isActive ? styles.linkActive : ''}`
              }
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </div>

        <button
          className={styles.burger}
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span className={`${styles.bar} ${open ? styles.barTop : ''}`} />
          <span className={`${styles.bar} ${open ? styles.barMid : ''}`} />
          <span className={`${styles.bar} ${open ? styles.barBot : ''}`} />
        </button>
      </div>
    </nav>
  )
}
