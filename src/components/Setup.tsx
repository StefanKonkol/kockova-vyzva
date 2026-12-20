import { useState } from 'react'
import { MAX_PLAYERS } from '../game/game'
import { Button, Card, Icon } from './ui'

interface Props {
  initialNames: string[]
  hasSavedGame: boolean
  onStart: (names: string[]) => void
  onResume: () => void
}

export function Setup({ initialNames, hasSavedGame, onStart, onResume }: Props) {
  const [names, setNames] = useState<string[]>(initialNames.length ? initialNames : ['Hráč 1', 'Hráč 2'])
  const filled = names.map((n) => n.trim()).filter(Boolean)
  const lower = filled.map((n) => n.toLocaleLowerCase('sk'))
  const duplicate = lower.some((n, i) => lower.indexOf(n) !== i)

  const update = (i: number, v: string) => setNames((ns) => ns.map((n, j) => (j === i ? v : n)))
  const remove = (i: number) => setNames((ns) => ns.filter((_, j) => j !== i))
  const add = () => setNames((ns) => [...ns, `Hráč ${ns.length + 1}`])

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pb-10">
      {hasSavedGame && (
        <Card className="anim-rise flex items-center justify-between gap-3 p-4">
          <div>
            <div className="font-semibold text-stone-900 dark:text-white">Rozohraná hra</div>
            <div className="text-sm text-stone-500 dark:text-stone-400">Pokračujte tam, kde ste skončili.</div>
          </div>
          <Button onClick={onResume}>Pokračovať</Button>
        </Card>
      )}

      <Card className="anim-rise p-4">
        <h2 className="mb-1 text-lg font-bold text-stone-900 dark:text-white">Nová hra</h2>
        <p className="mb-4 text-sm text-stone-500 dark:text-stone-400">
          Hádžte vlastnými kockami, body zapisujte sem. Hrať môže 1 až {MAX_PLAYERS} hráčov.
        </p>
        <ol className="flex flex-col gap-2">
          {names.map((name, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-6 text-center text-sm font-semibold text-stone-400">{i + 1}.</span>
              <input
                value={name}
                maxLength={16}
                onChange={(e) => update(i, e.target.value)}
                onFocus={(e) => e.target.select()}
                aria-label={`Meno hráča ${i + 1}`}
                className="min-h-11 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 text-base text-stone-900 outline-none focus:border-felt-500 focus:ring-2 focus:ring-felt-500/30 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
              <button
                onClick={() => remove(i)}
                disabled={names.length <= 1}
                aria-label={`Odstrániť hráča ${i + 1}`}
                className="inline-flex size-11 items-center justify-center rounded-xl text-stone-400 hover:bg-stone-100 hover:text-red-600 disabled:opacity-20 dark:hover:bg-white/10"
              >
                {Icon.x}
              </button>
            </li>
          ))}
        </ol>
        {names.length < MAX_PLAYERS && (
          <Button variant="ghost" onClick={add} className="mt-2 w-full">
            {Icon.plus} Pridať hráča
          </Button>
        )}
        {duplicate && <p className="mt-2 text-sm text-red-600 dark:text-red-400">Mená hráčov sa nesmú opakovať.</p>}
        <Button className="mt-4 w-full text-lg" disabled={!filled.length || duplicate} onClick={() => onStart(filled)}>
          Začať hru
        </Button>
      </Card>
    </div>
  )
}
