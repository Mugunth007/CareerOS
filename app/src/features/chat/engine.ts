import type { Block, CoachId, Id, Message, Rec, ReplyId, SentenceItem } from '../../model/types'
import { coachOf } from './coaches'
import {
  ADD_RESUME_HOW,
  FOR_NOW,
  JOBS_LATER,
  KEPT_AS_MATERIAL,
  NO_LINK,
  NOT_YET,
  OPEN_LATER,
  PASTE_A_JOB,
  READ_STOPPED,
  SAW_LINK,
  SAW_POSTING,
  SAW_RESUME,
  SAW_TEXT,
  TALK_LATER,
  yourRole
} from './copy'
import { classifyPaste } from './paste'

/** What a coach turn may use: who is answering and the person's records as they are now. */
interface EngineContext {
  coach: CoachId
  records: Rec[]
}

/** A read the screen runs through the existing resume path (the profile feature), never through the coach. */
export type ReadRequest = { kind: 'text'; text: string } | { kind: 'link'; url: string }

/** What the coach does next: say something, ask the screen to run a read, or open another screen. */
export type Turn = { kind: 'say'; blocks: Block[] } | { kind: 'read'; read: ReadRequest } | { kind: 'go'; hash: string }

/** How a read went, in the profile's own words, and the source it saved. */
export interface ReadResult {
  text: string | null
  sourceId?: Id
  stopped?: boolean
}

/**
 * Where coach turns come from. The coach runtime (PRD phase 0) is not built yet, so the only engine is the guided one
 * below. Sentences in what an engine returns are not checked yet: the store runs the claim check on every one before
 * it stores the message (docs/specs/chat.md).
 */
export interface CoachEngine {
  /** The coach's first message in a new conversation. */
  welcome(ctx: EngineContext): Block[]
  /** Up to three suggested messages above the composer. */
  suggestions(ctx: EngineContext): ReplyId[]
  /** The person sent a message. */
  answer(message: Message, ctx: EngineContext): Turn
  /** The person picked a reply or a suggestion; `about` is the message the reply was about, if any. */
  pick(reply: ReplyId, about: Message | undefined, ctx: EngineContext): Turn
  /** A coach joined the conversation. */
  joined(coach: CoachId, ctx: EngineContext): Block[]
  /** A read the screen ran has finished. */
  afterRead(result: ReadResult, ctx: EngineContext): Block[]
}

const say = (...items: (string | SentenceItem)[]): Block => ({
  kind: 'sentences',
  items: items.map((i) => (typeof i === 'string' ? { text: i, facts: [] } : i)),
  leftOut: [],
  checkedAgainst: []
})
const replies = (options: ReplyId[], about?: Id): Block => ({ kind: 'replies', options, ...(about ? { about } : {}) })

/** The role the person holds now, or held last: one with no end or "present" first, then the latest start. */
function currentRole(records: Rec[]) {
  const roles = records.flatMap((r) => (r.kind === 'position' && r.prov.review !== 'rejected' ? [r] : []))
  const open = roles.filter((r) => !r.end || r.end.toLowerCase() === 'present')
  const pool = open.length ? open : roles
  return [...pool].sort((a, b) => (b.start ?? '').localeCompare(a.start ?? ''))[0]
}

const hasProfile = (records: Rec[]) => records.some((r) => r.prov.review !== 'rejected')

/**
 * The guided engine: every coach message is built by code from the fixed templates in copy.ts and the person's
 * records, never from free text. An open question gets an honest reply that the coaches can't answer those yet.
 */
export const guidedEngine: CoachEngine = {
  welcome({ coach, records }) {
    const role = currentRole(records)
    return [
      say(
        coachOf(coach).hello,
        ...(role ? [{ text: yourRole(role.title, role.organization), facts: [role.id] }] : []),
        FOR_NOW
      )
    ]
  },

  suggestions({ records }) {
    return hasProfile(records) ? ['look-at-job', 'what-can-you-do'] : ['add-resume', 'look-at-job', 'what-can-you-do']
  },

  answer(message, ctx) {
    const paste = message.blocks.find((b) => b.kind === 'pasted')
    if (paste?.kind === 'pasted') {
      const kind = paste.as === 'link' ? 'link' : classifyPaste(paste.text)
      if (kind === 'link')
        return { kind: 'say', blocks: [say(SAW_LINK), replies(['read-job', 'read-page', 'just-talk'], message.id)] }
      if (kind === 'posting')
        return { kind: 'say', blocks: [say(SAW_POSTING), replies(['read-as-job', 'just-talk'], message.id)] }
      if (kind === 'resume')
        return { kind: 'say', blocks: [say(SAW_RESUME), replies(['add-to-profile', 'just-talk'], message.id)] }
      return { kind: 'say', blocks: [say(SAW_TEXT, TALK_LATER), replies(['what-can-you-do'])] }
    }
    return {
      kind: 'say',
      blocks: [say(NOT_YET, FOR_NOW), replies(guidedEngine.suggestions(ctx))]
    }
  },

  pick(reply, about, ctx) {
    const pasted = about?.blocks.find((b) => b.kind === 'pasted')
    switch (reply) {
      case 'add-resume':
        return { kind: 'say', blocks: [say(ADD_RESUME_HOW)] }
      case 'look-at-job':
        return { kind: 'say', blocks: [say(PASTE_A_JOB)] }
      case 'what-can-you-do':
        return { kind: 'say', blocks: [say(coachOf(ctx.coach).hello, FOR_NOW, OPEN_LATER)] }
      case 'read-job':
      case 'read-as-job':
        return { kind: 'say', blocks: [say(JOBS_LATER), replies(['open-jobs'])] }
      case 'read-page':
        return pasted?.kind === 'pasted' && pasted.as === 'link'
          ? { kind: 'read', read: { kind: 'link', url: pasted.text } }
          : { kind: 'say', blocks: [say(NO_LINK)] }
      case 'add-to-profile':
        return pasted?.kind === 'pasted'
          ? { kind: 'read', read: { kind: 'text', text: pasted.text } }
          : { kind: 'say', blocks: [say(ADD_RESUME_HOW)] }
      case 'just-talk':
        return { kind: 'say', blocks: [say(TALK_LATER, KEPT_AS_MATERIAL), replies(['what-can-you-do'])] }
      case 'open-profile':
        return { kind: 'go', hash: '#/profile' }
      case 'open-jobs':
        return { kind: 'go', hash: '#/targets' }
    }
  },

  joined(coach) {
    return [{ kind: 'divider', coach }, say(coachOf(coach).hello)]
  },

  afterRead(result) {
    if (result.stopped) return [say(READ_STOPPED)]
    const blocks: Block[] = []
    if (result.text) blocks.push(say(result.text))
    if (result.sourceId) blocks.push({ kind: 'card', card: { type: 'source', sourceId: result.sourceId } })
    return blocks.length ? blocks : [say(READ_STOPPED)]
  }
}
