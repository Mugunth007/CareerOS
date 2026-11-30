import type { FitRead, Id, Target } from '../model/types'
import type { JobVerdict } from './dealBreakers'

// This week's shortlist (PRD 6.8, §10, #303): "Which three should I do this week?", answered by code from the jobs
// already read. It sorts into groups and never gives a score, a percentage or a rank number. The Jobs screen and the
// conversation's shortlist card both call it, so they agree. Their words are in each feature's copy.

/** The most jobs "This week" holds. */
const THIS_WEEK_MAX = 3

export interface Shortlist {
  /** Up to three jobs to apply for, lowest tier first, then the newest fit read. */
  thisWeek: Target[]
  /** The rest of the jobs to apply for, in the same order. */
  afterThat: Target[]
  /** Jobs waiting on a deal-breaker question. */
  answerFirst: Target[]
  /** Jobs whose verdict is Skip. */
  skip: Target[]
}

export interface ShortlistInput {
  targets: Target[]
  /** Each job's latest fit read. */
  fits: Map<Id, Pick<FitRead, 'createdAt'>>
  /** The one verdict for a job (domain/dealBreakers.ts jobVerdict). */
  verdictOf: (t: Target) => Pick<JobVerdict, 'verdict' | 'unknown'>
}

/** True when nothing is in any group: no job still to apply for has been read or asks a deal-breaker question. */
export const isEmpty = (s: Shortlist) =>
  s.thisWeek.length + s.afterThat.length + s.answerFirst.length + s.skip.length === 0

/**
 * The shortlist from the jobs still to apply for (status "To apply"); a job past that, or closed, is left out. Apply
 * and Apply with a referral fill This week (at most three) and then After that; an unknown deal-breaker puts a job in
 * Answer first; Skip in Skip these. A job with no read and no question is in none. Each group is in tier order, and
 * within a tier the newest fit read comes first.
 */
export function shortlist({ targets, fits, verdictOf }: ShortlistInput): Shortlist {
  const read = (t: Target) => fits.get(t.id)?.createdAt ?? ''
  const order = (list: Target[]) =>
    [...list].sort((a, b) => a.tier - b.tier || (read(b) > read(a) ? 1 : read(b) < read(a) ? -1 : 0))
  const apply: Target[] = []
  const answerFirst: Target[] = []
  const skip: Target[] = []
  for (const t of targets) {
    if (t.status !== 'To apply') continue
    const v = verdictOf(t)
    if (v.verdict === 'skip') skip.push(t)
    else if (v.unknown) answerFirst.push(t)
    else if (v.verdict === 'apply' || v.verdict === 'apply-with-referral') apply.push(t)
  }
  const ranked = order(apply)
  return {
    thisWeek: ranked.slice(0, THIS_WEEK_MAX),
    afterThat: ranked.slice(THIS_WEEK_MAX),
    answerFirst: order(answerFirst),
    skip: order(skip)
  }
}
