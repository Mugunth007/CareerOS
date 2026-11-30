import type { Contact, FitRead, Rec, Target } from '../model/types'
import { contactNameAt, spellingsOf } from './contacts'
import type { JobVerdict } from './dealBreakers'
import { daysBetween } from './days'
import { followUpDue } from './followUp'

// The one next step for a job (PRD principle 7, #301). The Jobs table, the job conversation's cards and Today all call
// nextStep, so the same job shows the same step everywhere. It returns a kind and its values; each screen's words for
// it are in features/messages.ts (nextStepWords).

export type Meeting = 'screen' | 'interview'

export type NextStep =
  /** The step the person typed themselves (`nextStepBy: 'person'`). It wins over every other. */
  | { kind: 'own'; text: string }
  /** Applied, and a follow-up is due: the day the person set has come, or a week has passed. */
  | { kind: 'follow-up'; daySet: boolean }
  /** Applied, and a follow-up is not due yet: on the day the person set, else a week after applying. */
  | { kind: 'wait'; on?: string }
  /** A recruiter screen or interview still to come; `inDays` when its day is set (0 is today). */
  | { kind: 'prepare'; meeting: Meeting; inDays?: number }
  /** The day of the screen or interview has passed. */
  | { kind: 'follow-up-meeting'; meeting: Meeting }
  /** An offer to decide on; `inDays` to the decide-by day when it is set (negative once it has passed). */
  | { kind: 'decide'; inDays?: number }
  /** They said no; `recent` for the first week after. */
  | { kind: 'after-no'; recent: boolean }
  /** The person accepted an offer: tell the others. */
  | { kind: 'tell-others' }
  /** Declined, withdrawn or skipped: nothing more to do. */
  | { kind: 'done' }
  /** Still to apply for, and the verdict is Skip. */
  | { kind: 'skip' }
  /** A deal-breaker is still unknown: answer it before any verdict. */
  | { kind: 'deal-breaker' }
  /** The person needs sponsorship and the posting doesn't say: ask the recruiter before spending time on it (#431). */
  | { kind: 'ask-sponsor' }
  /** No fit read yet. */
  | { kind: 'read' }
  /** The read asks about must-haves: answer them first. */
  | { kind: 'answer'; asks: number }
  /** The way in through a contact the person added; `apply` for an Apply verdict, else a referral. */
  | { kind: 'contact'; name: string; apply: boolean }
  /** The way in through the person's own network; `apply` for an Apply verdict, else a referral. */
  | { kind: 'network'; apply: boolean }

export type NextStepKind = NextStep['kind']

/** Days a no stays recent: Today shows it, with its one kind next step, for this long. */
const AFTER_NO_DAYS = 7

export interface NextStepInput {
  target: Target
  /** The job's latest fit read, if any. */
  fit: Pick<FitRead, 'asks'> | null | undefined
  /** The one verdict for the job (domain/dealBreakers.ts jobVerdict). */
  verdict: Pick<JobVerdict, 'verdict' | 'unknown' | 'askSponsor'>
  /** The contacts the person added; one at the job's company is the way in. */
  contacts?: Contact[]
  /** The records give the names the person saved for one company, so a contact matches through them. */
  records?: Rec[]
  /** The person's day, 'YYYY-MM-DD'. Without it, dated steps are given without their dates. */
  today?: string
}

/**
 * The next step for one job, in the way-in order of PRD principle 7. A step the person typed wins. Past "To apply" the
 * status and its one date decide it. Still to apply for: Skip, then an unknown deal-breaker, then the fit read, its
 * must-have questions, and then the way in: a contact the person added, else their own network.
 */
export function nextStep({ target: t, fit, verdict: v, contacts = [], records = [], today }: NextStepInput): NextStep {
  if (t.nextStepBy === 'person' && t.nextStep.trim() !== '') return { kind: 'own', text: t.nextStep.trim() }
  const since = today === undefined ? undefined : daysBetween(t.statusSince, today)
  const left = today === undefined ? undefined : daysBetween(today, t.dueOn ?? '')
  switch (t.status) {
    case 'Applied':
      if (today === undefined || !followUpDue(t, today))
        return t.dueOn ? { kind: 'wait', on: t.dueOn } : { kind: 'wait' }
      return { kind: 'follow-up', daySet: left !== undefined && !(since !== undefined && since >= 0) }
    case 'Recruiter screen':
    case 'Interviewing': {
      const meeting: Meeting = t.status === 'Interviewing' ? 'interview' : 'screen'
      if (left === undefined) return { kind: 'prepare', meeting }
      return left < 0 ? { kind: 'follow-up-meeting', meeting } : { kind: 'prepare', meeting, inDays: left }
    }
    case 'Offer':
      return left === undefined ? { kind: 'decide' } : { kind: 'decide', inDays: left }
    case 'Rejected':
      return { kind: 'after-no', recent: since !== undefined && since >= 0 && since < AFTER_NO_DAYS }
    case 'Accepted':
      return { kind: 'tell-others' }
    case 'Declined':
    case 'Withdrawn':
    case 'Skipped':
      return { kind: 'done' }
    default:
      break
  }
  if (v.verdict === 'skip') return { kind: 'skip' }
  if (v.unknown) return { kind: 'deal-breaker' }
  if (v.askSponsor) return { kind: 'ask-sponsor' }
  if (!fit) return { kind: 'read' }
  if (fit.asks?.length) return { kind: 'answer', asks: fit.asks.length }
  const apply = v.verdict === 'apply'
  const name = contactNameAt(t, contacts, spellingsOf(records))
  return name ? { kind: 'contact', name, apply } : { kind: 'network', apply }
}
