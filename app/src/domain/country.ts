import type { Notice, Prefs, Requirement, Searching } from '../model/types'

// Fixed facts for each answer to "Where are you searching?" (PRD 6.2, D5), read by the deal-breakers, the notice
// period and the support lines. None of this calls Claude, and the notice period is never sent to it.

export interface Country {
  /** The country's name as it reads in a sentence ("in the UK"); none for somewhere else. */
  name?: string
  /** The currency mark a pay figure with none takes; empty for somewhere else, where it is not assumed. */
  currency: string
  /** Whether a job's notice must-have asks the person's notice period once (from the fixed list), not Yes or No. */
  asksNotice: boolean
}

const COUNTRIES: Record<Searching, Country> = {
  us: { name: 'the US', currency: '$', asksNotice: false },
  uk: { name: 'the UK', currency: '£', asksNotice: true },
  canada: { name: 'Canada', currency: '$', asksNotice: false },
  india: { name: 'India', currency: '₹', asksNotice: true },
  australia: { name: 'Australia', currency: '$', asksNotice: true },
  elsewhere: { currency: '', asksNotice: true }
}

/** The facts for the person's answer. No answer yet reads as somewhere else: nothing is assumed. */
export const countryOf = (searching?: Searching): Country => COUNTRIES[searching ?? 'elsewhere']

/** What code reads about where the person is searching: their answer and their notice period. */
export type Where = Pick<Prefs, 'searching' | 'notice'>

/** The notice periods the person picks from, shortest first, with the days each one is counted as. */
export const NOTICES: Notice[] = ['now', '2-weeks', '1-month', '2-months', '3-months-plus']
const NOTICE_DAYS: Record<Notice, number> = {
  now: 0,
  '2-weeks': 14,
  '1-month': 30,
  '2-months': 60,
  '3-months-plus': 90
}

const SPAN = /(\d{1,3})\s*(days?|weeks?|months?)\b/gi
const NOW = /\bimmediate(?:ly)?\b|\bright away\b|\bstraight away\b/i
const UNIT: Record<string, number> = { day: 1, week: 7, month: 30 }

/**
 * The most days a notice must-have allows ("join within 30 days", "start within 2 weeks", "available immediately"), or
 * undefined when code can't read its wording: no figure, or more than one.
 * @internal test seam
 */
export function noticeDays(text: string): number | undefined {
  const spans = [...text.matchAll(SPAN)]
  if (spans.length === 1) {
    const [, n, unit] = spans[0]
    return Number(n) * UNIT[unit.toLowerCase().replace(/s$/, '')]
  }
  return spans.length === 0 && NOW.test(text) ? 0 : undefined
}

/**
 * Whether the person's notice period meets a notice must-have: met when its days are at or above their notice, not met
 * when below. Undefined when code can't tell (wording it can't read, or "3 months or more" against 3 months or more), so
 * the must-have is asked Yes or No.
 */
export function noticeMet(req: Pick<Requirement, 'text'>, notice: Notice): 'met' | 'not-met' | undefined {
  const days = noticeDays(req.text)
  if (days === undefined) return undefined
  const mine = NOTICE_DAYS[notice]
  if (notice === '3-months-plus' && days >= mine) return undefined
  return days >= mine ? 'met' : 'not-met'
}
