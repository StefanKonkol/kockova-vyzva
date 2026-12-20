import { useState } from 'react'
import { formatDate, plural } from '../game/format'
import type { FinishedGame } from '../game/storage'
import { leaderboard, playerStats } from '../game/stats'
import { Button, Card } from './ui'

type Tab = 'leaderboard' | 'stats' | 'history'
const TABS: [Tab, string][] = [
  ['leaderboard', 'Rebríček'],
  ['stats', 'Štatistiky'],
  ['history', 'História'],
]

export function Overview({ history, onClear }: { history: FinishedGame[]; onClear: () => void }) {
  const [tab, setTab] = useState<Tab>('leaderboard')
  const [confirm, setConfirm] = useState(false)

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pb-10">
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/20 p-1" role="tablist">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-10 rounded-xl text-sm font-semibold transition ${tab === id ? 'bg-white text-stone-900 shadow dark:bg-felt-500 dark:text-white' : 'text-white/80 hover:bg-white/10'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {history.length === 0 ? (
        <Card className="p-6 text-center text-stone-500 dark:text-stone-400">Zatiaľ ste nedohrali žiadnu hru.</Card>
      ) : (
        <>
          {tab === 'leaderboard' && <LeaderboardView history={history} />}
          {tab === 'stats' && <StatsView history={history} />}
          {tab === 'history' && (
            <>
              <HistoryView history={history} />
              {confirm ? (
                <Card className="flex items-center justify-between gap-2 p-3">
                  <span className="text-sm text-stone-700 dark:text-stone-200">Naozaj vymazať celú históriu?</span>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => setConfirm(false)}>Nie</Button>
                    <Button variant="danger" onClick={() => { onClear(); setConfirm(false) }}>Vymazať</Button>
                  </div>
                </Card>
              ) : (
                <Button variant="secondary" className="self-center" onClick={() => setConfirm(true)}>
                  Vymazať históriu
                </Button>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}

function LeaderboardView({ history }: { history: FinishedGame[] }) {
  const lb = leaderboard(history)
  return (
    <Card className="overflow-hidden">
      <ol className="divide-y divide-stone-100 dark:divide-white/5">
        {lb.map((e, i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-3">
            <span className={`flex size-8 items-center justify-center rounded-full text-sm font-bold ${i === 0 ? 'bg-gold text-stone-900' : i < 3 ? 'bg-stone-200 text-stone-700 dark:bg-white/15 dark:text-stone-100' : 'text-stone-400'}`}>
              {i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-stone-900 dark:text-white">{e.name}</span>
              <span className="text-xs text-stone-400">{formatDate(e.date)}</span>
            </span>
            <span className="text-lg font-bold tabular-nums text-stone-900 dark:text-white">{e.total}</span>
          </li>
        ))}
      </ol>
    </Card>
  )
}

function StatsView({ history }: { history: FinishedGame[] }) {
  const stats = playerStats(history)
  return (
    <div className="flex flex-col gap-3">
      {stats.map((s) => (
        <Card key={s.name} className="p-4">
          <div className="mb-2 flex items-baseline justify-between">
            <h3 className="truncate text-lg font-bold text-stone-900 dark:text-white">{s.name}</h3>
            <span className="text-sm text-stone-400">
              {s.games} {plural(s.games, 'hra', 'hry', 'hier')}
            </span>
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              ['Výhry', s.wins],
              ['Najlepšie', s.best],
              ['Priemer', s.average],
              ['Úspešnosť', s.games ? `${Math.round((s.wins / s.games) * 100)} %` : '–'],
              ['Bonusy hore', s.bonuses],
              ['Päť rovnakých', s.fiveKinds],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-stone-50 py-2 dark:bg-white/5">
                <dt className="text-[11px] text-stone-500 dark:text-stone-400">{label}</dt>
                <dd className="text-lg font-bold tabular-nums text-stone-900 dark:text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ))}
    </div>
  )
}

function HistoryView({ history }: { history: FinishedGame[] }) {
  return (
    <div className="flex flex-col gap-2">
      {history.map((g) => (
        <Card key={g.id} className="p-4">
          <div className="mb-2 text-xs text-stone-400">{formatDate(g.finishedAt)}</div>
          <ol className="space-y-1">
            {g.players.map((p) => (
              <li key={p.name} className="flex items-center gap-2 text-sm">
                <span className={`w-5 text-center font-bold ${p.place === 1 ? 'text-gold' : 'text-stone-400'}`}>{p.place}.</span>
                <span className="flex-1 truncate text-stone-800 dark:text-stone-100">{p.name}</span>
                <span className="font-semibold tabular-nums text-stone-900 dark:text-white">{p.total}</span>
              </li>
            ))}
          </ol>
        </Card>
      ))}
    </div>
  )
}
