import type { Rec } from '../../model/types'
import { plain, recordText } from '../text'
import type { LineRule } from './rule'

const WORD_UNIT: Record<string, string> = { million: 'm', billion: 'b', thousand: 'k', percent: '%' }

// Time units, each spelling standing for one unit. A bare "s" counts only after a space, so "1990s" stays a decade.
const TIME_UNIT: Record<string, string> = {
  ms: 'ms',
  millisecond: 'ms',
  milliseconds: 'ms',
  s: 's',
  sec: 's',
  secs: 's',
  second: 's',
  seconds: 's',
  min: 'min',
  mins: 'min',
  minute: 'min',
  minutes: 'min',
  h: 'h',
  hr: 'h',
  hrs: 'h',
  hour: 'h',
  hours: 'h',
  day: 'd',
  days: 'd',
  wk: 'wk',
  wks: 'wk',
  week: 'wk',
  weeks: 'wk',
  mo: 'mo',
  mos: 'mo',
  month: 'mo',
  months: 'mo',
  yr: 'yr',
  yrs: 'yr',
  year: 'yr',
  years: 'yr'
}
const PERIOD: Record<string, string> = {
  hour: 'h',
  day: 'd',
  daily: 'd',
  week: 'wk',
  wk: 'wk',
  weekly: 'wk',
  month: 'mo',
  mo: 'mo',
  monthly: 'mo',
  quarter: 'q',
  quarterly: 'q',
  year: 'yr',
  yr: 'yr',
  yearly: 'yr',
  annually: 'yr'
}
const TIME =
  'milliseconds?|ms|seconds?|secs?|minutes?|mins?|min|hours?|hrs?|hr|h|days?|weeks?|wks?|wk|months?|mos?|mo|years?|yrs?|yr'

// number, then an optional unit: % (spaces allowed), a spelled unit, a time unit, or one letter k/m/b/x not starting a word
const NUMBER = new RegExp(
  String.raw`(?<!\d)(\d+,\d{1,2}(?![\d,])|\d+(?:,\d{3}(?!\d))*(?:\.\d+)?|\.\d+)(?:\s*(%)|\s?(million|billion|thousand|percent)(?![a-z])|(?:\s?(${TIME})|\s(s))(?![a-z])|([xkmb])(?![a-z]))?`,
  'g'
)
// After a time unit: how often ("hours a month", "hours per week", "hours/wk", "hours weekly").
const RATE =
  /^(?:\s*(?:(?:a|an|per|each|every)\s+|\/\s*)(hour|day|week|wk|month|mo|quarter|year|yr)|\s+(daily|weekly|monthly|quarterly|yearly|annually))(?![a-z])/

const CURRENCY = /([$£€¥₹])\s?$/

/** One figure as it stands in a text: the forms it is read as (the full one first) and where it is. */
type Figure = { toks: string[]; start: number; end: number }

function figures(text: string, opts: { currency?: boolean } = {}): Figure[] {
  const s = plain(text).toLowerCase()
  const out: Figure[] = []
  for (const m of s.matchAll(NUMBER)) {
    const [, raw, pct, word, time, sec, letter] = m
    const at = m.index as number
    const unit = pct ?? (word ? WORD_UNIT[word] : undefined) ?? letter ?? ''
    // a digit glued to one or two letters is a label (Q3, H2, B2B), unless it is a percentage;
    // a single "x" standing before digits is a multiplier ("x10" is 10x)
    const lead = /[a-z]+$/.exec(s.slice(0, at))
    const times = lead?.[0] === 'x' && unit === '' && !time && !sec
    if (lead && lead[0].length <= 2 && unit !== '%' && !times) continue
    const digits = /^\d+,\d{1,2}$/.test(raw) ? raw.replace(',', '.') : raw.replace(/,/g, '')
    const sign = opts.currency ? (CURRENCY.exec(s.slice(Math.max(0, at - 2), at))?.[1] ?? '') : ''
    const base = sign + digits
    let end = at + m[0].length
    let toks = [base + (times ? 'x' : unit)]
    const t = time ?? sec
    if (t) {
      // A time figure is read with its unit, and with how often when it says so: "40 hours a month" is 40h/mo, and
      // also 40h and 40, so a line may leave the unit or rate out but never change it.
      const u = base + TIME_UNIT[t]
      const rate = RATE.exec(s.slice(end))
      toks = rate ? [`${u}/${PERIOD[rate[1] ?? rate[2]]}`, u, base] : [u, base]
      if (rate) end += rate[0].length
    }
    out.push({ toks, start: at, end })
  }
  return out
}

