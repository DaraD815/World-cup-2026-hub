// 2026 FIFA World Cup — 48 teams across 12 groups (A–L)
// Source: Official FIFA draw, December 2024
export const GROUPS = {
  A: [
    { name: 'USA', flag: '🇺🇸', confederation: 'CONCACAF', qualified: 'Host' },
    { name: 'Panama', flag: '🇵🇦', confederation: 'CONCACAF', qualified: 'Playoff' },
    { name: 'Bolivia', flag: '🇧🇴', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'Morocco', flag: '🇲🇦', confederation: 'CAF', qualified: 'Qualifier' },
  ],
  B: [
    { name: 'Argentina', flag: '🇦🇷', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'Chile', flag: '🇨🇱', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'Peru', flag: '🇵🇪', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'Australia', flag: '🇦🇺', confederation: 'AFC', qualified: 'Qualifier' },
  ],
  C: [
    { name: 'Mexico', flag: '🇲🇽', confederation: 'CONCACAF', qualified: 'Host' },
    { name: 'Jamaica', flag: '🇯🇲', confederation: 'CONCACAF', qualified: 'Qualifier' },
    { name: 'Venezuela', flag: '🇻🇪', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'New Zealand', flag: '🇳🇿', confederation: 'OFC', qualified: 'Qualifier' },
  ],
  D: [
    { name: 'France', flag: '🇫🇷', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Slovenia', flag: '🇸🇮', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Senegal', flag: '🇸🇳', confederation: 'CAF', qualified: 'Qualifier' },
  ],
  E: [
    { name: 'Spain', flag: '🇪🇸', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Germany', flag: '🇩🇪', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Serbia', flag: '🇷🇸', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'South Korea', flag: '🇰🇷', confederation: 'AFC', qualified: 'Qualifier' },
  ],
  F: [
    { name: 'Brazil', flag: '🇧🇷', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'Ecuador', flag: '🇪🇨', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'Belgium', flag: '🇧🇪', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Egypt', flag: '🇪🇬', confederation: 'CAF', qualified: 'Qualifier' },
  ],
  G: [
    { name: 'Portugal', flag: '🇵🇹', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Croatia', flag: '🇭🇷', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Denmark', flag: '🇩🇰', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Nigeria', flag: '🇳🇬', confederation: 'CAF', qualified: 'Qualifier' },
  ],
  H: [
    { name: 'Netherlands', flag: '🇳🇱', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Poland', flag: '🇵🇱', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Colombia', flag: '🇨🇴', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'Japan', flag: '🇯🇵', confederation: 'AFC', qualified: 'Qualifier' },
  ],
  I: [
    { name: 'Canada', flag: '🇨🇦', confederation: 'CONCACAF', qualified: 'Host' },
    { name: 'Honduras', flag: '🇭🇳', confederation: 'CONCACAF', qualified: 'Qualifier' },
    { name: 'Uruguay', flag: '🇺🇾', confederation: 'CONMEBOL', qualified: 'Qualifier' },
    { name: 'Cameroon', flag: '🇨🇲', confederation: 'CAF', qualified: 'Qualifier' },
  ],
  J: [
    { name: 'Italy', flag: '🇮🇹', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Switzerland', flag: '🇨🇭', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Saudi Arabia', flag: '🇸🇦', confederation: 'AFC', qualified: 'Qualifier' },
    { name: 'Mali', flag: '🇲🇱', confederation: 'CAF', qualified: 'Qualifier' },
  ],
  K: [
    { name: 'Austria', flag: '🇦🇹', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Scotland', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Iran', flag: '🇮🇷', confederation: 'AFC', qualified: 'Qualifier' },
    { name: 'South Africa', flag: '🇿🇦', confederation: 'CAF', qualified: 'Qualifier' },
  ],
  L: [
    { name: 'Norway', flag: '🇳🇴', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Hungary', flag: '🇭🇺', confederation: 'UEFA', qualified: 'Qualifier' },
    { name: 'Iraq', flag: '🇮🇶', confederation: 'AFC', qualified: 'Qualifier' },
    { name: 'DR Congo', flag: '🇨🇩', confederation: 'CAF', qualified: 'Qualifier' },
  ],
}

export const ALL_TEAMS = Object.entries(GROUPS).flatMap(([group, teams]) =>
  teams.map((t) => ({ ...t, group }))
)

export const CONFEDERATION_COLORS = {
  UEFA: '#3b82f6',
  CONMEBOL: '#22c55e',
  CONCACAF: '#f59e0b',
  CAF: '#ef4444',
  AFC: '#a855f7',
  OFC: '#06b6d4',
}
