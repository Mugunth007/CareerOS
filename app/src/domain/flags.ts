import type { BreakLabel, CareerBreak, Id, Position, Rec } from '../model/types'

// Things a reader may ask about (PRD 6.5, 9.10), found by code from the dates and titles of the person's roles that are
// not rejected: a job held under a year, overlapping dates, and a gap of more than six months. A gap the person has
// recorded as a career break is a quiet 'break' row instead, with the break's label and dates and never its private
// reason. The person writes any explanation in their own words; nothing here, and no coach, supplies a reason.

export interface Flag {
  /** Stable for the same roles, so the person's explanation stays with its flag. */
  key: string
  kind: 'short' | 'overlap' | 'gap' | 'break'
  /** The roles it is about, in order. One role for a short job, or for a gap since the last role ended. */
  ids: Id[]
  /** For a gap, the months no career break covers; for a break row, the months of the gap it covers. */
  months: number
  /** A break row's career break: its label and dates as the person wrote them. Never its private reason. */
  brk?: { label: BreakLabel; start: string; end?: string }
}

/** A date as a month count, and whether it gave a month ('YYYY-MM' or "present") or only a year. */
function monthOf(d: string | undefined, today: Date, end: boolean): { m: number; exact: boolean } | undefined {
  if (!d) return undefined
  if (/^(?:present|current|now)$/i.test(d.trim()))
    return { m: today.getFullYear() * 12 + today.getMonth(), exact: true }
  const x = /^(\d{4})(?:-(\d{2}))?$/.exec(d.trim())
  if (!x) return undefined
  // A year alone is read the kindest way: a start in January and an end in December, so it never makes a gap.
  const mm = x[2] ? Number(x[2]) - 1 : end ? 11 : 0
  return { m: Number(x[1]) * 12 + mm, exact: !!x[2] }
}

interface Span {
  p: Position
  a: { m: number; exact: boolean }
  b: { m: number; exact: boolean }
  current: boolean
}

/** The most months off between roles, or since the last one ended, before it is a flag. */
const GAP_MONTHS = 6
/** A role held fewer months than this (counting its first and last month) is a short job. */
const SHORT_MONTHS = 12
/** Roles that overlap by fewer months than this are a hand-over, not an overlap. */
const OVERLAP_MONTHS = 2

/** A career break as a span of months. An end left open is read as going on now, the kindest way. */
function breakSpan(b: CareerBreak, today: Date): { a: number; b: number } | undefined {
  const a = monthOf(b.start, today, false)
  const e = monthOf(b.end ?? 'present', today, true)
  return a && e && e.m >= a.m ? { a: a.m, b: e.m } : undefined
}

/**
 * The flags in the person's roles, in order: short jobs, then overlaps, then gaps. Only dates written to the month can
 * make a short job or an overlap; a year alone is never read as one. A role going on now is never a short job. A gap's
 * months that a career break covers are not counted: a gap fully covered is only a 'break' row for each break in it, and
 * a gap partly covered is flagged for the months left only when those are still over six.
 */
export function recruiterFlags(records: Rec[], breaks: CareerBreak[], today: Date): Flag[] {
  const spans: Span[] = []
  for (const r of records) {
    if (r.kind !== 'position' || r.prov.review === 'rejected') continue
    const a = monthOf(r.start, today, false)
    const current = /^(?:present|current|now)$/i.test(r.end?.trim() ?? '')
    const b = monthOf(r.end, today, true)
    if (!a || !b || b.m < a.m) continue
    spans.push({ p: r, a, b, current })
  }
  spans.sort((x, y) => x.a.m - y.a.m || x.b.m - y.b.m)
  const out: Flag[] = []
  for (const s of spans) {
    const months = s.b.m - s.a.m + 1
    if (!s.current && s.a.exact && s.b.exact && months < SHORT_MONTHS)
      out.push({ key: `short:${s.p.id}`, kind: 'short', ids: [s.p.id], months })
  }
  for (const [i, x] of spans.entries())
    for (const y of spans.slice(i + 1)) {
      if (!y.a.exact || !x.b.exact) continue
      const months = Math.min(x.b.m, y.b.m) - y.a.m + 1
      if (months >= OVERLAP_MONTHS)
        out.push({ key: `overlap:${x.p.id}+${y.p.id}`, kind: 'overlap', ids: [x.p.id, y.p.id], months })
    }
  const off = breaks.flatMap((b) => {
    const x = breakSpan(b, today)
    return x ? [{ cb: b, ...x }] : []
  })
  const shown = new Set<Id>()
  /** A gap from month `from` to month `to`, both off: what no break covers, then a quiet row for each break in it. */
  const gap = (key: string, ids: Id[], from: number, to: number) => {
    if (to - from + 1 <= GAP_MONTHS) return
    const inGap = off.filter((x) => x.a <= to && x.b >= from)
    let open = 0
    for (let m = from; m <= to; m++) if (!inGap.some((x) => x.a <= m && m <= x.b)) open++
    if (open > GAP_MONTHS) out.push({ key, kind: 'gap', ids, months: open })
    for (const { cb, a, b } of inGap) {
      if (shown.has(cb.id)) continue
      shown.add(cb.id)
      const months = Math.min(b, to) - Math.max(a, from) + 1
      const brk = { label: cb.label, start: cb.start, ...(cb.end ? { end: cb.end } : {}) }
      out.push({ key: `break:${cb.id}`, kind: 'break', ids, months, brk })
    }
  }
  let reach: Span | undefined
  for (const s of spans) {
    if (reach) gap(`gap:${reach.p.id}+${s.p.id}`, [reach.p.id, s.p.id], reach.b.m + 1, s.a.m - 1)
    if (!reach || s.b.m > reach.b.m) reach = s
  }
  if (reach && !reach.current) {
    const now = today.getFullYear() * 12 + today.getMonth()
    gap(`since:${reach.p.id}`, [reach.p.id], reach.b.m + 1, now)
  }
  return out
}

/** True when the records have at least one role with dates to read flags from. */
export const hasDatedRoles = (records: Rec[], today: Date) =>
  records.some(
    (r) =>
      r.kind === 'position' &&
      r.prov.review !== 'rejected' &&
      !!monthOf(r.start, today, false) &&
      !!monthOf(r.end, today, true)
  )
