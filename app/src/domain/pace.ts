import type { Prefs } from '../model/types'

// The person's pace (PRD v2.1 section 9.6, #343): "Take a break" pauses suggestions, and quieter mode shows less at
// once. Neither changes the honesty, wellbeing or fairness rules, and neither hides the support lines.

/** True while a break is on: open-ended, or until a day not yet past. */
export function onBreak(prefs: Pick<Prefs, 'breakUntil'>, today: string): boolean {
  const until = prefs.breakUntil
  return !!until && (until === 'open' || until >= today)
}

/** True on the day the person came back from a break: Today then shows one thing, never an overdue list. */
export const justBack = (prefs: Pick<Prefs, 'backFrom'>, today: string) => prefs.backFrom === today

/** The day a break of `days` days ends, from today, as 'YYYY-MM-DD'. */
export function breakEnd(today: string, days: number): string {
  const d = new Date(`${today}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** A sentence that counts the person's things ("2 of your 5 jobs", "your 12 facts"): quieter mode leaves it out. */
export const countsThings = (text: string) =>
  /\b\d+\s+(?:of|out of)\s+(?:your|the|these|those)\b|\byour\s+\d+\b|\b\d+\s+(?:jobs?|facts?|applications?|gaps?|roles?|skills?)\b/i.test(
    text
  )