/**
 * The figures in a text. A comma followed by one or two digits is a decimal comma ("1,5M" is 1.5m). With
 * `currency`, a figure written right after a currency sign keeps it ("£2M" is "£2m"), so the sign can be compared.
 * A time figure comes out with its unit and rate as well as without ("300 ms" gives "300ms" and "300").
 */
export function numbersIn(text: string, opts: { currency?: boolean } = {}): string[] {
  return [...new Set(figures(text, opts).flatMap((f) => f.toks))]
}

const isYear = (tok: string) => /^\d{4}$/.test(tok) && +tok >= 1950 && +tok <= 2099

/**
 * Where a record writes a range, one end does not stand for the whole: in "10-20%" neither end is a figure on its own,
 * and in "from 40% to 25%" the start is not (the end is where it got to). Returns, for each figure that is a tied end,
 * the figures of its other end (or none, for a figure written outside a range). Year spans ("2019-2022") are not tied.
 */
function withTies(text: string): { toks: string[]; partner?: string[] }[] {
  const s = plain(text).toLowerCase()
  const figs: { toks: string[]; start: number; end: number; partner?: string[] }[] = figures(text)
  for (let i = 0; i + 1 < figs.length; i++) {
    const [a, b] = [figs[i], figs[i + 1]]
    if (isYear(a.toks[0]) && isYear(b.toks[0])) continue
    const between = s.slice(a.end, b.start)
    if (/^\s*[-‐-―−]\s*$/.test(between)) {
      a.partner = b.toks
      b.partner = a.toks
    } else if (/^\s*to\s*$/.test(between)) a.partner = b.toks
  }
  return figs
}

/**
 * A record's figures with their range ties. An achievement's list of figures repeats those of its text, so an entry
 * adds only figures its text does not have: "40%" listed for "from 40% to 25%" is still the start of that range.
 */
function recordFigures(r: Rec): { toks: string[]; partner?: string[] }[] {
  if (r.kind !== 'achievement') return withTies(recordText(r))
  const own = withTies(recordText({ ...r, numbers: [] }))
  const inText = new Set(own.flatMap((f) => f.toks))
  const listed = r.numbers.flatMap((n) => figures(n)).filter((f) => !f.toks.some((t) => inText.has(t)))
  return [...own, ...listed]
}

/** True when a text holds a decimal digit outside 0-9 (Arabic-Indic, Devanagari and the like): such a figure is never read, so it is never supported. */
const hasForeignDigit = (text: string): boolean => /[^\P{Nd}0-9]/u.test(plain(text))

const DATE_FIELDS: Record<string, string[]> = {
  position: ['start', 'end'],
  education: ['end'],
  credential: ['issued']
}

function recordYears(r: Rec): string[] {
  const rec = r as unknown as Record<string, unknown>
  return (DATE_FIELDS[r.kind] ?? []).flatMap((k) => {
    const v = rec[k]
    const m = typeof v === 'string' ? /^\d{4}/.exec(v.trim()) : null
    return m ? [m[0]] : []
  })
}

/**
 * Every figure in a line is in the records it rests on; a year 1950-2099 may also be one of their dates. A figure the
 * records write only as one end of a range needs the range's other end in the line too.
 */
export const numbersRule: LineRule = (line, recs) => {
  if (hasForeignDigit(line.text)) return { problem: 'number-not-in-records' }
  const figs = recs.flatMap(recordFigures)
  const years = new Set(recs.flatMap(recordYears))
  const said = numbersIn(line.text)
  const inLine = new Set(said)
  // A figure is supported by a record figure written on its own, or by a range end whose other end the line has too.
  const supported = (n: string) =>
    (isYear(n) && years.has(n)) ||
    figs.some((f) => f.toks.includes(n) && (!f.partner || f.partner.some((p) => inLine.has(p))))
  if (!said.every(supported)) return { problem: 'number-not-in-records' }
  // A figure with a currency sign must have the same sign in the records: "£2M" does not support "$2M".
  const signed = new Set(recs.flatMap((r) => numbersIn(recordText(r), { currency: true })))
  const wrongSign = numbersIn(line.text, { currency: true }).some((n) => /^[$£€¥₹]/.test(n) && !signed.has(n))
  if (wrongSign) return { problem: 'number-not-in-records' }
}
