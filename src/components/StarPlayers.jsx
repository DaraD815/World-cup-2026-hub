import { STAR_PLAYERS } from '../data/players'
import PlayerImage from './PlayerImage'
import styles from './StarPlayers.module.css'

export default function StarPlayers() {
  return (
    <div className={styles.scroller}>
      <div className={styles.track}>
        {STAR_PLAYERS.map((p) => (
          <article key={p.name} className={styles.card}>
            <div className={styles.imgWrap}>
              <PlayerImage src={p.image} name={p.name} />
              <div className={styles.overlay} />
              <span className={styles.pos}>{p.position}</span>
            </div>
            <div className={styles.body}>
              <div className={styles.name}>{p.name}</div>
              <div className={styles.team}>
                {p.team}
                {p.group && <span className={styles.group}>· Group {p.group}</span>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
