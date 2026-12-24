import { useEffect, useRef } from 'react'
import { LOWER, UPPER, UPPER_BONUS, UPPER_BONUS_THRESHOLD, type Category, type CategoryId } from '../game/categories'
import { type Game, totals } from '../game/game'

interface Props {
  game: Game
  onPick: (category: CategoryId) => void
}

export function ScoreSheet({ game, onPick }: Props) {
  const { players, current } = game
  const t = players.map(totals)
  const done = !!game.finishedAt
  const scroller = useRef<HTMLDivElement>(null)
  const activeHead = useRef<HTMLTableCellElement>(null)
  const lastMove = game.moves[game.moves.length - 1]

  const row = (c: Category) => (
    <tr key={c.id} className="border-t border-stone-100 dark:border-white/5">
      <th scope="row" className={`sticky left-0 z-10 bg-white py-0 pr-1 pl-3 text-left font-medium ${many ? 'text-sm' : ''} text-stone-700 dark:bg-stone-900 dark:text-stone-200`}>
        <span className="block truncate">{c.name}</span>
      </th>
      {players.map((p, i) => {
        const v = p.scores[c.id]
        const active = !done && i === current
        const fresh = lastMove && lastMove.playerIndex === i && lastMove.category === c.id
        if (v === undefined && active) {
          return (
            <td key={p.id} className="bg-felt-50 p-0.5 dark:bg-felt-500/10">
              <button
                onClick={() => onPick(c.id)}
                aria-label={`Zapísať ${c.name} pre hráča ${p.name}`}
                className="h-10 w-full rounded-lg border-2 border-dashed border-felt-500/50 text-felt-600 transition hover:border-felt-500 hover:bg-felt-500/10 active:scale-95 dark:text-felt-300"
              >
                +
              </button>
            </td>
          )
        }
        return (
          <td
            key={p.id}
            className={`h-11 text-center text-base tabular-nums ${active ? 'bg-felt-50 dark:bg-felt-500/10' : ''} ${
              v === 0 ? 'text-stone-300 dark:text-stone-600' : 'text-stone-900 dark:text-white'
            } ${fresh ? 'anim-pop font-bold' : ''}`}
          >
            {v === undefined ? '' : v === 0 ? '–' : v}
          </td>
        )
      })}
    </tr>
  )

  const sumRow = (label: string, values: (number | string)[], strong = false, hint?: string) => (
    <tr className={`border-t ${strong ? 'border-stone-300 dark:border-white/20' : 'border-stone-200 dark:border-white/10'}`}>
      <th scope="row" className={`sticky left-0 z-10 py-2 pr-1 pl-3 text-left dark:bg-stone-900 ${strong ? 'bg-white text-base font-bold text-stone-900 dark:text-white' : 'bg-white text-sm font-semibold text-stone-500 dark:text-stone-400'}`}>
        {label}
        {hint && <span className="block text-[11px] font-normal text-stone-400">{hint}</span>}
      </th>
      {values.map((v, i) => (
        <td
          key={i}
          className={`text-center tabular-nums ${!done && i === current ? 'bg-felt-50 dark:bg-felt-500/10' : ''} ${
            strong ? 'text-lg font-bold text-stone-900 dark:text-white' : 'text-sm font-semibold text-stone-500 dark:text-stone-400'
          }`}
        >
          {v}
        </td>
      ))}
    </tr>
  )

  const many = players.length > 4
  // Pri viac ako 6 hráčoch sa tabuľka posúva do strany, prvý stĺpec ostáva na mieste.
  const crowded = players.length > 6

  // Stĺpec hráča na rade udržíme vždy viditeľný.
  useEffect(() => {
    const box = scroller.current
    const th = activeHead.current
    if (!box || !th || box.scrollWidth <= box.clientWidth) return
    const label = (box.querySelector('thead th') as HTMLElement | null)?.offsetWidth ?? 0
    const left = th.offsetLeft - label
    const right = th.offsetLeft + th.offsetWidth - box.clientWidth
    if (box.scrollLeft > left) box.scrollTo({ left, behavior: 'smooth' })
    else if (box.scrollLeft < right) box.scrollTo({ left: right, behavior: 'smooth' })
  }, [current, players.length])
  const showExtra = t.some((x) => x.extraBonus > 0)

  return (
    <div ref={scroller} className="overflow-x-auto overscroll-x-contain rounded-2xl bg-white shadow-xl shadow-black/20 ring-1 ring-black/5 dark:bg-stone-900 dark:ring-white/10">
      <table
        className="w-full table-fixed border-collapse"
        style={crowded ? { minWidth: `calc(6.75rem + ${players.length * 3}rem)` } : undefined}
      >
        <colgroup>
          <col className={many ? 'w-[6.75rem] sm:w-40' : ''} />
          {players.map((p) => (
            <col key={p.id} className={many ? '' : 'w-[4.5rem] sm:w-24'} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-white px-3 py-2 text-left text-xs font-semibold tracking-wide text-stone-400 uppercase dark:bg-stone-900">
              Kategória
            </th>
            {players.map((p, i) => {
              const active = !done && i === current
              return (
                <th key={p.id} ref={active ? activeHead : undefined} scope="col" className={`px-0.5 py-2 ${active ? 'bg-felt-50 dark:bg-felt-500/10' : ''}`}>
                  <span
                    className={`block truncate rounded-full px-1 py-1 font-bold ${many ? 'text-[11px]' : 'text-xs'} ${
                      active ? 'bg-felt-600 text-white shadow dark:bg-felt-500' : 'text-stone-600 dark:text-stone-300'
                    }`}
                    title={p.name}
                  >
                    {p.name}
                  </span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {UPPER.map(row)}
          {sumRow(
            'Súčet hore',
            t.map((x) => x.upper),
            false,
            `bonus od ${UPPER_BONUS_THRESHOLD}`,
          )}
          {sumRow(
            'Bonus',
            t.map((x) => (x.upperBonus ? `+${x.upperBonus}` : '–')),
            false,
            `+${UPPER_BONUS} bodov`,
          )}
          {LOWER.map(row)}
          {showExtra && sumRow('Extra bonus', t.map((x) => (x.extraBonus ? `+${x.extraBonus}` : '')), false, 'ďalší Kniffel')}
          {sumRow('Spolu', t.map((x) => x.total), true)}
        </tbody>
      </table>
    </div>
  )
}
