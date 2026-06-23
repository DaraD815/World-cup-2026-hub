import styles from './LiveBadge.module.css'

// Pulsing-dot status pill — replaces emoji "🟢/🔴" live indicators.
export default function LiveBadge({ label = 'Live', tone = 'green' }) {
  return (
    <span className={`${styles.badge} ${styles[tone] || styles.green}`}>
      <span className={styles.dot} />
      {label}
    </span>
  )
}
