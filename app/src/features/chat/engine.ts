import type { Block, CoachId, Conversation, Id, Message, Rec, ReplyId, SentenceItem } from '../../model/types'
import { coachOf } from './coaches'
import {
  ADD_RESUME_HOW,
  CAREER_HELLO,
  CONFIRM_LATER,
  CRISIS_REPLY,
  DIRECTION_INTRO,
  DISTRESS_REPLY,
  FOR_NOW,
  GOT_A_JOB,
  HOW_ARE_YOU,
  JUST_ASK,
  MOOD_ACK,
  PLAN_INTRO,
  RESUME_OFFER,
  SAMPLE_WHILE,
  KEPT_AS_MATERIAL,
  ADD_BY_HAND_LATER,
  NO_LINK,
  NOT_YET,
  NO_POSTING,
  NOTE_LATER,
  SAW_LINKS,
  SKILL_GAP_LATER,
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
import { MAX_LINKS, classifyPaste, linksIn } from './paste'
import { wellbeingOf } from './wellbeing'

/** The Getting started conversation, the first run (docs/specs/chat.md). There is only ever one. */
export const START_ID = 'conv_start'

/** What a coach turn may use: who is answering, the person's records as they are now, and the conversation so far. */
interface EngineContext {
  coach: CoachId
  records: Rec[]
  conv?: Conversation | null
}

/** A read the screen runs through the existing resume path (the profile feature), never through the coach. */
export type ReadRequest = { kind: 'text'; text: string } | { kind: 'link'; url: string }

/** Jobs the screen reads exactly as the Jobs screen does: one link, several, or pasted posting text. */
export type JobRequest = { url: string } | { text: string }

/**
 * What the coach does next: say something (and then, perhaps, open another screen or put the person in the composer),
 * ask the screen to run a read, or open another screen.
 */
export type Turn =
  | { kind: 'say'; blocks: Block[]; after?: { go: string } | { focus: 'composer' } }
  | { kind: 'read'; read: ReadRequest }
  | { kind: 'job'; jobs: JobRequest[] }
  | { kind: 'go'; hash: string }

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
  /** A read the screen ran has finished: one or more coach messages. */
  afterRead(result: ReadResult, ctx: EngineContext): Block[][]
}

const say = (...items: (string | SentenceItem)[]): Block => ({
  kind: 'sentences',
  items: items.map((i) => (typeof i === 'string' ? { text: i, facts: [] } : i)),
  leftOut: [],
  checkedAgainst: []
})
const replies = (options: ReplyId[], about?: Id): Block => ({ kind: 'replies', options, ...(about ? { about } : {}) })

/** The role the person holds now, or held last: one with no end or "present" first, then the latest start. */
export function currentRole(records: Rec[]) {
  const roles = records.flatMap((r) => (r.kind === 'position' && r.prov.review !== 'rejected' ? [r] : []))
  const open = roles.filter((r) => !r.end || r.end.toLowerCase() === 'present')
  const pool = open.length ? open : roles
  return [...pool].sort((a, b) => (b.start ?? '').localeCompare(a.start ?? ''))[0]
}

const hasProfile = (records: Rec[]) => records.some((r) => r.prov.review !== 'rejected')

const MOODS = ['mood-laid-off', 'mood-searching', 'mood-changing', 'mood-skip'] as const
type Mood = (typeof MOODS)[number]
const isMood = (r: ReplyId): r is Mood => (MOODS as readonly ReplyId[]).includes(r)
const BEGIN: ReplyId[] = ['add-resume', 'see-sample', 'just-ask']

const isStart = (conv?: Conversation | null) => conv?.id === START_ID
/** How the person said they are, from the reply they picked in Getting started. */
function moodOf(conv?: Conversation | null): Mood | null {
  for (const m of conv?.messages ?? [])
    for (const b of m.blocks) if (b.kind === 'replies' && b.picked && isMood(b.picked)) return b.picked
  return null
}
const hasCard = (conv: Conversation | null | undefined, type: string) =>
  !!conv?.messages.some((m) => m.blocks.some((b) => b.kind === 'card' && b.card.type === type))

/** What comes after the first resume read in Getting started: the plan for a layoff, the questions, the next job. */
function nextSteps(conv?: Conversation | null): Block[][] {
  if (!isStart(conv) || hasCard(conv, 'direction')) return []
  const direction = [say(DIRECTION_INTRO), { kind: 'card', card: { type: 'direction' } } as Block]
  if (moodOf(conv) === 'mood-laid-off')
    return [[say(PLAN_INTRO), { kind: 'card', card: { type: 'first-week', done: [] } }], direction]
  return [direction, [say(GOT_A_JOB)]]
}

/** The person's own words in a message, without anything pasted. */
const ownWords = (message: Message) => message.blocks.flatMap((b) => (b.kind === 'words' ? [b.text] : [])).join(' ')

