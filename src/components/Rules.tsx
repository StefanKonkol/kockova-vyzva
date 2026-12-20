import {
  CATEGORIES,
  EXTRA_FIVE_KIND_BONUS,
  LOWER,
  UPPER,
  UPPER_BONUS,
  UPPER_BONUS_THRESHOLD,
  type Category,
} from '../game/categories'
import { Card } from './ui'

const Item = ({ c }: { c: Category }) => (
  <li className="flex gap-3 py-2">
    <span className="w-28 shrink-0 font-semibold text-stone-900 dark:text-white">{c.name}</span>
    <span className="text-stone-600 dark:text-stone-300">{c.rule}</span>
  </li>
)

export function Rules() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pb-10 text-sm">
      <Card className="p-4">
        <h2 className="mb-2 text-lg font-bold text-stone-900 dark:text-white">Ako sa hrá</h2>
        <ul className="list-disc space-y-1 pl-5 text-stone-600 dark:text-stone-300">
          <li>Hrá sa s piatimi šesťstennými kockami.</li>
          <li>V jednom ťahu môžete hádzať najviac trikrát. Po každom hode si ľubovoľné kocky odložíte a ostatné hodíte znova.</li>
          <li>Na konci ťahu zapíšete výsledok do jednej voľnej kategórie. Každú kategóriu možno použiť iba raz.</li>
          <li>Ak sa hod do žiadnej kategórie nehodí, jednu kategóriu škrtnete (0 bodov).</li>
          <li>Hra má {CATEGORIES.length} kôl. Vyhráva hráč s najvyšším súčtom bodov.</li>
          <li>Aplikácia sama vypočíta body, súčty aj bonusy. Chybný zápis opravíte tlačidlom Späť.</li>
        </ul>
      </Card>
      <Card className="p-4">
        <h2 className="mb-1 text-lg font-bold text-stone-900 dark:text-white">Horná časť</h2>
        <ul className="divide-y divide-stone-100 dark:divide-white/5">
          {UPPER.map((c) => <Item key={c.id} c={c} />)}
        </ul>
        <p className="mt-2 rounded-xl bg-felt-50 px-3 py-2 text-felt-700 dark:bg-felt-500/10 dark:text-felt-300">
          <strong>Bonus:</strong> ak súčet hornej časti dosiahne aspoň {UPPER_BONUS_THRESHOLD} bodov (napr. tri kusy z každej hodnoty), získate +{UPPER_BONUS} bodov.
        </p>
      </Card>
      <Card className="p-4">
        <h2 className="mb-1 text-lg font-bold text-stone-900 dark:text-white">Dolná časť</h2>
        <ul className="divide-y divide-stone-100 dark:divide-white/5">
          {LOWER.map((c) => <Item key={c.id} c={c} />)}
        </ul>
        <p className="mt-2 rounded-xl bg-felt-50 px-3 py-2 text-felt-700 dark:bg-felt-500/10 dark:text-felt-300">
          <strong>Extra bonus:</strong> ak už máte v kategórii Päť rovnakých zapísaných 50 bodov a hodíte ďalších päť rovnakých kociek, získate navyše +{EXTRA_FIVE_KIND_BONUS} bodov a hod zapíšete do inej voľnej kategórie.
        </p>
      </Card>
    </div>
  )
}
