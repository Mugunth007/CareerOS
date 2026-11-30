import type { JobVerdict } from '../../domain/dealBreakers'
import { labelOf } from '../../domain/labels'
import { titleOf } from '../../domain/targets'
import { localDay } from '../../domain/days'
import { followUpDue } from '../../domain/followUp'
import type { CoachId, Contact, Conversation, FitRead, Id, Rec, ReplyId, SentenceItem, Target } from '../../model/types'
import {
  GAPS_FIRST,
  NEXT_ANSWER,
  NEXT_DEAL_BREAKER,
  NEXT_FOLLOW_UP,
  NEXT_READ,
  NEXT_SKIP,
  SOME_UNCONFIRMED,
  closestRole,
  closestWork,
  nextContact,
  nextNetwork,
  nextApplyContact,
  nextApplyNetwork,
  restsOnFact,
  restsOnRole,
  restsOnSkill,
  restsOnWork
} from './copy'
import { contactAt, spellingsOf } from './drafts'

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

/**
 * The next step, the way in (PRD principle 7): a contact the person added, else their own network, then an
 * informational chat, then applying cold. A contact is named only because the person added it.
 */
export function nextStepOf(
  target: Target,
  v: JobVerdict,
  fit: FitRead | null,
  /** `records` give the names the person saved for one company (spellingsOf), so a contact matches through them. */
  o: { contacts?: Contact[]; records?: Rec[]; today?: Date } = {}
): { text: string; draft?: ReplyId } {
  // An application waiting on a reply comes first: a follow-up, once a week has passed or the day set has come.
  if (o.today && followUpDue(target, localDay(o.today))) return { text: NEXT_FOLLOW_UP, draft: 'draft-follow-up' }
  if (v.verdict === 'skip') return { text: NEXT_SKIP }
  if (v.unknown) return { text: NEXT_DEAL_BREAKER }
  if (!fit) return { text: NEXT_READ }
  if (fit.asks?.length) return { text: NEXT_ANSWER }
  // The way in (principle 7), and Apply and Apply with a referral differ (#211): a referral is the next step for one, a
  // quick word from someone inside, then applying, for the other.
  const at = contactAt(target, o.contacts ?? [], spellingsOf(o.records ?? []))
  const apply = v.verdict === 'apply'
  return at
    ? {
        text: apply ? nextApplyContact(at.to.name, target.company) : nextContact(at.to.name, target.company),
        draft: 'draft-referral'
      }
    : { text: apply ? nextApplyNetwork(target.company) : nextNetwork(target.company), draft: 'draft-note' }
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
