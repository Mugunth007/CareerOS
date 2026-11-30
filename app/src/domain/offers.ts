// Comparing offers (#358, docs/specs/offers.md): code, never Claude. Only plain sums of the person's own figures, per
// currency. Different currencies are never converted, an hourly figure is never summed, and equity is never valued.
// CareerOS has no salary data (PRD 9.5).
import type { Offer, OfferItem } from '../model/types'

/** One offer as the comparison shows it. */
interface OfferColumn {
  offer: Offer
  /** First-year cash by currency: base for a year, a yearly bonus, and sign-on. From the person's figures only. */
  firstYear: Record<string, number>
  /** The one-off part of the first year (sign-on), by currency: it won't come again in year two. */
  oneOff: Record<string, number>
  /** It has an hourly figure, which isn't summed: the hours aren't known. */
  hourly: boolean
  /** Equity as typed: the grant, the vesting and the cliff. Never a value. */
  equity: OfferItem[]
}

export interface Comparison {
  columns: OfferColumn[]
  /** The offers use more than one currency, so they aren't compared on one scale. */
  mixedCurrencies: boolean
}

/** A cash figure for one year: a monthly figure times 12, a yearly or one-off figure as it is; hourly gives null. */
function forYear(item: OfferItem): number | null {
  if (item.period === 'hour') return null
  return item.period === 'month' ? item.amount * 12 : item.amount
}

/** Lines the offers up and sums each one's first-year cash per currency. */
export function compareOffers(offers: Offer[]): Comparison {
  const columns = offers.map((offer): OfferColumn => {
    const firstYear: Record<string, number> = {}
    const oneOff: Record<string, number> = {}
    let hourly = false
    for (const item of offer.items) {
      if (item.kind === 'equity' || item.kind === 'other' || !item.currency) continue
      // A bonus paid more often than once a year counts for the year; a sign-on once.
      const amount = forYear(item)
      if (amount === null) {
        hourly = true
        continue
      }
      firstYear[item.currency] = (firstYear[item.currency] ?? 0) + amount
      if (item.kind === 'sign-on') oneOff[item.currency] = (oneOff[item.currency] ?? 0) + amount
    }
    return { offer, firstYear, oneOff, hourly, equity: offer.items.filter((i) => i.kind === 'equity') }
  })
  const currencies = new Set(columns.flatMap((c) => Object.keys(c.firstYear)))
  return { columns, mixedCurrencies: currencies.size > 1 }
}

/**
 * Every figure the person typed and every sum code made from them, with each offer's company and role: the pay figures
 * and names a coach may repeat about the person's offers.
 */
export function ownFigures(offers: Offer[]): string[] {
  const c = compareOffers(offers)
  return [
    ...offers.map((o) => `${o.company} ${o.role}`.trim()),
    ...offers.flatMap((o) => o.items.map((i) => `${i.currency ?? ''} ${i.amount}`)),
    ...c.columns.flatMap((col) => Object.entries(col.firstYear).map(([cur, n]) => `${cur} ${n}`))
  ]
}

/** Why an offer's fields can't be saved, or null. Amounts are the person's own numbers, as typed. */
export function offerProblem(
  o: Pick<Offer, 'company' | 'items'>
): 'company' | 'items' | 'amount' | 'currency' | 'label' | null {
  if (!o.company.trim()) return 'company'
  if (!o.items.length) return 'items'
  for (const i of o.items) {
    if (!Number.isFinite(i.amount) || i.amount < 0) return 'amount'
    if (i.kind !== 'equity' && !/^[A-Z]{3}$/.test(i.currency ?? '')) return 'currency'
    if (i.kind === 'equity' && i.currency !== undefined && !/^[A-Z]{3}$/.test(i.currency)) return 'currency'
    if (i.kind === 'other' && !i.label?.trim()) return 'label'
  }
  return null
}

/** A number as the person might type it: "180,000", "180000", "4 000". NaN when it isn't one. */
export function parseAmount(s: string): number {
  const t = s.replace(/[\s,_]/g, '').trim()
  return /^\d+(?:\.\d+)?$/.test(t) ? Number(t) : NaN
}
