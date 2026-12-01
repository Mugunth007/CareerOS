import { needsRole as roleAsk } from './gaps'
import type { FitRead, Rec, Requirement, Target } from '../model/types'

// The First 90 days plan (docs/specs/plans.md, #361): steps for the first months in the job the person accepted, from
// fixed templates, the job's own requirements and its latest fit read. Code picks every step and the requirement it
// names; it returns data (step ids, months, requirement words), and the words are the caller's. Nothing asks Claude.

/** The steps, in order. Each id is stable, so a tick or Claude's wording stays with its step. */
const NINETY_STEPS = [
  'manager',
  'thanks',
  'basics',
  'one-to-one',
  'people',
  'deciders',
  'learn',
  'gap-who',
  'own',
  'strength',
  'small',
  'gap-do',
  'check-in',
  'record'
] as const
type NinetyStepId = (typeof NINETY_STEPS)[number]

const MONTH: Record<NinetyStepId, 1 | 2 | 3> = {
  manager: 1,
  thanks: 1,
  basics: 1,
  'one-to-one': 1,
  people: 1,
  deciders: 1,
  learn: 1,
  'gap-who': 1,
  own: 2,
  strength: 2,
  small: 2,
  'gap-do': 2,
  'check-in': 3,
  record: 3
}

export interface NinetyStep {
  id: NinetyStepId
  month: 1 | 2 | 3
  /** The requirement's own words, for the steps that name one ("learn" may have none). */
  about?: string
}

/** A job the person accepted: the only kind a First 90 days plan is for. */
export const isAccepted = (t: Target | undefined): t is Target => t?.status === 'Accepted'

/** The person has started: some job is marked Accepted, so the search steps stop (#361). */
export const hasStarted = (targets: Iterable<Target>) => [...targets].some((t) => t.status === 'Accepted')

/** The job accepted most recently (by the day its status was set, then when it was saved), if any. */
export function latestAccepted(targets: Iterable<Target>): Target | undefined {
  return [...targets]
    .filter(isAccepted)
    .sort((a, b) => (b.statusSince ?? '').localeCompare(a.statusSince ?? '') || b.addedAt.localeCompare(a.addedAt))[0]
}

/** A requirement that asks for time in a role, which no plan can give: "5 or more years" counts too. */
const needsRole = (text: string) => roleAsk(text) || /\byears?\b/i.test(text)

/** Requirements a plan may name: not standard wording, and not a must-have only the person can say. */
const usable = (r: Requirement) => r.tier === 'core' || r.tier === 'listed'

/**
 * The plan's steps for one accepted job. A gap is a core or listed requirement the latest read found new or partly
 * met, or met only by facts the person hasn't confirmed; a strength one the read found met by a confirmed fact; the
 * "see how" step names the first core requirement that is neither. None of them is one that asks for time in a role
 * (years, leading people). With no read, no gap or strength steps, and the "see how" step names no requirement.
 */
export function firstNinetySteps(target: Target, fit: FitRead | undefined, records: Rec[]): NinetyStep[] {
  const reqs = target.requirements.filter(usable)
  const byId = new Map(reqs.map((r) => [r.id, r]))
  const confirmed = new Set(records.filter((r) => r.prov.review === 'confirmed').map((r) => r.id))
  const items = fit?.items ?? []
  const backed = (i: (typeof items)[number]) => i.recordIds.some((id) => confirmed.has(id))
  const gap = items
    .filter((i) => i.result === 'new' || i.result === 'partly' || !backed(i))
    .map((i) => byId.get(i.requirementId))
    .find((r): r is Requirement => !!r && !needsRole(r.text))
  const strength = items
    .filter((i) => i.result === 'met' && backed(i))
    .map((i) => byId.get(i.requirementId))
    .find((r): r is Requirement => !!r && r.id !== gap?.id && !needsRole(r.text))
  const learn = fit
    ? reqs.find((r) => r.tier === 'core' && r.id !== gap?.id && r.id !== strength?.id && !needsRole(r.text))
    : undefined
  const about: Partial<Record<NinetyStepId, string>> = {
    ...(learn ? { learn: learn.text } : {}),
    ...(gap ? { 'gap-who': gap.text, 'gap-do': gap.text } : {}),
    ...(strength ? { strength: strength.text } : {})
  }
  return NINETY_STEPS.filter((id) => {
    if (id === 'gap-who' || id === 'gap-do') return !!gap
    if (id === 'strength') return !!strength
    return true
  }).map((id) => ({ id, month: MONTH[id], ...(about[id] ? { about: about[id] } : {}) }))
}
