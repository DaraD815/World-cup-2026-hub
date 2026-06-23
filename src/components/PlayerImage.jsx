import { useState } from 'react'
import styles from './PlayerImage.module.css'

// Deterministic gradient from a name, so each fallback avatar is distinct but stable.
const GRADIENTS = [
  ['#f5b731', '#b8860b'],
  ['#22c55e', '#15803d'],
  ['#3b82f6', '#1d4ed8'],
  ['#a855f7', '#7c3aed'],
  ['#ef4444', '#b91c1c'],
  ['#06b6d4', '#0e7490'],
  ['#ec4899', '#be185d'],
  ['#f97316', '#c2410c'],
]

function initials(name) {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function gradientFor(name) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return GRADIENTS[h % GRADIENTS.length]
}

export default function PlayerImage({ src, name, className = '' }) {
  const [failed, setFailed] = useState(!src)
  const [g1, g2] = gradientFor(name)

  if (failed) {
    return (
      <div
        className={`${styles.avatar} ${className}`}
        style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
        aria-label={name}
      >
        <span>{initials(name)}</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      className={`${styles.img} ${className}`}
      onError={() => setFailed(true)}
    />
  )
}
