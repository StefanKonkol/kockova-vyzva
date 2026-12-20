import type { FinishedGame } from './storage'

export interface PlayerStats {
  name: string
  games: number
  wins: number
  best: number
  average: number
  bonuses: number
  fiveKinds: number
}

const key = (n: string) => n.trim().toLocaleLowerCase('sk')

export function playerStats(history: FinishedGame[]): PlayerStats[] {
  const map = new Map<string, PlayerStats & { sum: number }>()
  for (const g of history) {
    const multi = g.players.length > 1
    for (const p of g.players) {
      const k = key(p.name)
      const s = map.get(k) ?? { name: p.name, games: 0, wins: 0, best: 0, average: 0, bonuses: 0, fiveKinds: 0, sum: 0 }
      s.games++
      s.sum += p.total
      s.best = Math.max(s.best, p.total)
      if (multi && p.place === 1) s.wins++
      if (p.upperBonus) s.bonuses++
      s.fiveKinds += p.fiveKinds
      map.set(k, s)
    }
  }
  return [...map.values()]
    .map(({ sum, ...s }) => ({ ...s, average: Math.round(sum / s.games) }))
    .sort((a, b) => b.wins - a.wins || b.best - a.best)
}

export interface LeaderboardEntry {
  name: string
  total: number
  date: number
}

export function leaderboard(history: FinishedGame[], limit = 10): LeaderboardEntry[] {
  return history
    .flatMap((g) => g.players.map((p) => ({ name: p.name, total: p.total, date: g.finishedAt })))
    .sort((a, b) => b.total - a.total || a.date - b.date)
    .slice(0, limit)
}
