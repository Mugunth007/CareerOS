// Calendar days as 'YYYY-MM-DD' strings, the form job dates are stored in.

const DAY = 86_400_000
const SHAPE = /^\d{4}-\d{2}-\d{2}$/

/** The day a moment falls on in the person's own time zone. */
export function localDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const toUtc = (day: string): number => (SHAPE.test(day) ? Date.parse(`${day}T00:00:00Z`) : NaN)

/** Whole days from `from` to `to` (negative when `to` is earlier), or undefined when either is not a real day. */
export function daysBetween(from: string | undefined, to: string): number | undefined {
  if (!from) return undefined
  const a = toUtc(from)
  const b = toUtc(to)
  return Number.isNaN(a) || Number.isNaN(b) ? undefined : Math.round((b - a) / DAY)
}
