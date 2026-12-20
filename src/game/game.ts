import {
  CATEGORIES,
  CATEGORY_IDS,
  type CategoryId,
  EXTRA_FIVE_KIND_BONUS,
  FIVE_KIND_SCORE,
  UPPER,
  LOWER,
  UPPER_BONUS,
  UPPER_BONUS_THRESHOLD,
} from './categories'

export interface Player {
  id: string
  name: string
  scores: Partial<Record<CategoryId, number>>
  /** Bonus za ďalšie „Päť rovnakých“ po už zapísaných 50 bodoch. */
  extraBonus: number
}

export interface Move {
  playerIndex: number
  category: CategoryId
  score: number
  extraBonus: number
}

export interface Game {
  id: string
  startedAt: number
  finishedAt?: number
  players: Player[]
  current: number
  moves: Move[]
}

export interface Totals {
  upper: number
  upperBonus: number
  lower: number
  extraBonus: number
  total: number
}

export const MAX_PLAYERS = 6

let seq = 0
export const uid = () => `${Date.now().toString(36)}-${(seq++).toString(36)}-${Math.random().toString(36).slice(2, 7)}`

export function createGame(names: string[]): Game {
  const clean = names.map((n) => n.trim()).filter(Boolean)
  if (clean.length < 1 || clean.length > MAX_PLAYERS) {
    throw new Error(`Hra potrebuje 1 až ${MAX_PLAYERS} hráčov.`)
  }
  return {
    id: uid(),
    startedAt: Date.now(),
    players: clean.map((name) => ({ id: uid(), name, scores: {}, extraBonus: 0 })),
    current: 0,
    moves: [],
  }
}

export function totals(p: Player): Totals {
  const upper = UPPER.reduce((a, c) => a + (p.scores[c.id] ?? 0), 0)
  const lower = LOWER.reduce((a, c) => a + (p.scores[c.id] ?? 0), 0)
  const upperBonus = upper >= UPPER_BONUS_THRESHOLD ? UPPER_BONUS : 0
  return { upper, upperBonus, lower, extraBonus: p.extraBonus, total: upper + upperBonus + lower + p.extraBonus }
}

export function isPlayerDone(p: Player): boolean {
  return CATEGORY_IDS.every((id) => p.scores[id] !== undefined)
}

export function isGameOver(g: Game): boolean {
  return g.players.every(isPlayerDone)
}

export function round(g: Game): number {
  return Math.min(CATEGORIES.length, Math.floor(g.moves.length / g.players.length) + 1)
}

/** Zapíše body aktuálnemu hráčovi a posunie ťah na ďalšieho. */
export function recordScore(g: Game, category: CategoryId, score: number, fiveKindRolled = false): Game {
  if (g.finishedAt) throw new Error('Hra už skončila.')
  const player = g.players[g.current]
  if (player.scores[category] !== undefined) throw new Error('Táto kategória je už použitá.')
  if (!Number.isFinite(score) || score < 0) throw new Error('Neplatný počet bodov.')

  const extraBonus = fiveKindRolled && category !== 'fiveKind' && player.scores.fiveKind === FIVE_KIND_SCORE
    ? EXTRA_FIVE_KIND_BONUS
    : 0

  const players = g.players.map((p, i) =>
    i === g.current
      ? { ...p, scores: { ...p.scores, [category]: score }, extraBonus: p.extraBonus + extraBonus }
      : p,
  )
  const next: Game = {
    ...g,
    players,
    moves: [...g.moves, { playerIndex: g.current, category, score, extraBonus }],
    current: (g.current + 1) % g.players.length,
  }
  if (isGameOver(next)) next.finishedAt = Date.now()
  return next
}

/** Vráti posledný zápis. */
export function undo(g: Game): Game {
  const last = g.moves[g.moves.length - 1]
  if (!last) return g
  const players = g.players.map((p, i) => {
    if (i !== last.playerIndex) return p
    const scores = { ...p.scores }
    delete scores[last.category]
    return { ...p, scores, extraBonus: p.extraBonus - last.extraBonus }
  })
  return { ...g, players, moves: g.moves.slice(0, -1), current: last.playerIndex, finishedAt: undefined }
}

export interface Ranked {
  player: Player
  total: number
  place: number
}

export function ranking(g: Game): Ranked[] {
  const list = g.players
    .map((player) => ({ player, total: totals(player).total, place: 0 }))
    .sort((a, b) => b.total - a.total)
  list.forEach((r, i) => {
    r.place = i > 0 && list[i - 1].total === r.total ? list[i - 1].place : i + 1
  })
  return list
}

export function rematch(g: Game): Game {
  return createGame(g.players.map((p) => p.name))
}
