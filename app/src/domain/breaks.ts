import type { BreakLabel, CareerBreak } from '../model/types'

/** A career break as a form holds it (PRD 6.5): Profile's and the conversation's. */
export interface BreakFields {
  start: string
  /** 'YYYY', 'YYYY-MM', 'present' (still on it) or empty (left open). */
  end: string
  label: BreakLabel
  /** The person's own note: private, never in a resume, a draft or what Claude reads. */
  reason: string
}

const BREAK_DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/

/**
 * The one check for a career break's dates, used by Profile and the conversation: the start as YYYY or YYYY-MM, and an
 * end that is empty, "present", or such a date not before the start. Returns the fields to keep, or which date is bad.
 */
export function checkBreak(
  f: BreakFields
): { ok: true; fields: Pick<CareerBreak, 'start' | 'end' | 'label' | 'reason'> } | { ok: false; bad: 'start' | 'end' } {
  const start = f.start.trim()
  const end = f.end.trim().toLowerCase() === 'present' ? 'present' : f.end.trim()
  if (!BREAK_DATE.test(start)) return { ok: false, bad: 'start' }
  if (end && end !== 'present' && (!BREAK_DATE.test(end) || end < start)) return { ok: false, bad: 'end' }
  const reason = f.reason.replace(/\s+/g, ' ').trim()
  return { ok: true, fields: { start, ...(end ? { end } : {}), label: f.label, ...(reason ? { reason } : {}) } }
}
