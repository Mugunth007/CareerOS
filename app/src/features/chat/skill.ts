import { acceptedInstead, answerFor, gateKind, meets } from '../../domain/eligibility'
import { relatedFact } from '../../domain/related'
import { titleOf } from '../../domain/targets'
import { properTerms, wordsOf } from '../../honesty/checks'
import type { EligibilityAnswer, FitRead, GateKind, Id, Rec, Target } from '../../model/types'
import {
  MEANWHILE_FOLLOW,
  MEANWHILE_LOOK,
  MEANWHILE_WHO,
  PLAN_DO,
  PLAN_WRITE,
  THOSE_JOBS,
  meanwhileApply,
  meanwhileContact,
  meanwhileFollow,
  meanwhileWho,
  planRead
} from './copy'

// The Skill coach's ground (docs/specs/chat.md): gaps across every saved job, what kind each gap is, and learning plans
// that keep the search going. All of it is code over the saved jobs, their latest fit reads and the records; none of
// it asks Claude, and nothing here names a course, a provider or a link.

/** What kind of gap it is, where code can tell; "unknown" when it can't, rather than a guess. */
export type GapKind = 'related' | 'learnable' | 'role' | 'unknown'

export interface Gap {
  /** The requirement's words, ignoring case, punctuation and spacing: the same ask in two jobs is one gap. */
  key: string
  /** The words of the first job that asked for it. */
  text: string
  /** How many jobs ask for it as a must-have (a must-have or core requirement), and as a nice-to-have. */
  must: number
  nice: number
  /** The jobs that ask for it, in the order they were saved. */
  targetIds: Id[]
  kind: GapKind
  /** For related work: the fact to describe in the new field's words. */
  relatedId?: Id
}

export interface GapsView {
  gaps: Gap[]
  /** Saved jobs, and how many of them have a fit read (only those are counted). */
  jobs: number
  read: number
}

const gapKey = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
    .trim()

// Must-haves only the person can say (deal-breakers and the like): never a gap to learn.
const PERSON_ONLY = new Set<GateKind>(['work-authorization', 'relocation', 'onsite', 'location', 'travel', 'notice'])

// Asks that come with time in a role: years, a track record, leading people, seniority, a clearance.
const NEEDS_ROLE =
  /\b\d+\s*\+?\s*(?:(?:-|–|to)\s*\d+\s*)?years?\b|\byears of\b|\btrack record\b|\bproven\b|\bpeople manag|\bmanag(?:e|ed|ing) (?:a |people|teams?|engineers|staff|direct)|\bmanagement experience\b|\b(?:lead|led|leading) (?:a |cross-functional |engineering )?teams?\b|\bdirect reports\b|\bclearance\b|\bexperience (?:as|leading|managing|owning|running)\b|\bseniority\b|\bexecutive\b|\bP&L\b/i
// Asks for familiarity with something, which weeks of practice can give.
const LEARNABLE_LEAD = /^(?:familiarity|knowledge|working knowledge|understanding|exposure|awareness|comfort|basic)\b/i

/**
 * The kind of a gap, from its words and the person's records, in this order: related work when a fit read found it
 * partly or in another setting and named a fact for it; needs a role to get when it asks for time in a role; learnable
 * in weeks when it asks for familiarity, or names a tool or method in six words or fewer; otherwise not known.
 */
export function gapKind(text: string, relatedId: Id | undefined): GapKind {
  if (relatedId) return 'related'
  if (NEEDS_ROLE.test(text)) return 'role'
  if (LEARNABLE_LEAD.test(text) || (wordsOf(text).length <= 6 && properTerms(text).length > 0)) return 'learnable'
  return 'unknown'
}

/**
 * The requirements no fact meets, across every saved job's latest fit read: an item the read found "new" or "partly".
 * Standard wording, must-haves only the person can say (or has said yes to), and a degree the person said their
 * experience is accepted in place of for that job are left out. Must-haves first, most jobs first.
 */
