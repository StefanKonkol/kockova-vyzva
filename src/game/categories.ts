export type CategoryId =
  | 'ones'
  | 'twos'
  | 'threes'
  | 'fours'
  | 'fives'
  | 'sixes'
  | 'threeKind'
  | 'fourKind'
  | 'twoPairs'
  | 'smallStraight'
  | 'largeStraight'
  | 'fiveKind'
  | 'evens'
  | 'chance'

export type Section = 'upper' | 'lower'

export interface Category {
  id: CategoryId
  section: Section
  name: string
  short: string
  rule: string
  /** Hodnota kocky pre hornú časť (1 – 6). */
  face?: number
}

export const UPPER_BONUS_THRESHOLD = 63
export const UPPER_BONUS = 35
export const FIVE_KIND_SCORE = 50
export const EXTRA_FIVE_KIND_BONUS = 50
export const SMALL_STRAIGHT_SCORE = 30
export const LARGE_STRAIGHT_SCORE = 40

export const CATEGORIES: Category[] = [
  { id: 'ones', section: 'upper', face: 1, name: 'Jednotky', short: '1', rule: 'Súčet všetkých jednotiek.' },
  { id: 'twos', section: 'upper', face: 2, name: 'Dvojky', short: '2', rule: 'Súčet všetkých dvojok.' },
  { id: 'threes', section: 'upper', face: 3, name: 'Trojky', short: '3', rule: 'Súčet všetkých trojok.' },
  { id: 'fours', section: 'upper', face: 4, name: 'Štvorky', short: '4', rule: 'Súčet všetkých štvoriek.' },
  { id: 'fives', section: 'upper', face: 5, name: 'Päťky', short: '5', rule: 'Súčet všetkých päťiek.' },
  { id: 'sixes', section: 'upper', face: 6, name: 'Šestky', short: '6', rule: 'Súčet všetkých šestiek.' },
  { id: 'threeKind', section: 'lower', name: 'Trojica', short: '3×', rule: 'Aspoň tri rovnaké kocky. Počíta sa súčet všetkých kociek.' },
  { id: 'fourKind', section: 'lower', name: 'Štvorica', short: '4×', rule: 'Aspoň štyri rovnaké kocky. Počíta sa súčet všetkých kociek.' },
  { id: 'twoPairs', section: 'lower', name: 'Dva páry', short: '2P', rule: 'Dva páry rôznych hodnôt. Počíta sa súčet štyroch kociek v pároch.' },
  { id: 'smallStraight', section: 'lower', name: 'Malá postupka', short: 'MP', rule: `Štyri čísla za sebou (napr. 2-3-4-5). Za ${SMALL_STRAIGHT_SCORE} bodov.` },
  { id: 'largeStraight', section: 'lower', name: 'Veľká postupka', short: 'VP', rule: `Päť čísel za sebou (1 – 5 alebo 2 – 6). Za ${LARGE_STRAIGHT_SCORE} bodov.` },
  { id: 'fiveKind', section: 'lower', name: 'Päť rovnakých', short: '5×', rule: `Všetkých päť kociek rovnakých. Za ${FIVE_KIND_SCORE} bodov.` },
  { id: 'evens', section: 'lower', name: 'Párne kocky', short: 'PK', rule: 'Súčet kociek s párnou hodnotou (2, 4, 6).' },
  { id: 'chance', section: 'lower', name: 'Voľný súčet', short: 'Σ', rule: 'Ľubovoľný hod. Počíta sa súčet všetkých kociek.' },
]

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id)
export const UPPER = CATEGORIES.filter((c) => c.section === 'upper')
export const LOWER = CATEGORIES.filter((c) => c.section === 'lower')

export function getCategory(id: CategoryId): Category {
  const c = CATEGORIES.find((x) => x.id === id)
  if (!c) throw new Error(`Neznáma kategória: ${id}`)
  return c
}
