import { useState } from 'react'
import { type CategoryId, FIVE_KIND_SCORE, FULL_HOUSE_SCORE, LARGE_STRAIGHT_SCORE, SMALL_STRAIGHT_SCORE, getCategory } from '../game/categories'
import { plural, points } from '../game/format'
import type { Player } from '../game/game'
import { isFiveKind, scoreFor, upperOptions } from '../game/scoring'
import { Sheet } from './Sheet'
import { Button, DieFace } from './ui'

interface Props {
  category: CategoryId
  player: Player
  onSave: (score: number, fiveKindRolled: boolean) => void
  onClose: () => void
}

const FIXED: Partial<Record<CategoryId, number>> = {
  fullHouse: FULL_HOUSE_SCORE,
  smallStraight: SMALL_STRAIGHT_SCORE,
  largeStraight: LARGE_STRAIGHT_SCORE,
  fiveKind: FIVE_KIND_SCORE,
}

export function EntrySheet({ category, player, onSave, onClose }: Props) {
  const cat = getCategory(category)
  const fixed = FIXED[category]
  const bonusPossible = player.scores.fiveKind === FIVE_KIND_SCORE && category !== 'fiveKind'

  return (
    <Sheet
      onClose={onClose}
      title={
        <>
          {cat.name}
          <span className="block text-sm font-medium text-stone-500 dark:text-stone-400">{player.name}</span>
        </>
      }
    >
      <p className="mb-4 rounded-xl bg-stone-50 px-3 py-2 text-sm text-stone-600 dark:bg-white/5 dark:text-stone-300">{cat.rule}</p>

      {cat.face ? (
        <UpperEntry face={cat.face} bonusPossible={bonusPossible} onSave={onSave} />
      ) : fixed !== undefined ? (
        <div className="grid grid-cols-1 gap-2">
          <Button className="min-h-14 text-lg" onClick={() => onSave(fixed, category === 'fiveKind')}>
            Mám to · {points(fixed)}
          </Button>
        </div>
      ) : (
        <DiceEntry category={category} bonusPossible={bonusPossible} onSave={onSave} />
      )}

      <Button variant="danger" className="mt-3 w-full" onClick={() => onSave(0, false)}>
        Škrtnúť (0 bodov)
      </Button>
    </Sheet>
  )
}

function UpperEntry({ face, bonusPossible, onSave }: { face: number; bonusPossible: boolean; onSave: Props['onSave'] }) {
  return (
    <>
      <p className="mb-2 text-sm font-semibold text-stone-700 dark:text-stone-200">Koľko kociek s hodnotou {face} padlo?</p>
      <div className="grid grid-cols-5 gap-2">
        {upperOptions(face)
          .slice(1)
          .map((score, i) => (
            <button
              key={score}
              onClick={() => onSave(score, i + 1 === 5)}
              className="flex flex-col items-center gap-1 rounded-xl bg-felt-50 py-2 font-bold text-felt-700 ring-1 ring-felt-500/20 transition hover:bg-felt-500/15 active:scale-95 dark:bg-felt-500/10 dark:text-felt-300"
            >
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400">{i + 1}×</span>
              <span className="text-xl tabular-nums">{score}</span>
            </button>
          ))}
      </div>
      {bonusPossible && (
        <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">Pri 5× je to Kniffel a získate aj extra bonus +50 bodov.</p>
      )}
    </>
  )
}

function DiceEntry({ category, bonusPossible, onSave }: { category: CategoryId; bonusPossible: boolean; onSave: Props['onSave'] }) {
  const [dice, setDice] = useState<number[]>([])
  const complete = dice.length === 5
  const score = complete ? scoreFor(category, dice) : 0
  const five = complete && isFiveKind(dice)

  return (
    <>
      <p className="mb-2 text-sm font-semibold text-stone-700 dark:text-stone-200">Zadajte hodené kocky:</p>
      <div className="mb-3 flex justify-between gap-2" aria-live="polite">
        {[0, 1, 2, 3, 4].map((i) => (
          <button
            key={i}
            onClick={() => setDice((d) => d.filter((_, j) => j !== i))}
            disabled={dice[i] === undefined}
            aria-label={dice[i] ? `Kocka ${i + 1}: ${dice[i]}, odstrániť` : `Kocka ${i + 1}: prázdna`}
            className="flex aspect-square flex-1 items-center justify-center rounded-xl border-2 border-dashed border-stone-200 dark:border-white/10"
          >
            {dice[i] && <DieFace value={dice[i]} size={48} className="anim-pop drop-shadow" />}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((v) => (
          <button
            key={v}
            onClick={() => setDice((d) => (d.length < 5 ? [...d, v] : d))}
            disabled={complete}
            aria-label={`Pridať ${v}`}
            className="flex aspect-square items-center justify-center rounded-xl bg-felt-700 transition hover:bg-felt-600 active:scale-90 disabled:opacity-30"
          >
            <DieFace value={v} size={36} />
          </button>
        ))}
      </div>
      {five && (
        <p className="anim-pop mt-3 text-center text-lg font-extrabold text-felt-600 dark:text-felt-300">Kniffel!</p>
      )}
      <Button
        className="mt-4 min-h-14 w-full text-lg"
        disabled={!complete}
        onClick={() => onSave(score, five)}
      >
        {complete ? `Zapísať ${points(score)}${five && bonusPossible ? ' + bonus 50' : ''}` : `Zostáva zadať ${5 - dice.length} ${plural(5 - dice.length, 'kocku', 'kocky', 'kociek')}`}
      </Button>
    </>
  )
}
