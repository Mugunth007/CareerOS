import type { Repo } from '../model/repo'
import type { Conversation, Id } from '../model/types'

// Deleting conversations (PRD 6.7). A conversation is only its messages: the facts, jobs, resumes, contacts, plans and
// drafts made in it are stored on their own and stay. Its plan and draft cards point at them, so nothing is copied.

/** What a delete removed, so Undo can put it back. */
export interface Deleted {
  conv: Conversation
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

/** Deletes one conversation; its plans and drafts stay. Null when it is not stored. */
export async function deleteConversation(repo: Repo, id: Id): Promise<Deleted | null> {
  const conv = await repo.chats.get(id)
  if (!conv) return null
  deleted.add(id)
  await repo.chats.remove(id)
  return { conv }
}

/** Undo: the conversation back as it was, its cards pointing at the same plans and drafts. */
export async function restoreConversation(repo: Repo, d: Deleted): Promise<void> {
  deleted.delete(d.conv.id)
  await repo.chats.save(d.conv)
}

/**
 * Deletes every conversation; their plans and drafts stay. One read returns at most a page of heads, so it reads again until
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
