import { strongest } from '../domain/drafts'
import { currentRole } from '../domain/profile'
import type { Id, Rec } from '../model/types'
import { checkChatSentence, type ChatRule } from './claims'
import { wordCount } from './draftRules'

// The rules a "Tell me about yourself" pitch is held to (PRD v2.1 sections 5 principle 8, 7 "My pitch" and 9.10, #337).
// The pitch is in the first person, so each sentence is read as a sentence about "you" and run through the chat claim
// check in pitch mode (markers real, line rules, filler, counts, names, the target job's title). On top of those: it
// rests only on confirmed facts, says what the person did themselves, gives no total years they didn't add, and the
// whole pitch keeps to 120 words. A sentence that fails is dropped; only its rule is kept.

export const PITCH_WORDS = 120

export type PitchRule = ChatRule | 'years' | 'not-own' | 'over-limit'

export interface PitchContext {
  records: Rec[]
  /** Words the person saved for their roles (Bridge wording): allowed as words, never as evidence. */
  bridgeTerms?: string[]
  /** The one job the pitch is for, if any: its title at its company is never the person's. */
  job?: { company: string; role: string }
}

export interface CheckedPitch {
  sentences: { text: string; facts: Id[] }[]
  dropped: PitchRule[]
}

// First person to second, so the claim check reads the sentence as one about the person.
const SWAPS: [RegExp, string][] = [
  [/\bI['’]m\b/g, 'you are'],
  [/\bI['’]ve\b/g, 'you have'],
  [/\bI['’]d\b/g, 'you would'],
  [/\bI['’]ll\b/g, 'you will'],
  [/\bI\b/g, 'you'],
  [/\bmy\b/gi, 'your'],
  [/\bme\b/gi, 'you'],
  [/\bmyself\b/gi, 'yourself'],
  [/\bmine\b/gi, 'yours']
]
const asYou = (s: string) => SWAPS.reduce((t, [re, w]) => t.replace(re, w), s)

// "We shipped" or "the team built" with no "I" in the sentence says what others did, not the person.
const OTHERS = /\b(?:we|our team|the team|my team)\b/i
const OWN = /\b(?:I|I['’](?:m|ve|d|ll))\b/
const YEARS = /\b(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b/gi
const MARKER = /\[f:([\w-]+)\]/g

/** The pitch's sentences that pass, in order, within 120 words. Markers come out of the text into `facts`. */
export function checkPitch(sentences: string[], ctx: PitchContext): CheckedPitch {
  const live = ctx.records.filter((r) => r.prov.review !== 'rejected')
  // Only confirmed facts may be cited: they are the only ones a pitch is given.
  const confirmed = new Set(live.filter((r) => r.prov.review === 'confirmed').map((r) => r.id))
  const ownText = live.map((r) => JSON.stringify(r)).join('\n')
  const out: CheckedPitch = { sentences: [], dropped: [] }
  let words = 0
  for (const raw of sentences) {
    const s = raw.replace(/\s+/g, ' ').trim()
    if (!s) continue
    const marked = [...s.matchAll(MARKER)].map((m) => m[1])
    if (marked.some((id) => !confirmed.has(id))) {
      out.dropped.push('unsent-record')
      continue
    }
    const plain = s.replace(MARKER, '')
    if (OTHERS.test(plain) && !OWN.test(plain)) {
      out.dropped.push('not-own')
      continue
    }
    const years = [...plain.matchAll(YEARS)].map((m) => m[0])
    if (years.some((y) => !ownText.toLowerCase().includes(y.toLowerCase()))) {
      out.dropped.push('years')
      continue
    }
    const r = checkChatSentence(asYou(s), {
      records: ctx.records,
      sent: confirmed,
      mode: 'pitch',
      ...(ctx.bridgeTerms ? { bridgeTerms: ctx.bridgeTerms } : {}),
      ...(ctx.job ? { job: ctx.job } : {})
    })
    if (!r.ok) {
      out.dropped.push(r.rule)
      continue
    }
    const text = plain
      .replace(/\s+([.!?,;:])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim()
    const n = wordCount(text)
    if (words + n > PITCH_WORDS) {
      out.dropped.push('over-limit')
      continue
    }
    words += n
    out.sentences.push({ text, facts: r.facts })
  }
  return out
}

/**
 * The pitch by code (#337), when Claude can't write it: the current role, up to two of the strongest confirmed
 * achievements (in the person's own Bridge words when they saved some), and what they want next. It passes the same
 * check as Claude's.
 */
export function templatePitch(ctx: PitchContext & { wants: string }): CheckedPitch {
  const live = ctx.records.filter((r) => r.prov.review === 'confirmed')
  const role = currentRole(live)
  const lines: string[] = []
  if (role?.kind === 'position')
    lines.push(
      // A role with no end date may have ended (#465: laid off, and the date never saved): say it neutrally.
      !role.end?.trim()
        ? `My most recent role is ${role.plainTitle || role.title} at ${role.organization}. [f:${role.id}]`
        : role.end.toLowerCase() === 'present'
          ? `I work as ${article(role.plainTitle || role.title)} at ${role.organization}. [f:${role.id}]`
          : `I worked as ${article(role.plainTitle || role.title)} at ${role.organization}. [f:${role.id}]`
    )
  for (const a of strongest(live, 2)) {
    const mine = live.find((r) => r.kind === 'achievement' && r.bridgeOf === a.id)
    const use = mine?.kind === 'achievement' ? mine : a
    lines.push(`I ${lowerFirst(use.text.replace(/[.;:]+$/, ''))}. [f:${use.id}]`)
  }
  const wants = ctx.wants.replace(/\s+/g, ' ').trim()
  if (wants) lines.push(`Next, I am looking for ${lowerFirst(wants.replace(/[.]+$/, ''))}.`)
  return checkPitch(lines, ctx)
}

const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s)
/** "a" or "an" before a title, by its first letter. */
export const article = (title: string) => `${/^[aeiou]/i.test(title) ? 'an' : 'a'} ${title}`

/**
 * The first problem in the person's edit of their pitch (#337), as draft edits are checked: each sentence that is not
 * in the pitch as built runs the pitch's rules against the whole profile (the person may write a sentence that cites
 * no fact, but not add a figure, a name, a title or total years their facts don't show), and the whole keeps to 120
 * words.
 */
export function checkPitchEdit(edited: string, built: string, ctx: PitchContext): PitchRule | undefined {
  if (wordCount(edited) > PITCH_WORDS) return 'over-limit'
  const have = built.replace(/\s+/g, ' ')
  const sentences = edited
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s && !have.includes(s))
  for (const s of sentences) {
    const r = checkPitch([s], ctx)
    if (r.dropped.length) return r.dropped[0]
  }
  return undefined
}
