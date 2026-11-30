import type { Repo } from '../repo'
import type { Block, Conversation, Draft, FirstWeekItem, Id, MadeIn, Plan } from '../types'

// Migration steps `2-plans` and `2-drafts` (docs/specs/model.md): plan and draft cards held the plan or draft itself.
// Each becomes its own document, and the card points at it. The id comes from where the card is (the conversation or
// kept-plans document, the message and the block), so running a step again finds the same document.

/** A card as stored before these steps: the plan or the draft inside it. */
type OldCard =
  | { type: 'first-week'; done: FirstWeekItem[] }
  | { type: 'plan'; gap: string; targetIds: Id[]; done: number[]; removed?: boolean }
  | ({ type: 'draft' } & Omit<Draft, 'id' | 'madeIn' | 'createdAt' | 'updatedAt' | 'rev'>)

/** The id of the document made from the card at this place. */
export const docIdAt = (prefix: 'plan' | 'draft', convId: Id, messageId: Id, block: number) =>
  `${prefix}_${convId}_${messageId}_${block}`

/** The document an old card holds, or null when the card is not one of `kind` or already points at a document. */
function docOf(kind: 'plans' | 'drafts', card: unknown, id: Id, madeIn: MadeIn, at: string): Plan | Draft | null {
  const c = card as OldCard & { planId?: unknown; draftId?: unknown }
  const base = { id, madeIn, createdAt: at, updatedAt: at }
  if (kind === 'plans' && c.type === 'first-week' && c.planId === undefined)
    return { ...base, kind: 'first-week', targetIds: [], done: [...c.done] }
  if (kind === 'plans' && c.type === 'plan' && c.planId === undefined)
    return {
      ...base,
      kind: 'learning',
      gap: c.gap,
      targetIds: [...c.targetIds],
      done: [...c.done],
      ...(c.removed ? { removed: true } : {})
    }
  if (kind === 'drafts' && c.type === 'draft' && c.draftId === undefined) {
    const { type: _type, ...draft } = c
    void _type
    return { ...draft, ...base }
  }
  return null
}

/**
 * The conversation with each old card of `kind` pointing at a document, and those documents; null when it has none.
 * `madeIn` is where the documents say they were made.
 */
function rewrite(kind: 'plans' | 'drafts', conv: Conversation, madeIn: MadeIn) {
  const docs: (Plan | Draft)[] = []
  const messages = conv.messages.map((m) => ({
    ...m,
    blocks: m.blocks.map((b, i): Block => {
      if (b.kind !== 'card') return b
      const id = docIdAt(kind === 'plans' ? 'plan' : 'draft', conv.id, m.id, i)
      const doc = docOf(kind, b.card, id, madeIn, m.at)
      if (!doc) return b
      docs.push(doc)
      const type = b.card.type as 'first-week' | 'plan' | 'draft'
      return { kind: 'card', card: type === 'draft' ? { type, draftId: id } : { type, planId: id } }
    })
  }))
  return docs.length ? { conv: { ...conv, messages }, docs } : null
}

/**
 * One step: every conversation, then every kept-plans document. Each document is written before the card that points
 * at it; one already there (from a run that stopped) is kept as it is.
 */
export function cardsToDocs(kind: 'plans' | 'drafts') {
  return async (repo: Repo): Promise<void> => {
    const keep = async (docs: (Plan | Draft)[]) => {
      for (const d of docs) {
        if (kind === 'plans' && (await repo.plans.get(d.id)) === null) await repo.plans.put(d as Plan)
        if (kind === 'drafts' && (await repo.drafts.get(d.id)) === null) await repo.drafts.put(d as Draft)
      }
    }
    // At most MAX_CONVERSATIONS heads, under one read's LIST_LIMIT.
    for (const head of await repo.chats.list()) {
      const conv = await repo.chats.get(head.id)
      const out = conv && rewrite(kind, conv, { id: conv.id, title: conv.title })
      if (!out) continue
      await keep(out.docs)
      await repo.chats.save(out.conv)
    }
    // Kept plans hold only plan cards; their conversation is deleted, so they say where they were made by its title.
    if (kind === 'plans')
      for (const kept of await repo.keptPlans.all()) {
        const out = rewrite(kind, kept, { id: kept.id, title: kept.title })
        if (!out) continue
        await keep(out.docs)
        await repo.keptPlans.put(out.conv)
      }
  }
}
