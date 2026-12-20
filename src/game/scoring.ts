import {
  type CategoryId,
  FIVE_KIND_SCORE,
  LARGE_STRAIGHT_SCORE,
  SMALL_STRAIGHT_SCORE,
  getCategory,
} from './categories'

export type Dice = number[]

export function isValidDice(dice: Dice): boolean {
  return dice.length === 5 && dice.every((d) => Number.isInteger(d) && d >= 1 && d <= 6)
}

export function counts(dice: Dice): number[] {
  const c = [0, 0, 0, 0, 0, 0, 0]
  for (const d of dice) c[d]++
  return c
}

const sum = (dice: Dice) => dice.reduce((a, b) => a + b, 0)

function hasRun(dice: Dice, length: number): boolean {
  const set = new Set(dice)
  let run = 0
  for (let v = 1; v <= 6; v++) {
    run = set.has(v) ? run + 1 : 0
    if (run >= length) return true
  }
  return false
}

export function isFiveKind(dice: Dice): boolean {
  return isValidDice(dice) && dice.every((d) => d === dice[0])
}

/** Body, ktoré by hod získal v danej kategórii. */
export function scoreFor(category: CategoryId, dice: Dice): number {
  if (!isValidDice(dice)) return 0
  const c = counts(dice)
  const max = Math.max(...c)
  const cat = getCategory(category)
  if (cat.face) return c[cat.face] * cat.face

  switch (category) {
    case 'threeKind':
      return max >= 3 ? sum(dice) : 0
    case 'fourKind':
      return max >= 4 ? sum(dice) : 0
    case 'twoPairs': {
      const pairs: number[] = []
      for (let v = 6; v >= 1; v--) if (c[v] >= 2) pairs.push(v)
      return pairs.length >= 2 ? (pairs[0] + pairs[1]) * 2 : 0
    }
    case 'smallStraight':
      return hasRun(dice, 4) ? SMALL_STRAIGHT_SCORE : 0
    case 'largeStraight':
      return hasRun(dice, 5) ? LARGE_STRAIGHT_SCORE : 0
    case 'fiveKind':
      return max === 5 ? FIVE_KIND_SCORE : 0
    case 'evens':
      return dice.filter((d) => d % 2 === 0).reduce((a, b) => a + b, 0)
    case 'chance':
      return sum(dice)
    default:
      return 0
  }
}

/** Možné hodnoty v hornej časti (0×, 1× … 5× hodnota kocky). */
export function upperOptions(face: number): number[] {
  return [0, 1, 2, 3, 4, 5].map((n) => n * face)
}
