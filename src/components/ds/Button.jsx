// The 48 — Button (ported from Claude Design handoff)
// variants: primary (gold→green gradient), secondary (outlined), ghost, light (for dark heroes)
const SIZES = {
  md: { padding: '11px 22px', fontSize: '0.9rem' },
  lg: { padding: '14px 28px', fontSize: '1rem' },
}
const VARIANTS = {
  primary: { background: 'var(--brand-grad)', color: 'var(--on-accent)', border: '1px solid transparent', boxShadow: 'var(--shadow-glow)' },
  secondary: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' },
  ghost: { background: 'transparent', color: 'var(--text-secondary)', border: '1px solid transparent' },
  light: { background: 'rgba(255,255,255,0.10)', color: '#fff', border: '1px solid rgba(255,255,255,0.28)', backdropFilter: 'blur(6px)' },
}

export default function Button({ variant = 'primary', size = 'md', leadingIcon = null, trailingIcon = null, children, onClick, style = {} }) {
  const s = SIZES[size] || SIZES.md
  const v = VARIANTS[variant] || VARIANTS.primary
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        padding: s.padding, fontFamily: 'var(--font-sans)', fontSize: s.fontSize, fontWeight: 700,
        letterSpacing: '-0.01em', lineHeight: 1, borderRadius: 'var(--radius-pill)', cursor: 'pointer',
        transition: 'transform var(--dur-fast) var(--ease-out), filter var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out)',
        whiteSpace: 'nowrap', ...v, ...style,
      }}
      onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.97)' }}
      onMouseUp={(e) => { e.currentTarget.style.transform = '' }}
      onMouseEnter={(e) => { if (variant === 'ghost' || variant === 'light') e.currentTarget.style.background = variant === 'light' ? 'rgba(255,255,255,0.18)' : 'var(--bg-card)'; else e.currentTarget.style.filter = 'brightness(1.08)' }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.filter = ''; e.currentTarget.style.background = v.background }}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </button>
  )
}