/**
 * The guided engine: every coach message is built by code from the fixed templates in copy.ts and the person's
 * records, never from free text. An open question gets an honest reply that the coaches can't answer those yet.
 */
export const guidedEngine: CoachEngine = {
  welcome({ coach, records, conv }) {
    if (isStart(conv)) return [say(CAREER_HELLO, HOW_ARE_YOU), replies([...MOODS])]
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
    // Wellbeing comes before anything else (PRD 9.6). A crisis gets the support lines and no job task in that reply.
    const feeling = wellbeingOf(ownWords(message))
    if (feeling === 'crisis')
      return { kind: 'say', blocks: [say(CRISIS_REPLY), { kind: 'card', card: { type: 'wellbeing' } }] }
    const first = feeling === 'distress' ? [say(DISTRESS_REPLY)] : []
    const paste = message.blocks.find((b) => b.kind === 'pasted')
    if (paste?.kind === 'pasted') {
      const kind = paste.as === 'link' ? 'link' : classifyPaste(paste.text)
      const blocks =
        kind === 'link'
          ? [say(SAW_LINK), replies(['read-job', 'read-page', 'just-talk'], message.id)]
          : kind === 'links'
            ? [say(SAW_LINKS(linksIn(paste.text).length)), replies(['read-jobs', 'just-talk'], message.id)]
            : kind === 'posting'
              ? [say(SAW_POSTING), replies(['read-as-job', 'just-talk'], message.id)]
              : kind === 'resume'
                ? [say(SAW_RESUME), replies(['add-to-profile', 'just-talk'], message.id)]
                : [say(SAW_TEXT, TALK_LATER), replies(['what-can-you-do'])]
      return { kind: 'say', blocks: [...first, ...blocks] }
    }
    // Distress gets the acknowledgement and a smaller step, never a push to do more.
    if (feeling === 'distress') return { kind: 'say', blocks: first }
    return {
      kind: 'say',
      blocks: [say(NOT_YET, FOR_NOW), replies(guidedEngine.suggestions(ctx))]
    }
  },

  pick(reply, about, ctx) {
    const pasted = about?.blocks.find((b) => b.kind === 'pasted')
    if (isMood(reply)) return { kind: 'say', blocks: [say(MOOD_ACK[reply], RESUME_OFFER), replies(BEGIN)] }
    switch (reply) {
      case 'see-sample':
        return {
          kind: 'say',
          blocks: [say(SAMPLE_WHILE), replies(['add-resume', 'just-ask'])],
          after: { go: '#/sample' }
        }
      case 'just-ask':
        return { kind: 'say', blocks: [say(JUST_ASK)], after: { focus: 'composer' } }
      case 'add-resume':
        return { kind: 'say', blocks: [say(ADD_RESUME_HOW)] }
      case 'look-at-job':
        return { kind: 'say', blocks: [say(PASTE_A_JOB)] }
      case 'what-can-you-do':
        return { kind: 'say', blocks: [say(coachOf(ctx.coach).hello, FOR_NOW, OPEN_LATER)] }
      case 'read-job':
        return pasted?.kind === 'pasted' && pasted.as === 'link'
          ? { kind: 'job', jobs: [{ url: pasted.text }] }
          : { kind: 'say', blocks: [say(NO_LINK)] }
      case 'read-jobs': {
        const urls = pasted?.kind === 'pasted' ? linksIn(pasted.text).slice(0, MAX_LINKS) : []
        return urls.length
          ? { kind: 'job', jobs: urls.map((url) => ({ url })) }
          : { kind: 'say', blocks: [say(NO_LINK)] }
      }
      case 'read-as-job':
        return pasted?.kind === 'pasted' && pasted.as === 'text'
          ? { kind: 'job', jobs: [{ text: pasted.text }] }
          : { kind: 'say', blocks: [say(NO_POSTING)] }
      case 'draft-note':
        return { kind: 'say', blocks: [say(NOTE_LATER)] }
      case 'ask-skill-gap':
        return { kind: 'say', blocks: [say(SKILL_GAP_LATER)] }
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

  afterRead(result, { conv }) {
    if (result.stopped) return [[say(READ_STOPPED)]]
    if (!result.sourceId) {
      // Nothing was saved: the profile's own words say why, and in Getting started Profile is where to add by hand.
      const why = result.text ?? READ_STOPPED
      return [isStart(conv) ? [say(why, ADD_BY_HAND_LATER), replies(['open-profile'])] : [say(why)]]
    }
    const found: Block[] = [
      ...(result.text ? [say(result.text, CONFIRM_LATER)] : [say(CONFIRM_LATER)]),
      { kind: 'card', card: { type: 'facts', sourceId: result.sourceId } }
    ]
    return [found, ...nextSteps(conv)]
  }
}
