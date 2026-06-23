// The 48 — StatCard (ported from Claude Design handoff)
// Big tabular stat number + uppercase label, tricolor accent.
const accents = {
  gold: 'var(--accent-gold)',
  green: 'var(--flag-green)',
  red: 'var(--flag-red)',
  blue: 'var(--flag-blue)',
  plain: 'var(--text-primary)',
}

export default function StatCard({ value, label, trend = null, accent = 'gold', style = {} }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-card)',
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      boxShadow: 'var(--shadow-card)',
      ...style,
    }}>
      <span style={{
        textTransform: 'uppercase',
        letterSpacing: 'var(--tracking-caps)',
        fontSize: 'var(--fs-2xs)',
        fontWeight: 700,
        color: 'var(--text-muted)',
      }}>{label}</span>
      <span style={{
        fontFamily: 'var(--font-numeric)',
        fontFeatureSettings: 'var(--numeric-features)',
        fontSize: '2rem',
        fontWeight: 900,
        letterSpacing: '-0.02em',
        lineHeight: 1,
        color: accents[accent] || accents.gold,
      }}>{value}</span>
      {trend && (
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{trend}</span>
      )}
    </div>
  )
}
