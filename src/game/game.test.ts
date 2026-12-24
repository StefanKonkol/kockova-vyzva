import { describe, expect, it } from 'vitest'
import { CATEGORY_IDS } from './categories'
import { createGame, isGameOver, ranking, recordScore, rematch, round, totals, undo, type Game } from './game'
import { addToHistory } from './storage'
import { leaderboard, playerStats } from './stats'

function playAll(g: Game, scoreOf: (playerIndex: number, cat: string) => number): Game {
  for (const cat of CATEGORY_IDS) {
    for (let i = 0; i < g.players.length; i++) {
      g = recordScore(g, cat, scoreOf(g.current, cat))
    }
  }
  return g
}

describe('priebeh hry', () => {
  it('vytvorí hru pre 1 – 10 hráčov a odmietne iné počty', () => {
    expect(createGame(['Anna']).players).toHaveLength(1)
    expect(createGame(['A', 'B', 'C', 'D', 'E', 'F']).players).toHaveLength(6)
    expect(createGame(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']).players).toHaveLength(10)
    expect(() => createGame([])).toThrow()
    expect(() => createGame(['  '])).toThrow()
    expect(() => createGame(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'])).toThrow()
  })

  it('striedanie hráčov po každom zápise', () => {
    let g = createGame(['Anna', 'Boris', 'Cyril'])
    expect(g.current).toBe(0)
    g = recordScore(g, 'ones', 3)
    expect(g.current).toBe(1)
    g = recordScore(g, 'chance', 20)
    expect(g.current).toBe(2)
    g = recordScore(g, 'sixes', 24)
    expect(g.current).toBe(0)
    expect(round(g)).toBe(2)
    expect(g.players[1].scores.chance).toBe(20)
  })

  it('kategóriu nemožno použiť dvakrát', () => {
    let g = createGame(['Anna'])
    g = recordScore(g, 'ones', 2)
    expect(() => recordScore(g, 'ones', 3)).toThrow()
  })

  it('bonus za hornú časť od 63 bodov', () => {
    let g = createGame(['Anna'])
    for (const [cat, s] of [['ones', 3], ['twos', 6], ['threes', 9], ['fours', 12], ['fives', 15], ['sixes', 18]] as const) {
      g = recordScore(g, cat, s)
    }
    expect(totals(g.players[0])).toMatchObject({ upper: 63, upperBonus: 35, total: 98 })
    g = undo(g)
    expect(totals(g.players[0])).toMatchObject({ upper: 45, upperBonus: 0 })
  })

  it('extra bonus za ďalšie päť rovnakých', () => {
    let g = createGame(['Anna'])
    g = recordScore(g, 'fiveKind', 50, true)
    g = recordScore(g, 'sixes', 30, true)
    expect(g.players[0].extraBonus).toBe(50)
    expect(totals(g.players[0]).total).toBe(130)
    g = undo(g)
    expect(g.players[0].extraBonus).toBe(0)
    // bez 50 bodov v Päť rovnakých bonus nie je
    let h = createGame(['Boris'])
    h = recordScore(h, 'fiveKind', 0)
    h = recordScore(h, 'chance', 30, true)
    expect(h.players[0].extraBonus).toBe(0)
  })

  it('späť vráti ťah správnemu hráčovi', () => {
    let g = createGame(['Anna', 'Boris'])
    g = recordScore(g, 'ones', 3)
    g = recordScore(g, 'twos', 4)
    g = undo(g)
    expect(g.current).toBe(1)
    expect(g.players[1].scores.twos).toBeUndefined()
    expect(undo(createGame(['X'])).moves).toHaveLength(0)
  })

  it('ukončenie hry, poradie a remíza', () => {
    let g = createGame(['Anna', 'Boris', 'Cyril'])
    g = playAll(g, (p) => [5, 3, 5][p])
    expect(isGameOver(g)).toBe(true)
    expect(g.finishedAt).toBeDefined()
    expect(g.moves).toHaveLength(39)
    expect(() => recordScore(g, 'ones', 1)).toThrow()
    const r = ranking(g)
    expect(r.map((x) => x.place)).toEqual([1, 1, 3])
    expect(r[2].player.name).toBe('Boris')
    expect(r[0].total).toBe(65)
    const again = rematch(g)
    expect(again.players.map((p) => p.name)).toEqual(['Anna', 'Boris', 'Cyril'])
    expect(again.moves).toHaveLength(0)
  })

  it('história, rebríček a štatistiky', () => {
    const a = playAll(createGame(['Anna', 'Boris']), (p) => (p === 0 ? 10 : 2))
    const b = playAll(createGame(['anna', 'Boris']), (p) => (p === 0 ? 1 : 9))
    let h = addToHistory([], a)
    h = addToHistory(h, a)
    expect(h).toHaveLength(1)
    h = addToHistory(h, b)
    expect(h).toHaveLength(2)
    const lb = leaderboard(h)
    expect(lb[0]).toMatchObject({ name: 'Anna', total: 130 })
    const stats = playerStats(h)
    const anna = stats.find((s) => s.name.toLowerCase() === 'anna')!
    expect(anna).toMatchObject({ games: 2, wins: 1, best: 130, average: 72 })
  })
})
