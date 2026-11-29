import type { Repo } from '../model/repo'
import type { Conversation, Id, KeptPlans } from '../model/types'

// Deleting conversations (PRD 6.7). A conversation is only its messages: the facts, jobs, resumes and contacts made in
// it are stored on their own and stay. Its plans are cards inside its messages, so they are kept apart first.

/** The plans a conversation holds, as KeptPlans under `id`, or null when it holds none (a removed plan is not kept). */
export function keptPlansOf(conv: Conversation, id: Id): KeptPlans | null {
  const messages = conv.messages.flatMap((m) => {
    const blocks = m.blocks.filter(
      (b) => b.kind === 'card' && (b.card.type === 'first-week' || (b.card.type === 'plan' && !b.card.removed))
    )
    return blocks.length ? [{ ...m, blocks }] : []
  })
  if (!messages.length) return null
  const { messages: _all, ...head } = conv
  return { ...head, id, messages }
}

/** What a delete removed, so Undo can put it back. */
export interface Deleted {
  conv: Conversation
  /** The id its plans were kept under, when it had any. */
  keptId: Id | null
}

// The conversations deleted while the app is open. Work a coach started in one before it was deleted (a read, a
// reply) must not save it back: the conversation's store asks here before it saves one that was already saved.
const deleted = new Set<Id>()
/** Whether this conversation was deleted (and not put back) since the app opened. */
export const wasDeleted = (id: Id) => deleted.has(id)
/** A new conversation saved under an id that was deleted before (Getting started has a fixed id) is not deleted. */
export const savedAgain = (id: Id) => {
  deleted.delete(id)
}

let seq = 0
const keptId = (conv: Conversation) => `kept_${conv.id}_${Date.now().toString(36)}${(seq++).toString(36)}`

/** Deletes one conversation, keeping its plans first. Null when it is not stored. */
export async function deleteConversation(repo: Repo, id: Id): Promise<Deleted | null> {
  const conv = await repo.chats.get(id)
  if (!conv) return null
  const kid = keptId(conv)
  const kept = keptPlansOf(conv, kid)
  if (kept) await repo.keptPlans.put(kept)
  deleted.add(id)
  await repo.chats.remove(id)
  return { conv, keptId: kept ? kid : null }
}

/** Undo: the conversation back as it was, and its plans back in it rather than kept apart. */
export async function restoreConversation(repo: Repo, d: Deleted): Promise<void> {
  deleted.delete(d.conv.id)
  await repo.chats.save(d.conv)
  if (d.keptId) await repo.keptPlans.remove(d.keptId)
}

/**
 * Deletes every conversation, keeping their plans. One read returns at most a page of heads, so it reads again until
 * none are left. Says how many it deleted.
 */
export async function deleteAllConversations(repo: Repo): Promise<number> {
  const gone = new Set<Id>()
  for (let heads = await repo.chats.list(); heads.length; heads = await repo.chats.list())
    for (const h of heads) {
      // A conversation still listed after it was deleted would loop for ever: stop and say so.
      if (gone.has(h.id)) throw new Error(`Delete all conversations: ${h.id} is still there`)
      gone.add(h.id)
      await deleteConversation(repo, h.id)
    }
  return gone.size
}
