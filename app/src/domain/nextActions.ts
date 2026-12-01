import type { Contact, FitRead, Id, Rec, ResumeDoc, Status, Target } from '../model/types'
import type { JobVerdict } from './dealBreakers'
import { nextStep, type NextStep } from './nextStep'

// What to do next across every job (Today, and the suggestions above the Jobs table). Each job's step is its one next
// step (nextStep), so the lists agree with the table and the job conversation. The words are in features/messages.ts.

type ActionKind = 'review-facts' | 'run-fit' | 'way-in' | 'next-step' | 'follow-up' | 'prepare' | 'decide' | 'after-no'

export type Action =
  | { kind: 'review-facts'; targetId: Id; company: string; count: number }
  | { kind: Exclude<ActionKind, 'review-facts'>; targetId: Id; target: Target; step: NextStep }

const MAX_ACTIONS = 7
/** The job is over: nothing more to do. */
const ENDED: Status[] = ['Accepted', 'Declined', 'Withdrawn', 'Skipped']

/** The kind of item a job's step makes on the list, or null when it makes none. */
function actionKind(step: NextStep, t: Target, today: string): Exclude<ActionKind, 'review-facts'> | null {
  switch (step.kind) {
    case 'follow-up':
    case 'follow-up-meeting':
      return 'follow-up'
    case 'prepare':
      return 'prepare'
    case 'decide':
      return 'decide'
    case 'after-no':
      return step.recent ? 'after-no' : null
    case 'read':
      return t.requirements.length > 0 ? 'run-fit' : null
    case 'contact':
    case 'network':
      return t.tier === 3 ? null : 'way-in'
    case 'own':
      // A day to check back the person picked on a job still to apply for (#474): nothing until that day.
      if (t.status === 'To apply' && t.dueOn && t.dueOn > today) return null
      return t.tier === 3 && t.status === 'To apply' ? null : 'next-step'
    case 'answer':
      return t.tier === 3 && t.status === 'To apply' ? null : 'next-step'
    default:
      return null
  }
}

/** The status kinds: due whatever the tier, so they come before the rest. */
const BY_STATUS = new Set<ActionKind>(['follow-up', 'prepare', 'decide', 'after-no'])

export interface ActionsInput {
  targets: Target[]
  records: Rec[]
  resumes: ResumeDoc[]
  /** The person's day, 'YYYY-MM-DD'. */
  today: string
  /** Every fit read; each job's latest is used. */
  fits: FitRead[]
  /** Each job's one verdict (jobVerdict). Without one, the latest read's verdict is used. */
  verdicts?: Map<Id, Pick<JobVerdict, 'verdict' | 'unknown'>>
  contacts?: Contact[]
}

/**
 * What to do next, in order: facts a resume relies on that are not yet confirmed; then each job's step from its status
 * (follow up, prepare, decide, after a no), tier 1 first; then each job still to apply for, tier 1 first, then 2, then 3
 * (tier 3 only to read the fit). A job still to apply for in tier 4 gives nothing, and so does a job that is over, or a
 * step that is waiting (a reply not yet due, or a day to check back not yet come) or a Skip. At most seven.
 */
export function nextActions({ targets, records, resumes, today, fits, verdicts, contacts }: ActionsInput): Action[] {
  const live = targets
    .filter((t) => !ENDED.includes(t.status) && !(t.status === 'To apply' && t.tier === 4))
    .map((t, order) => ({ t, order }))
    .sort((a, b) => a.t.tier - b.t.tier || a.order - b.order)
    .map(({ t }) => t)
  const unreviewed = new Set(records.filter((r) => r.prov.review === 'unreviewed').map((r) => r.id))
  /** The newest of a job's reads or resumes. */
  const newest = <T extends { targetId: Id; createdAt: string }>(list: T[], id: Id): T | undefined =>
    list
      .filter((x) => x.targetId === id)
      .reduce<T | undefined>((a, x) => (!a || x.createdAt > a.createdAt ? x : a), undefined)

  const facts: Action[] = []
  const byStatus: Action[] = []
  const rest: Action[] = []
  for (const t of live) {
    const doc = newest(resumes, t.id)
    const n = doc ? new Set(doc.lines.flatMap((l) => l.restsOn).filter((id) => unreviewed.has(id))).size : 0
    if (n > 0 && t.status !== 'Rejected')
      facts.push({ kind: 'review-facts', targetId: t.id, company: t.company, count: n })

    const fit = newest(fits, t.id)
    const verdict = verdicts?.get(t.id) ?? { verdict: fit?.verdict ?? null }
    const step = nextStep({ target: t, fit, verdict, contacts, records, today })
    const kind = actionKind(step, t, today)
    if (!kind) continue
    ;(BY_STATUS.has(kind) ? byStatus : rest).push({ kind, targetId: t.id, target: t, step })
  }
  return [...facts, ...byStatus, ...rest].slice(0, MAX_ACTIONS)
}