export function gapsAcross(
  targets: Target[],
  fits: Map<Id, FitRead>,
  records: Rec[],
  answers: EligibilityAnswer[]
): GapsView {
  const found = new Map<string, { text: string; must: Set<Id>; nice: Set<Id>; ids: Id[] }>()
  const related = new Map<string, Id>()
  let read = 0
  const jobs = [...targets].sort((a, b) => a.addedAt.localeCompare(b.addedAt))
  for (const t of jobs) {
    const fit = fits.get(t.id)
    if (!fit) continue
    read++
    const reqs = new Map(t.requirements.map((r) => [r.id, r]))
    for (const item of fit.items) {
      const req = reqs.get(item.requirementId)
      if (!req || req.tier === 'boilerplate') continue
      // A degree the person said their experience is usually accepted in place of, for this job (PRD 9.7).
      if (acceptedInstead(req, answers, t.id)) continue
      if (req.tier === 'gate') {
        if (PERSON_ONLY.has(gateKind(req.text))) continue
        const said = answerFor(req, answers)
        if (said && meets(req, said.answer)) continue
      }
      const key = gapKey(req.text)
      if (!key) continue
      if ((item.result === 'partly' || item.result === 'transferable') && !related.has(key)) {
        const fact = relatedFact(item.recordIds, records)
        if (fact) related.set(key, fact.id)
      }
      if (item.result !== 'new' && item.result !== 'partly') continue
      const g = found.get(key) ?? { text: req.text, must: new Set<Id>(), nice: new Set<Id>(), ids: [] }
      ;(req.tier === 'listed' ? g.nice : g.must).add(t.id)
      if (!g.ids.includes(t.id)) g.ids.push(t.id)
      found.set(key, g)
    }
  }
  const gaps = [...found.entries()].map(([key, g]): Gap => {
    // A job that asks for it as a must-have counts there, not again as a nice-to-have.
    const nice = [...g.nice].filter((id) => !g.must.has(id)).length
    const relatedId = related.get(key)
    return {
      key,
      text: g.text,
      must: g.must.size,
      nice,
      targetIds: g.ids,
      kind: gapKind(g.text, relatedId),
      ...(relatedId ? { relatedId } : {})
    }
  })
  gaps.sort((a, b) => b.must - a.must || b.nice - a.nice || a.text.localeCompare(b.text))
  return { gaps, jobs: targets.length, read }
}

/** True when a must-have that needs a role to get is asked for by most of the jobs read: time to rethink the targets. */
export const rethinkTargets = (g: Gap, read: number) => g.kind === 'role' && g.must * 2 > read

/** Companies as a short list: "Acme", "Acme and Globex", "Acme, Globex and Initech". */
export function listOf(names: string[]): string {
  const u = [...new Set(names)]
  if (u.length <= 1) return u[0] ?? ''
  return `${u.slice(0, -1).join(', ')} and ${u[u.length - 1]}`
}

/** A learning plan's three steps, by fixed templates: read the jobs' own words, do the work, then describe it. */
export function planSteps(gap: string, companies: string[]): string[] {
  const names = [...new Set(companies)]
  return [planRead(names.length ? listOf(names) : THOSE_JOBS, names.length === 1, gap), PLAN_DO, PLAN_WRITE]
}

const CLOSED = new Set(['Accepted', 'Declined', 'Rejected', 'Withdrawn', 'Skipped'])

/**
 * The search step for each week of a plan, from the person's own jobs: apply to one, ask who people know at one (the
 * contact the person added, if any), and follow up on one applied to. With no such job, a fixed step of the same kind.
 */
export function meanwhileSteps(targets: Target[]): [string, string, string] {
  const jobs = [...targets].filter((t) => !CLOSED.has(t.status)).sort((a, b) => a.addedAt.localeCompare(b.addedAt))
  const toApply = jobs.filter((t) => t.status === 'To apply' && t.tier !== 4)
  const apply = toApply[0]
  const contact = jobs.find((t) => t.contact?.trim())
  const applied = jobs.find((t) => t.status === 'Applied')
  // The way in first (principle 7, #211): who you know at a company comes the week before applying there.
  const first = contact ?? apply
  return [
    contact?.contact
      ? meanwhileContact(contact.contact.trim(), contact.company)
      : first
        ? meanwhileWho(first.company)
        : MEANWHILE_WHO,
    apply ? meanwhileApply(titleOf(apply)) : MEANWHILE_LOOK,
    applied ? meanwhileFollow(applied.company) : MEANWHILE_FOLLOW
  ]
}

// Fixed phrases that ask what to learn. Nothing beyond these is understood: other questions get the honest reply.
const LEARNING =
  /\bwhat (?:should|do|can|could) i (?:learn|study)\b|\bwhat to learn\b|\blearn first\b|\blearning plan\b|\bskill gaps?\b|\bgaps across\b|\bwhich skills? (?:should|do) i\b|\bwhat skills? (?:should|do) i\b/i

/** True when the person's own words ask what to learn, by a fixed phrase. */
export const asksAboutLearning = (text: string) => LEARNING.test(text)
