import { useEffect, useState } from 'react'
import { CATEGORIES, type CategoryId } from './game/categories'
import { type Game, createGame, recordScore, rematch, round, undo } from './game/game'
import { addToHistory, storage, type FinishedGame } from './game/storage'
import { EntrySheet } from './components/EntrySheet'
import { Overview } from './components/Overview'
import { Results } from './components/Results'
import { Rules } from './components/Rules'
import { ScoreSheet } from './components/ScoreSheet'
import { Setup } from './components/Setup'
import { Button, Icon, IconButton } from './components/ui'
import { useTheme } from './hooks/useTheme'

type Screen = 'home' | 'game' | 'rules' | 'overview'

const TITLES: Record<Screen, string> = {
  home: 'Kocková výzva',
  game: 'Kocková výzva',
  rules: 'Pravidlá',
  overview: 'Prehľad',
}

export default function App() {
  const { theme, toggle } = useTheme()
  const [game, setGame] = useState<Game | null>(() => storage.loadGame())
  const [history, setHistory] = useState<FinishedGame[]>(() => storage.loadHistory())
  const [screen, setScreen] = useState<Screen>(() => (storage.loadGame() ? 'game' : 'home'))
  const [prev, setPrev] = useState<Screen>('home')
  const [picking, setPicking] = useState<CategoryId | null>(null)
  const [resultsHidden, setResultsHidden] = useState(false)

  useEffect(() => storage.saveGame(game), [game])


  const go = (s: Screen) => {
    setPrev(screen)
    setScreen(s)
  }

  const start = (names: string[]) => {
    storage.saveNames(names)
    setGame(createGame(names))
    setScreen('game')
  }

  const save = (score: number, fiveKind: boolean) => {
    if (!game || !picking) return
    const next = recordScore(game, picking, score, fiveKind)
    setGame(next)
    // Dokončenú hru uložíme do histórie.
    if (next.finishedAt) {
      const h = addToHistory(history, next)
      setHistory(h)
      storage.saveHistory(h)
    }
    setResultsHidden(false)
    setPicking(null)
  }

  const doUndo = () => {
    if (!game) return
    const last = game.moves[game.moves.length - 1]
    if (!last) return
    const g = undo(game)
    // Hra sa opravou znova otvorila – odstránime ju z histórie.
    if (game.finishedAt) {
      const h = history.filter((x) => x.id !== game.id)
      setHistory(h)
      storage.saveHistory(h)
    }
    setGame(g)
  }

  const current = game?.players[game.current]
  const showBack = screen === 'rules' || screen === 'overview'

  return (
    <div className="flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-1 px-2 py-2 text-white">
        {showBack ? (
          <IconButton label="Späť" onClick={() => setScreen(prev === screen ? 'home' : prev)}>
            {Icon.back}
          </IconButton>
        ) : screen === 'game' ? (
          <IconButton label="Hlavná ponuka" onClick={() => setScreen('home')}>
            {Icon.back}
          </IconButton>
        ) : (
          <span className="w-2" />
        )}
        <h1 className="flex-1 truncate text-lg font-bold tracking-tight">{TITLES[screen]}</h1>
        {screen !== 'rules' && (
          <IconButton label="Pravidlá" onClick={() => go('rules')}>
            {Icon.info}
          </IconButton>
        )}
        {screen !== 'overview' && (
          <IconButton label="Rebríček, štatistiky a história" onClick={() => go('overview')}>
            {Icon.chart}
          </IconButton>
        )}
        <IconButton label={theme === 'dark' ? 'Svetlý režim' : 'Tmavý režim'} onClick={toggle}>
          {theme === 'dark' ? Icon.sun : Icon.moon}
        </IconButton>
      </header>

      <main className="flex-1 pt-2">
        {screen === 'home' && (
          <Setup
            initialNames={game ? game.players.map((p) => p.name) : storage.loadNames()}
            hasSavedGame={!!game && !game.finishedAt}
            onStart={start}
            onResume={() => setScreen('game')}
          />
        )}
        {screen === 'rules' && <Rules />}
        {screen === 'overview' && (
          <Overview
            history={history}
            onClear={() => {
              setHistory([])
              storage.saveHistory([])
            }}
          />
        )}
        {screen === 'game' && game && current && (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-4">
            <div className="flex items-center justify-between gap-2 px-1 text-white">
              <div className="min-w-0">
                <div className="text-xs font-medium text-white/60 uppercase">
                  Kolo {round(game)} / {CATEGORIES.length}
                </div>
                <div className="truncate text-xl font-bold" aria-live="polite">
                  {game.finishedAt ? 'Koniec hry' : `Na rade: ${current.name}`}
                </div>
              </div>
              <Button
                variant="secondary"
                className="!bg-white/15 !text-white hover:!bg-white/25"
                onClick={doUndo}
                disabled={!game.moves.length}
              >
                {Icon.undo} Späť
              </Button>
            </div>
            <ScoreSheet game={game} onPick={setPicking} />
            {game.finishedAt ? (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => setResultsHidden(false)}>Výsledky</Button>
                <Button onClick={() => { setGame(rematch(game)); setResultsHidden(false) }}>Hrať znova</Button>
              </div>
            ) : (
              <p className="px-1 text-center text-xs text-white/60">Ťuknite na „+“ v stĺpci hráča, ktorý je na rade.</p>
            )}
          </div>
        )}
      </main>

      {picking && game && current && (
        <EntrySheet category={picking} player={current} onSave={save} onClose={() => setPicking(null)} />
      )}
      {screen === 'game' && game?.finishedAt && !resultsHidden && (
        <Results
          game={game}
          onRematch={() => setGame(rematch(game))}
          onNew={() => {
            setGame(null)
            setScreen('home')
          }}
          onUndo={doUndo}
          onClose={() => setResultsHidden(true)}
        />
      )}
    </div>
  )
}
