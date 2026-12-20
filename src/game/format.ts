/** Slovenské skloňovanie podľa čísla: 1 bod, 2 – 4 body, 0 alebo 5+ bodov. */
export function plural(n: number, one: string, few: string, many: string): string {
  const a = Math.abs(n)
  if (a === 1) return one
  if (a >= 2 && a <= 4) return few
  return many
}

export const points = (n: number) => `${n} ${plural(n, 'bod', 'body', 'bodov')}`

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleString('sk-SK', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
