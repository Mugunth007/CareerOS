import type { DealBreaker } from '../../domain/dealBreakers'
import { labelOf } from '../../domain/labels'
import { titleOf } from '../../domain/targets'
import type { CoachId, Conversation, FitRead, Id, Rec, SentenceItem, Target, Verdict } from '../../model/types'
import {
  CHECK_NAMES,
  GAPS_FIRST,
  NEXT_ANSWER,
  NEXT_READ,
  NEXT_SKIP,
  SOME_UNCONFIRMED,
  aboveFloor,
  belowFloor,
  closestRole,
  closestWork,
  countedYears,
  nextContact,
  nextNetwork,
  restsOnFact,
  restsOnRole,
  restsOnSkill,
  restsOnWork,
  ANSWER_NOTES,
  SPONSOR_RULED_OUT
} from './copy'

// The job conversation (docs/specs/chat.md): one per job, its cards drawn live from the job, the answers and the
// latest fit read. Everything here is code; Claude's only part is the fit read itself, which its task checks.

/** The stored conversation about this job, if there is one. There is only ever one per job. */
export function jobConversationOf<T extends Pick<Conversation, 'id' | 'topic'>>(
  heads: T[],
  targetId: Id
): T | undefined {
  return heads.find((c) => c.topic.kind === 'job' && c.topic.targetId === targetId)
}

/** A new conversation about one job, titled by code "Company · Role". */
export function newJobConversation(id: Id, target: Target, coach: CoachId, at: string): Conversation {
  return {
    id,
    title: titleOf(target),
    titleBy: 'app',
    topic: { kind: 'job', targetId: target.id },
    coach,
    createdAt: at,
    updatedAt: at,
    messages: []
  }
}

/** The verdict to show: Skip when any deal-breaker is not met, whatever the skills; else the fit read's own. */
export function verdictOf(dbs: DealBreaker[], fit: FitRead | null): Verdict | null {
  if (dbs.some((d) => d.state === 'not-met')) return 'skip'
  return fit?.verdict ?? null
}

/** What a deal-breaker row says beside its name: the job's words and how code settled it. */
export function dealBreakerNote(d: DealBreaker): string {
  const how =
    d.check === 'years' && d.counted && !d.answer
      ? countedYears(d.counted.years)
      : d.check === 'pay' && d.floor
        ? d.state === 'met'
          ? aboveFloor(d.floor)
          : belowFloor(d.floor)
        : d.answer
          ? d.answer === 'with-sponsorship' && d.state === 'not-met'
            ? `${ANSWER_NOTES[d.answer]}, and ${SPONSOR_RULED_OUT}`
            : ANSWER_NOTES[d.answer]
          : null
  return how ? `${d.asked} · ${how}` : d.asked
}

/** The words a failed deal-breaker is named by, for the reason and the coach's line. */
export const failedWhat = (d: DealBreaker) => (d.check === 'pay' ? `${CHECK_NAMES.pay}, ${d.asked}` : d.asked)

/** The records a deal-breaker row rests on: the roles counted for years. The rest only the person can say. */
export const dealBreakerFacts = (d: DealBreaker): Id[] =>
  d.check === 'years' && d.counted && !d.answer ? d.counted.recordIds : []

/**
 * The next step, the way in (PRD principle 7): a contact the person added, else their own network, then an
 * informational chat, then applying cold. A contact is named only because the person added it.
 */
export function nextStepOf(target: Target, verdict: Verdict | null, fit: FitRead | null): string {
  if (verdict === 'skip') return NEXT_SKIP
  if (!fit) return NEXT_READ
  if (fit.asks?.length) return NEXT_ANSWER
  const contact = target.contact?.trim()
  return contact ? nextContact(contact, target.company) : nextNetwork(target.company)
}

/** The records a read rests on, not rejected, in the order its items cite them. */
export function readRestsOn(fit: FitRead, records: Rec[]): Rec[] {
  const byId = new Map(records.map((r) => [r.id, r]))
  const ids = [...new Set(fit.items.filter((i) => i.result !== 'new').flatMap((i) => i.recordIds))]
  return ids.map((id) => byId.get(id)).filter((r): r is Rec => !!r && r.prov.review !== 'rejected')
}

function restsOn(r: Rec): string {
  switch (r.kind) {
    case 'position':
      return restsOnRole(r.title, r.organization)
    case 'skill':
      return restsOnSkill(r.name)
    case 'achievement':
      return restsOnWork(r.text)
    default:
      return restsOnFact(labelOf(r))
  }
}

/**
 * What the coach says after a fit read, built by code from the read and the records, never by Claude. Each sentence
 * about the person cites the record it is built from, so the claim check runs on it before it is stored.
 */
export function fitSentences(fit: FitRead, target: Target, records: Rec[]): SentenceItem[] {
  const byId = new Map(records.map((r) => [r.id, r]))
  const tierOf = new Map(target.requirements.map((r) => [r.id, r.tier]))
  // The records as the read cited them. One rejected since is not filtered out here: the claim check decides, and the
  // message then says a sentence was left out and why.
  const live = (ids: Id[]) => ids.map((id) => byId.get(id)).filter((r): r is Rec => !!r)
  const out: SentenceItem[] = []
  // The strongest support: a core requirement the profile meets, else any it meets.
  const met = fit.items.filter((i) => i.result === 'met' && tierOf.get(i.requirementId) !== 'boilerplate')
  const best = [...met.filter((i) => tierOf.get(i.requirementId) === 'core'), ...met]
    .map((i) => live(i.recordIds))
    .find((rs) => rs.length > 0)
  const top = best?.find((r) => r.kind === 'position' || r.kind === 'achievement') ?? best?.[0]
  if (top) out.push({ text: restsOn(top), facts: [top.id] })
  // The nearest work for a requirement met only from another setting.
  const near = fit.items
    .filter((i) => i.result === 'transferable' || i.result === 'partly')
    .map((i) => live(i.recordIds).find((r) => r.kind === 'achievement' || r.kind === 'position'))
    .find((r) => r && r.id !== top?.id)
  if (near?.kind === 'position') out.push({ text: closestRole(near.title, near.organization), facts: [near.id] })
  else if (near?.kind === 'achievement') out.push({ text: closestWork(near.text), facts: [near.id] })
  if (readRestsOn(fit, records).some((r) => r.prov.review !== 'confirmed'))
    out.push({ text: SOME_UNCONFIRMED, facts: [] })
  if (fit.gaps.length && fit.verdict !== 'skip') out.push({ text: GAPS_FIRST, facts: [] })
  return out
}
