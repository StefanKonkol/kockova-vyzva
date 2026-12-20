import { type Game, ranking, totals } from './game'

const KEYS = {
  game: 'kv.game',
  history: 'kv.history',
  names: 'kv.names',
  theme: 'kv.theme',
} as const

export type Theme = 'light' | 'dark'

export interface FinishedGame {
  id: string
  startedAt: number
  finishedAt: number
  players: { name: string; total: number; place: number; upperBonus: boolean; fiveKinds: number }[]
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* plné úložisko – ignorujeme */
  }
}

export const storage = {
  loadGame: () => read<Game | null>(KEYS.game, null),
  saveGame: (g: Game | null) => write(KEYS.game, g),
  loadHistory: () => read<FinishedGame[]>(KEYS.history, []),
  saveHistory: (h: FinishedGame[]) => write(KEYS.history, h),
  loadNames: () => read<string[]>(KEYS.names, []),
  saveNames: (n: string[]) => write(KEYS.names, n),
  loadTheme: (): Theme | null => read<Theme | null>(KEYS.theme, null),
  saveTheme: (t: Theme) => write(KEYS.theme, t),
}

export function summarize(g: Game): FinishedGame {
  const r = ranking(g)
  return {
    id: g.id,
    startedAt: g.startedAt,
    finishedAt: g.finishedAt ?? Date.now(),
    players: r.map(({ player, total, place }) => ({
      name: player.name,
      total,
      place,
      upperBonus: totals(player).upperBonus > 0,
      fiveKinds: (player.scores.fiveKind ? 1 : 0) + player.extraBonus / 50,
    })),
  }
}

/** Pridá hru do histórie (bez duplicít), najnovšie navrchu. */
export function addToHistory(history: FinishedGame[], g: Game, limit = 200): FinishedGame[] {
  if (history.some((h) => h.id === g.id)) return history
  return [summarize(g), ...history].slice(0, limit)
}
