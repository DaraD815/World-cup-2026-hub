// The 48 — SectionTitle (ported from Claude Design handoff)
// Section heading with a tricolor kicker eyebrow, trailing hairline, optional action.
const kickerColors = {
  gold: 'var(--accent-gold)',
  green: 'var(--flag-green)',
  red: 'var(--flag-red)',
  blue: 'var(--flag-blue)',
}

export default function SectionTitle({ children, action = null, onAction = null, kicker = null, tone = 'red', style = {} }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-5)', ...style }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {kicker && (
          <span style={{
            textTransform: 'uppercase',
            letterSpacing: 'var(--tracking-caps)',
            fontSize: 'var(--fs-2xs)',
            fontWeight: 700,
            color: kickerColors[tone] || kickerColors.red,
          }}>{kicker}</span>
        )}
        <h2 style={{
          margin: 0,
          fontSize: 'var(--fs-section)',
          fontWeight: 700,
          letterSpacing: '-0.01em',
          color: 'var(--text-primary)',
          whiteSpace: 'nowrap',
        }}>{children}</h2>
      </div>
      <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      {action && (
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); onAction && onAction() }}
          style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textDecoration: 'none', whiteSpace: 'nowrap' }}
        >{action} →</a>
      )}
    </div>
  )
}
