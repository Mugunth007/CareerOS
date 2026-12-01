import type { Achievement, DraftKind, Id, Rec } from '../model/types'
import { currentRole } from './profile'

// Draft messages (PRD 9.10, 10): which records a new draft rests on. The draft's words are fixed templates in the chat
// feature's copy; this chooses only the facts, so the guided engine and the 2.0b draftMessage tool choose the same ones.

const live = (r: Rec | undefined) => r && r.prov.review !== 'rejected'

/**
 * The strongest achievements, in order, simply: confirmed ones first; then one with a figure in it; then one from the
 * most recent role; then the shorter, so a draft stays short. "Your words" records are left out (they restate a fact),
 * and so is anything rejected or in `skip`.
 */
export function strongest(records: Rec[], n: number, skip: Id[] = []): Achievement[] {
  const byId = new Map(records.map((r) => [r.id, r]))
  const startOf = (a: Achievement) => {
    const p = a.positionId ? byId.get(a.positionId) : undefined
    return p?.kind === 'position' ? (p.start ?? '') : ''
  }
  return records
    .flatMap((r) => (r.kind === 'achievement' && live(r) && !r.bridgeOf && !skip.includes(r.id) ? [r] : []))
    .sort(
      (a, b) =>
        Number(b.prov.review === 'confirmed') - Number(a.prov.review === 'confirmed') ||
        Number(b.numbers.length > 0 || /\d/.test(b.text)) - Number(a.numbers.length > 0 || /\d/.test(a.text)) ||
        startOf(b).localeCompare(startOf(a)) ||
        a.text.length - b.text.length
    )
    .slice(0, n)
}

/** The draft kinds that reply to an offer (#360): saying yes as it is, questions first, or one ask. */
export const OFFER_REPLIES = ['accept', 'questions', 'counter'] as const
export const isOfferReply = (kind: string): kind is (typeof OFFER_REPLIES)[number] =>
  (OFFER_REPLIES as readonly string[]).includes(kind)

/**
 * The records a new draft rests on, chosen once, when it is made, so it stays the same draft: for a referral ask the
 * most recent role and the two strongest achievements. A follow-up uses none: an achievement is on the resume already,
 * so the person is asked for a real update since they applied (#446). A note about the search (#475) rests on the most
 * recent role and the strongest achievement, and a counter to an offer (#360) on the strongest achievement. The others
 * use no facts either.
 */
export function draftFacts(kind: DraftKind, records: Rec[]): Id[] {
  // A counter to an offer (#360) gives one reason from the person's work: their strongest achievement.
  if (kind === 'counter') return strongest(records, 1).map((a) => a.id)
  if (kind === 'referral' || kind === 'search') {
    const role = currentRole(records)
    return [...(role ? [role.id] : []), ...strongest(records, kind === 'search' ? 1 : 2).map((a) => a.id)]
  }
  return []
}

/** What a new draft is made of (PRD 10 draftMessage): its kind, its job, the contact it is to and the records it rests on. */
export interface DraftPlan {
  kind: DraftKind
  targetId: Id
  contactId?: Id
  facts: Id[]
}

/** A new draft for one job, as data: the facts chosen once by draftFacts, never its words. */
export function draftMessage({
  kind,
  targetId,
  contactId,
  records
}: {
  kind: DraftKind
  targetId: Id
  contactId?: Id
  records: Rec[]
}): DraftPlan {
  return { kind, targetId, ...(contactId ? { contactId } : {}), facts: draftFacts(kind, records) }
}
