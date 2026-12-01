// The outreach plan (#357, docs/specs/networking.md): for each saved job still to apply to, the way in, in the PRD's
// order (principle 7): a contact the person added there, else their own network, else an informational interview,
// else applying. Code builds it; one step shows at a time, and nothing counts or sets a quota.
import type { Contact, Id, Plan, Target } from '../../model/types'
import { sameCompany } from './drafts'

type Way = 'referral' | 'network' | 'informational' | 'apply'
export interface OutreachStep {
  targetId: Id
  way: Way
  /** For a referral: the contact the person added at that company. */
  contactId?: Id
}
type OutreachPlan = Extract<Plan, { kind: 'outreach' }>

/** The saved jobs an outreach plan covers: those still to apply for, newest first. */
export const outreachJobs = (targets: Target[]) =>
  targets.filter((t) => t.status === 'To apply').sort((a, b) => b.addedAt.localeCompare(a.addedAt))

/** The ways in for one job, in order: a referral only when a contact the person added is at that company. */
export function waysIn(t: Target, contacts: Contact[], spellings: string[][]): OutreachStep[] {
  const c = contacts.find((x) => sameCompany(x.company, t.company, spellings))
  return [
    ...(c ? [{ targetId: t.id, way: 'referral' as const, contactId: c.id }] : []),
    { targetId: t.id, way: 'network' },
    { targetId: t.id, way: 'informational' },
    { targetId: t.id, way: 'apply' }
  ]
}

/** A step's key, as the plan keeps the ones the person passed on. */
const stepKey = (s: Pick<OutreachStep, 'targetId' | 'way'>) => `${s.targetId}:${s.way}`

/**
 * The one step to show now: the first job in the plan that isn't done and is still saved, at its first way in the
 * person hasn't passed on. Null when every job is done or passed.
 */
export function nextStep(
  targetIds: Id[],
  plan: Pick<OutreachPlan, 'done' | 'passed'> | null,
  targets: Map<Id, Target>,
  contacts: Contact[],
  spellings: string[][]
): OutreachStep | null {
  const done = new Set(plan?.done ?? [])
  const passed = new Set(plan?.passed ?? [])
  for (const id of targetIds) {
    const t = targets.get(id)
    if (!t || done.has(id) || t.status !== 'To apply') continue
    const step = waysIn(t, contacts, spellings).find((s) => !passed.has(stepKey(s)))
    if (step) return step
  }
  return null
}
