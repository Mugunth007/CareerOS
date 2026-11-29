import { daysBetween } from '../../domain/days'
import { followUpDue as isFollowUpDue } from '../../domain/followUp'
import { versionsFor } from '../../export/resumeModel'
import type { FitRead, Id, Rec, ResumeDoc, Status, Target } from '../../model/types'
import {
  afterNo,
  confirmFacts,
  decideBy,
  decideLate,
  decideUndated,
  followUp,
  followUpAfterMeeting,
  followUpDue,
  followUpUndated,
  prepare,
  prepareIn,
  readFitFor,
  stepAt,
  askContact,
  askForReferral,
  askThenApply
} from './copy'

export interface Action {
  kind: 'review-facts' | 'run-fit' | 'way-in' | 'next-step' | 'follow-up' | 'prepare' | 'decide' | 'after-no'
  targetId?: Id
  text: string
}

const MAX_ACTIONS = 7
/** Days a rejection stays on Today with its one kind next step. */
const AFTER_NO_DAYS = 7
/** The job is over: nothing more to do. */
const ENDED: Status[] = ['Accepted', 'Declined', 'Withdrawn', 'Skipped']
const UNREAD = 'Read the fit'

/**
 * The one step a job's status gives, from its stored dates; null when it gives nothing today. Only for jobs past
 * "To apply": those follow their fit read instead.
 */
function statusStep(t: Target, today: string): Action | null {
  const since = daysBetween(t.statusSince, today)
  const left = daysBetween(today, t.dueOn ?? '')
  const act = (kind: Action['kind'], text: string): Action => ({ kind, targetId: t.id, text })
  switch (t.status) {
    case 'Applied':
      if (left !== undefined) {
        if (left > 0) return null
        return act('follow-up', since !== undefined && since >= 0 ? followUp(t.company, since) : followUpDue(t.company))
      }
      if (!isFollowUpDue(t, today)) return null
      return act('follow-up', since === undefined ? followUpUndated(t.company) : followUp(t.company, since))
    case 'Recruiter screen':
    case 'Interviewing': {
      const meeting = t.status === 'Interviewing' ? 'interview' : 'screen'
      if (left === undefined) return act('prepare', prepare(meeting, t.company))
      if (left < 0) return act('follow-up', followUpAfterMeeting(meeting, t.company, -left))
      return act('prepare', prepareIn(meeting, t.company, left))
    }
    case 'Offer':
      if (left === undefined) return act('decide', decideUndated(t.company))
      return act('decide', left < 0 ? decideLate(t.company) : decideBy(t.company, left))
    case 'Rejected':
      return since !== undefined && since >= 0 && since < AFTER_NO_DAYS ? act('after-no', afterNo(t.company)) : null
    default:
      return null
  }
}

/**
 * What to do next, in order: facts a resume relies on that are not yet confirmed; then each job's step from its status
 * (follow up, prepare, decide, after a no), tier 1 first; then each job still to apply for, tier 1 first, then 2, then 3
 * (tier 3 only to read the fit). A job still to apply for in tier 4 gives nothing, and so does a job that is over. At
 * most seven. `today` is the person's day, 'YYYY-MM-DD'. `fits` says which jobs have a fit read; without it, a job still
 * on its first next step ("Read the fit") counts as unread and tier 4 as a skip.
 */
export function nextActions(
  targets: Target[],
  recs: Rec[],
  resumes: ResumeDoc[],
  today: string,
  fits?: FitRead[]
): Action[] {
  const live = targets
    .filter((t) => !ENDED.includes(t.status) && !(t.status === 'To apply' && t.tier === 4))
    .map((t, order) => ({ t, order }))
    .sort((a, b) => a.t.tier - b.t.tier || a.order - b.order)
    .map(({ t }) => t)
  const unreviewed = new Set(recs.filter((r) => r.prov.review === 'unreviewed').map((r) => r.id))
  const latestFit = (t: Target): FitRead | undefined =>
    fits
      ?.filter((f) => f.targetId === t.id)
      .reduce<FitRead | undefined>((a, b) => (!a || b.createdAt > a.createdAt ? b : a), undefined)
  const unread = (t: Target) => (fits ? !latestFit(t) : t.nextStep === UNREAD)
  const skips = (t: Target) => (fits ? latestFit(t)?.verdict === 'skip' : t.tier === 4)

  const facts: Action[] = []
  const byStatus: Action[] = []
  const rest: Action[] = []
  for (const t of live) {
    const doc = versionsFor(resumes, t.id)[0]
    const n = doc ? new Set(doc.lines.flatMap((l) => l.restsOn).filter((id) => unreviewed.has(id))).size : 0
    if (n > 0 && t.status !== 'Rejected')
      facts.push({
        kind: 'review-facts',
        targetId: t.id,
        text: confirmFacts(n, t.company)
      })

    if (t.status !== 'To apply') {
      const step = statusStep(t, today)
      if (step) byStatus.push(step)
    } else if (t.requirements.length > 0 && unread(t)) {
      rest.push({ kind: 'run-fit', targetId: t.id, text: readFitFor(t.role, t.company) })
    } else if (t.tier === 3) {
      continue
    } else if (!doc && !unread(t) && !skips(t) && t.requirements.length > 0) {
      // The way in before the resume (principle 7, #211): a referral for Apply with a referral, a quick word then
      // applying for Apply. A contact on the job is named because the person added it.
      const v = latestFit(t)?.verdict
      const who = t.contact?.trim()
      rest.push({
        kind: 'way-in',
        targetId: t.id,
        text: who ? askContact(who, t.company) : v === 'apply' ? askThenApply(t.company) : askForReferral(t.company)
      })
    } else if (t.nextStep.trim() !== '') {
      rest.push({ kind: 'next-step', targetId: t.id, text: stepAt(t.nextStep.trim(), t.company) })
    }
  }
  return [...facts, ...byStatus, ...rest].slice(0, MAX_ACTIONS)
}
