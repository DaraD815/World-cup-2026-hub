import { useState, useEffect } from 'react'
import styles from './Splash.module.css'

// Click-to-enter intro: the official adidas Trionda ball; clicking it spins +
// expands the ball to reveal the homepage. Shows on each fresh page load.
export default function Splash() {
  const [exiting, setExiting] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (exiting) {
      document.body.style.overflow = 'hidden'
      const t = setTimeout(() => {
        setGone(true)
        document.body.style.overflow = ''
      }, 1150)
      return () => clearTimeout(t)
    }
  }, [exiting])

  if (gone) return null

  const enter = () => setExiting(true)

  return (
    <div className={`${styles.overlay} ${exiting ? styles.exiting : ''}`} onClick={enter} role="button" aria-label="Enter site">
      <div className={styles.bg} />
      <div className={styles.content}>
        <span className={styles.kicker}>FIFA World Cup 2026</span>
        <div className={styles.ballWrap}>
          <span className={styles.glow} />
          <button className={styles.ball} onClick={enter} aria-label="Tap to enter">
            <span className={`${styles.piece} ${styles.pTL}`} />
            <span className={`${styles.piece} ${styles.pTR}`} />
            <span className={`${styles.piece} ${styles.pBR}`} />
            <span className={`${styles.piece} ${styles.pBL}`} />
          </button>
        </div>
        <span className={styles.title}>The 48</span>
        <span className={styles.cta}>
          <span className={styles.ctaDot} /> Tap the ball to enter
        </span>
      </div>
    </div>
  )
}
