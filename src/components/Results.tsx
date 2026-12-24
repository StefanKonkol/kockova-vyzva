import { points } from '../game/format'
import { type Game, ranking } from '../game/game'
import { Button } from './ui'

const COLORS = ['#e8b64c', '#ffffff', '#7fd1a3', '#f87171', '#60a5fa']

/** „Anna, Boris a Cyril“ */
const joinNames = (n: string[]) => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} a ${n[n.length - 1]}`)

const PIECES = Array.from({ length: 60 }, (_, i) => ({
  left: Math.random() * 100,
  delay: Math.random() * 1.2,
  duration: 2.4 + Math.random() * 2,
  color: COLORS[i % COLORS.length],
}))

function Confetti() {
  const pieces = PIECES
  return (
    <>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti"
          style={{ left: `${p.left}vw`, background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }}
        />
      ))}
    </>
  )
}

export function Results({ game, onRematch, onNew, onUndo, onClose }: { game: Game; onRematch: () => void; onNew: () => void; onUndo: () => void; onClose: () => void }) {
  const r = ranking(game)
  const winners = r.filter((x) => x.place === 1)
  const solo = game.players.length === 1
  const title = solo ? 'Hra skončila' : winners.length > 1 ? 'Remíza!' : 'Víťaz'

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true">
      <Confetti />
      <div className="anim-rise relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center shadow-2xl sm:rounded-3xl dark:bg-stone-900">
        <div className="anim-pop mx-auto mb-2 text-6xl" aria-hidden="true">🏆</div>
        <p className="text-sm font-semibold tracking-wide text-felt-600 uppercase dark:text-felt-300">{title}</p>
        <h2 className={`anim-pop font-extrabold ${winners.length > 2 ? 'text-xl' : 'text-3xl'} text-stone-900 dark:text-white`} style={{ animationDelay: '0.15s' }}>
          {joinNames(winners.map((w) => w.player.name))}
        </h2>
        <p className="mb-5 text-stone-500 dark:text-stone-400">{points(winners[0].total)}</p>

        {!solo && (
          <ol className="mb-5 divide-y divide-stone-100 rounded-2xl bg-stone-50 text-left dark:divide-white/5 dark:bg-white/5">
            {r.map(({ player, total, place }) => (
              <li key={player.id} className="flex items-center gap-3 px-4 py-2.5">
                <span
                  className={`flex size-7 items-center justify-center rounded-full text-sm font-bold ${
                    place === 1 ? 'bg-gold text-stone-900' : 'bg-stone-200 text-stone-600 dark:bg-white/10 dark:text-stone-300'
                  }`}
                >
                  {place}
                </span>
                <span className="flex-1 truncate font-medium text-stone-800 dark:text-stone-100">{player.name}</span>
                <span className="font-bold tabular-nums text-stone-900 dark:text-white">{total}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="flex flex-col gap-2">
          <Button className="min-h-12 text-lg" onClick={onRematch}>
            Hrať znova
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={onUndo}>
              Opraviť zápis
            </Button>
            <Button variant="secondary" onClick={onNew}>
              Nová hra
            </Button>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Zobraziť tabuľku
          </Button>
        </div>
      </div>
    </div>
  )
}
