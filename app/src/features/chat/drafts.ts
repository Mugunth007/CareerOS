import { sameCompany, spellingsOf } from '../../domain/contacts'
import { countYears } from '../../domain/dealBreakers'
import { draftFacts, isOfferReply, strongest } from '../../domain/drafts'
import { article } from '../../honesty/pitch'
import { checkLine, checkProse } from '../../honesty/checks'
import {
  DRAFT_LIMITS,
  asksAboutTheirWork,
  asksForConversation,
  asksOnlyForName,
  asksToRefer,
  easyNo,
  hasFiller,
  hasJobLink,
  hasSummary,
  says,
  wordCount
} from '../../honesty/draftRules'
import { lineContext } from '../../honesty/resumeLines'
import type { LineProblem } from '../../honesty/rules'
import { claimsTargetJob, holdsARole, type EditProblem } from '../../honesty/targetClaim'
import type { Contact, Id, MessageKind, Offer, Rec, Target } from '../../model/types'
import {
  ABOUT_THEIR_WORK,
  ACCEPT_NEXT,
  ACCEPT_YES,
  ACCEPTS_AS_IS,
  ASKS_QUESTIONS,
  COUNTER_BRING,
  COUNTER_LEAD,
  COUNTER_OPEN,
  NEEDS_ACCEPT,
  NEEDS_ASK,
  NEEDS_QUESTION,
  OFFER_QUESTIONS,
  QUESTIONS_LEAD,
  SAYS_ASK,
  YOU_SEND_IT,
  offerThanks,
  ASKS_CONVERSATION,
  ASKS_FOR_JOB,
  CONFIRMED_ONLY,
  EDIT_FAILS,
  EDIT_FAILS_OTHER,
  EDIT_HOLDS,
  FILL_FIRST_NAME,
  FILL_JOB_LINK,
  FILL_WANTS,
  FILL_YOUR_NAME,
  FOLLOW_ASK,
  FOLLOW_MORE,
  HAS_FILLER,
  HAS_LINK,
  HI,
  INFO_ASK,
  INFO_NO,
  MORE_THAN_A_NAME,
  NAMES_COMPANY_ROLE,
  NAMES_ROLE_DATE,
  NEEDS_NEW_THING,
  NEEDS_CONVERSATION,
  NEEDS_ROLE_DATE,
  NEEDS_WANTS,
  NO_CLEAR_ASK,
  NO_COMPANY_ROLE,
  NO_FACTS_USED,
  NO_FILLER,
  NO_LINK_YET,
  NO_SUMMARY,
  ONE_ASK,
  ONE_NEW_THING,
  ONLY_A_NAME,
  REFERRAL_ASK,
  REFERRAL_RESUME,
  SAYS_WANTS,
  SEARCH_ASK_FIRM,
  SEARCH_ASK_PERSON,
  SEARCH_OPEN,
  SUMMARY_ROLE,
  movingInto,
  fitLine,
  REFERRAL_NO,
  STILL_KEEN,
  SUMMARY_LEAD,
  THANKS,
  WHO_NO,
  followApplied,
  forwardable,
  infoWhy,
  leftOutDraft,
  referralApplying,
  ruleWords,
  schoolAsk,
  tooManyWords,
  waitsOnYou,
  whoAsk,
  withYears
} from './copy'

// Draft messages (PRD 9.10, docs/specs/chat.md). Every word is a fixed template from copy.ts, filled by code from the
// job, the contact and the records the card names; with chat on, Claude may word the sentences about the person's work
// (#344). A sentence about the person rests on its records and passes the line rules (checkLine) before it can be
// shown; one resting on an unconfirmed fact waits for the person ("Confirm this first"), because a draft leaves the app.

/** A sentence about the person: checked against `facts` (and `extra`, its position) before it is shown. */
export interface FactPart {
  kind: 'fact'
  /** Its facts, sorted and joined: how the person's "Leave it out" names it. */
  key: string
  text: string
  facts: Id[]
  extra: Id[]
  /** Words code adds after the checked text, such as the years it counted from the dates of the roles. */
  after?: string
}
export type Part =
  | { kind: 'text'; text: string }
  /** A blank the person fills in. */
  | { kind: 'fill'; text: string }
  | FactPart
  /** The person's own words, typed on the card. */
  | { kind: 'own'; text: string }
  /**
   * Something only the person can say, asked on the card: the day they applied, one new thing, or a counter's ask
   * (#360).
   */
  | { kind: 'ask'; ask: 'applied' | 'new-thing' | 'counter' }
export type Para = { kind: 'para'; parts: Part[] } | { kind: 'summary'; parts: FactPart[] }

/** What a draft card holds that the draft is built from. */
export interface DraftCard {
  kind: MessageKind
  /** Claude's checked wording of the sentences about the person's work, by key (#344). */
  worded?: Record<string, string>
  targetId: Id
  contactId?: Id
  /** The offer a reply to an offer is about (#360). */
  offerId?: Id
  facts: Id[]
  leftOut: string[]
  edited?: string
  appliedOn?: string
  newThing?: string
}

/** Who a draft is to: a contact the person added, or the contact named on the job by the person on Jobs. */
export interface Recipient {
  name: string
  /** Where they work, for a note about the search (#475): words an edit may use, like the job's. */
  company?: string
}

type FactState = 'ok' | 'confirm' | 'left' | 'failed'

const first = (name: string) => name.trim().split(/\s+/)[0] ?? name
const sentence = (t: string) => `${t.trim().replace(/[.\s]+$/, '')}.`
/** The person's own sentence, ending as they ended it: a question keeps its question mark. */
const ownSentence = (t: string) => (/[.?!]$/.test(t.trim()) ? t.trim() : sentence(t))
/** The person's name for the sign-off, from their person record once they have confirmed it; else a blank. */
function signOff(records: Rec[]): Part[] {
  const p = records.find((r) => r.kind === 'person' && r.prov.review === 'confirmed')
  return [
    { kind: 'text', text: `${THANKS}\n` },
    p?.kind === 'person' ? { kind: 'text', text: first(p.name) } : { kind: 'fill', text: FILL_YOUR_NAME }
  ]
}
const greet = (name?: string): Part[] =>
  name
    ? [{ kind: 'text', text: `${HI}${first(name)},` }]
    : [
        { kind: 'text', text: HI },
        { kind: 'fill', text: FILL_FIRST_NAME },
        { kind: 'text', text: ',' }
      ]
const para = (...parts: Part[]): Para => ({ kind: 'para', parts })
const factOf = (facts: Id[], text: string, extra: Id[] = [], after?: string): FactPart => ({
  kind: 'fact',
  key: [...facts].sort().join('+'),
  text,
  facts,
  extra,
  ...(after ? { after } : {})
})

/** A confirmed skill named in one of the job's core requirements, as a whole word, or none. */
function fitSkill(records: Rec[], t: Target): (Rec & { kind: 'skill' }) | undefined {
  const core = t.requirements.filter((q) => q.tier === 'core').map((q) => q.text.toLowerCase())
  const named = (name: string) => {
    const n = name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return core.some((q) => new RegExp(`(?:^|[^\\p{L}\\p{N}])${n}(?:$|[^\\p{L}\\p{N}])`, 'u').test(q))
  }
  return records.find(
    (r): r is Rec & { kind: 'skill' } => r.kind === 'skill' && r.prov.review === 'confirmed' && named(r.name)
  )
}

/**
 * True when what the person wants shares no word with any title they have held: a move into a new field (#468), so
 * the referral ask says where they are going, not only where they have been.
 */
export function newField(wants: string, records: Rec[]): boolean {
  const words = (s: string) => s.toLowerCase().match(/\p{L}{4,}/gu) ?? []
  const want = new Set(words(wants))
  if (!want.size) return false
  const held = records.flatMap((r) => (r.kind === 'position' && r.prov.review !== 'rejected' ? words(r.title) : []))
  return !held.some((w) => want.has(w))
}

/** A day 'YYYY-MM-DD' in words: "2 November 2026". */
function dayWords(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  const month = new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })
  return `${d} ${month} ${y}`
}

/** The draft's paragraphs, built from the fixed templates, the job, the recipient and the records the card names. */
export function buildDraft(
  card: DraftCard,
  o: {
    /** The job; none for a note about the search (#475), which is about no one job. */
    target?: Target
    to: Recipient | null
    records: Rec[]
    today: Date
    appliedOn?: string
    /**
     * What the person wants next, in their own words: said in a referral ask when it is a new field (#468), and in a
     * note about the search (#475).
     */
    wants?: string
    /** The note about the search is to a search firm or recruiter (#475). */
    searchFirm?: boolean
    /** The offer a reply to an offer is about (#360). */
    offer?: Offer
  }
): Para[] {
  const { records } = o
  const byId = new Map(records.map((r) => [r.id, r]))
  const mine = card.facts.map((id) => byId.get(id)).filter((r): r is Rec => !!r)
  const sign = para(...signOff(records))
  if (card.kind === 'search') {
    // About no one job (#475): what the person is looking for, in their own words, a summary from confirmed facts,
    // and one ask for a conversation.
    const wants = o.wants?.trim().replace(/[.\s]+$/, '')
    const summary: FactPart[] = []
    const role = mine.find((r) => r.kind === 'position')
    if (role?.kind === 'position')
      summary.push(factOf([role.id], `${SUMMARY_ROLE}${article(role.title)} at ${role.organization}`, [], '.'))
    for (const a of mine)
      if (a.kind === 'achievement') summary.push(factOf([a.id], sentence(a.text), a.positionId ? [a.positionId] : []))
    return [
      para(...greet(o.to?.name)),
      para(
        { kind: 'text', text: SEARCH_OPEN },
        wants ? { kind: 'own', text: `${wants}.` } : { kind: 'fill', text: FILL_WANTS }
      ),
      { kind: 'summary', parts: summary },
      para({ kind: 'text', text: o.searchFirm ? SEARCH_ASK_FIRM : SEARCH_ASK_PERSON }),
      para({ kind: 'text', text: REFERRAL_NO }),
      sign
    ]
  }
  if (isOfferReply(card.kind)) return o.offer ? offerReply(card, o.offer, mine, sign) : []
  const t = o.target
  if (!t) return []
  switch (card.kind) {
    case 'who':
      return [
        para(...greet()),
        para({ kind: 'text', text: whoAsk(t.role, t.company) }),
        para({ kind: 'text', text: WHO_NO }),
        sign
      ]
    case 'school':
      // To a school, an alumni group or a career office: no first name to fill in.
      return [
        para({ kind: 'text', text: `${HI.trim()},` }),
        para({ kind: 'text', text: schoolAsk(t.role, t.company) }),
        para({ kind: 'text', text: WHO_NO }),
        sign
      ]
    case 'informational':
      return [
        para(...greet()),
        para({ kind: 'text', text: infoWhy(t.role, t.company) }),
        para({ kind: 'text', text: INFO_ASK }),
        para({ kind: 'text', text: INFO_NO }),
        sign
      ]
    case 'referral': {
      // One voice for the forwarded summary (#446): the person's own, first person, so Claude's worded sentences match.
      const summary: FactPart[] = []
      const role = mine.find((r) => r.kind === 'position')
      if (role?.kind === 'position') {
        const { years, months } = countYears(records, o.today)
        summary.push(
          factOf(
            [role.id],
            `${SUMMARY_ROLE}${article(role.title)} at ${role.organization}`,
            [],
            years > 0 ? withYears(years, months) : '.'
          )
        )
      }
      // Why the person fits (#446): a confirmed skill the job's core requirements name, resting on that skill.
      const skill = fitSkill(records, t)
      if (skill) summary.push(factOf([skill.id], fitLine(skill.name), []))
      for (const a of mine)
        if (a.kind === 'achievement')
          summary.push(factOf([a.id], card.worded?.[a.id] ?? sentence(a.text), a.positionId ? [a.positionId] : []))
      return [
        para(...greet(o.to?.name)),
        para(
          { kind: 'text', text: referralApplying(t.role, t.company) },
          t.url ? { kind: 'text', text: t.url } : { kind: 'fill', text: FILL_JOB_LINK },
          { kind: 'text', text: `. ${REFERRAL_ASK}` }
        ),
        ...(o.wants && newField(o.wants, records) ? [para({ kind: 'own', text: movingInto(o.wants) })] : []),
        { kind: 'summary', parts: summary },
        para({ kind: 'text', text: REFERRAL_RESUME }),
        para({ kind: 'text', text: REFERRAL_NO }),
        sign
      ]
    }
    case 'follow-up': {
      const day = o.appliedOn ?? card.appliedOn
      // A real update since applying, in the person's own words: an achievement is on the resume already (#446).
      const more: Part[] = card.newThing
        ? [
            { kind: 'text', text: FOLLOW_MORE },
            { kind: 'own', text: sentence(card.newThing) }
          ]
        : [{ kind: 'ask', ask: 'new-thing' }]
      return [
        para(...greet(o.to?.name)),
        para(
          { kind: 'text', text: followApplied(t.role, t.company) },
          day ? { kind: 'text', text: dayWords(day) } : { kind: 'ask', ask: 'applied' },
          { kind: 'text', text: STILL_KEEN }
        ),
        para(...more),
        para({ kind: 'text', text: FOLLOW_ASK }),
        sign
      ]
    }
  }
}

/**
 * The questions a reply to an offer asks (#360), chosen by code from what the offer leaves out: always the offer in
 * writing, the start date and the deadline; how the equity vests when a grant has no vesting or cliff; what decides a
 * target bonus when there is one.
 */
export function offerQuestions(offer: Offer): string[] {
  const equity = offer.items.filter((i) => i.kind === 'equity')
  return [
    OFFER_QUESTIONS.writing,
    ...(equity.some((i) => !i.vesting?.trim() || !i.cliff?.trim()) ? [OFFER_QUESTIONS.vesting] : []),
    ...(offer.items.some((i) => i.kind === 'target-bonus') ? [OFFER_QUESTIONS.targetBonus] : []),
    OFFER_QUESTIONS.start,
    OFFER_QUESTIONS.deadline
  ]
}

/** A reply to an offer (#360), from fixed words, the offer's company and role, and the person's own ask. */
function offerReply(card: DraftCard, offer: Offer, mine: Rec[], sign: Para): Para[] {
  const hello = para(...greet())
  const thanks = offerThanks(offer.role, offer.company)
  switch (card.kind) {
    case 'accept':
      return [
        hello,
        para({ kind: 'text', text: `${thanks}${ACCEPT_YES}` }),
        para({ kind: 'text', text: ACCEPT_NEXT }),
        sign
      ]
    case 'questions':
      return [
        hello,
        para({ kind: 'text', text: `${thanks}${QUESTIONS_LEAD}` }),
        para({
          kind: 'text',
          text: offerQuestions(offer)
            .map((q) => `- ${q}`)
            .join('\n')
        }),
        sign
      ]
    default: {
      // One ask, in the person's own words, and a reason from one confirmed fact, which waits on the person if it isn't.
      const why = mine.find((r) => r.kind === 'achievement')
      return [
        hello,
        para({ kind: 'text', text: `${thanks}${COUNTER_LEAD}` }),
        para(card.newThing ? { kind: 'own', text: ownSentence(card.newThing) } : { kind: 'ask', ask: 'counter' }),
        ...(why?.kind === 'achievement'
          ? [
              para(
                { kind: 'text', text: COUNTER_BRING },
                factOf([why.id], sentence(why.text), why.positionId ? [why.positionId] : [])
              )
            ]
          : []),
        para({ kind: 'text', text: COUNTER_OPEN }),
        sign
      ]
    }
  }
}

/** A draft as it stands now: each fact sentence's state, what still waits on the person, and the text to copy. */
export interface Resolved {
  paras: Para[]
  state: Map<string, FactState>
  /** Fact sentences that wait to be confirmed or left out, and questions on the card not answered yet. */
  pending: number
  confirming: number
  /** The rule each sentence the check left out failed (never the sentence). */
  failed: LineProblem[]
  /** The facts the sentences shown rest on. */
  facts: Id[]
  /** The text as it would be copied: shown sentences, fixed words, and blanks as "[first name]". */
  text: string
}

/**
 * Settles each fact sentence against the records as they are now: left out by the person, failed the line rules
 * (dropped, and its rule kept), waiting on an unconfirmed fact, or ok. Only ok sentences are in the text.
 */
export function resolveDraft(paras: Para[], card: DraftCard, records: Rec[]): Resolved {
  const byId = new Map(records.map((r) => [r.id, r]))
  const state = new Map<string, FactState>()
  const failed: LineProblem[] = []
  let confirming = 0
  let asks = 0
  const facts: Id[] = []
  const settle = (p: FactPart): FactState => {
    if (card.leftOut.includes(p.key)) return 'left'
    const r = checkLine({ text: p.text, restsOn: p.facts }, byId, lineContext(byId, p.extra))
    if (!r.ok) {
      failed.push(r.problem)
      return 'failed'
    }
    // A draft leaves the app, so it rests only on confirmed facts.
    if (p.facts.some((id) => byId.get(id)?.prov.review !== 'confirmed')) {
      confirming++
      return 'confirm'
    }
    facts.push(...p.facts)
    return 'ok'
  }
  for (const para of paras)
    for (const p of para.parts) {
      if (p.kind === 'fact') state.set(p.key, settle(p))
      if (p.kind === 'ask') asks++
    }
  const show = (p: Part): string => {
    switch (p.kind) {
      case 'text':
      case 'own':
        return p.text
      case 'fill':
        return `[${p.text}]`
      case 'fact':
        return state.get(p.key) === 'ok' ? `${p.text}${p.after ?? ''}` : ''
      case 'ask':
        return ''
    }
  }
  const text = paras
    .map((para) => {
      if (para.kind === 'para') return para.parts.map(show).join('').replace(/ {2,}/g, ' ').trim()
      const ok = para.parts.map(show).filter(Boolean)
      return ok.length ? `${SUMMARY_LEAD}“${ok.join(' ')}”` : ''
    })
    .filter(Boolean)
    .join('\n\n')
  return { paras, state, pending: confirming + asks, confirming, failed, facts: [...new Set(facts)], text }
}

/** One rule on the card: whether it holds, in words. */
export interface DraftRule {
  state: 'ok' | 'waiting'
  text: string
}

/**
 * The first problem in the person's edit, against the facts the draft rests on, the job's words and the draft as code
 * built it: each sentence that is not in the built draft runs every line rule but the basis rule (the person may write
 * a sentence that rests on no fact, but not add a figure, a name or a title the facts don't show). The job's words are
 * evidence only for the job: a sentence that gives the person the job's title at its company fails first
 * (`claimsTargetJob`, #222).
 */
export function checkEdit(
  edited: string,
  built: string,
  rests: Rec[],
  o: { target?: Target; to: Recipient | null; records: Rec[] }
): EditProblem | undefined {
  const { target, records } = o
  const byId = new Map(records.map((r) => [r.id, r]))
  const words = (id: string, text: string): Rec => ({
    kind: 'achievement',
    id,
    text,
    numbers: [],
    prov: { sourceId: '', quote: '', review: 'confirmed' },
    updatedAt: ''
  })
  // The job's link and place are not the person's figures, so no digit in them counts as evidence (#425).
  const noUrl = (t: string) => t.replace(URL_IN_TEXT, ' ')
  const place = (target?.location ?? '').replace(/\d/g, ' ')
  const theirs = [o.to?.name ?? '', o.to?.company ?? '']
  const confirmed = rests.filter((r) => r.prov.review === 'confirmed')
  const evidence = [
    ...confirmed,
    words('draft:built', noUrl(built)),
    words('draft:job', [target?.company ?? '', target?.role ?? '', place, ...theirs].join('\n'))
  ]
  // A sentence that says the person holds a role may take role words only from their facts, never from the job's
  // title, whichever employer it names (#425): the job's title is left out of the job's words and the built draft.
  const role = target?.role ?? ''
  const titles = [role, role.split(/\s*(?:[,(]|\s[-–—|·]\s)/)[0]].filter((t) => t.trim())
  const noTitle = (t: string) => titles.reduce((acc, ti) => acc.split(ti).join(' '), t)
  const asHolder = [
    ...confirmed,
    words('draft:built', noTitle(noUrl(built))),
    words('draft:job', [target?.company ?? '', place, ...theirs].join('\n'))
  ]
  const lines = edited
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
  // The greeting names whoever the person sends it to, and the last short line signs it: neither is about the person.
  const sentences = lines
    .filter((l, i) => !GREETING.test(l) && !(i === lines.length - 1 && wordCount(l) <= 3 && !/\d/.test(l)))
    .flatMap((l) => l.split(/(?<=[.!?])\s+/))
    .map((s) => s.trim())
    .filter((s) => s && !says(built, s))
  for (const s of sentences) {
    if (target && claimsTargetJob(s, target, records)) return 'claims-target-job'
    const problem = checkProse(noUrl(s), holdsARole(s) ? asHolder : evidence, lineContext(byId))
    if (problem) return problem.problem
  }
  return undefined
}

const GREETING = /^(?:hi|hello|hey|dear)\b[^.!?]{0,60}$/i
const URL_IN_TEXT = /\bhttps?:\/\/\S+/gi

const ok = (holds: boolean, yes: string, no: string): DraftRule => ({
  state: holds ? 'ok' : 'waiting',
  text: holds ? yes : no
})

/**
 * The rules a draft is held to (PRD 9.10), run on its text as it is: the text code built, or the person's edit. Each
 * says in words whether it holds; none is hidden. `r` is the built draft as it stands.
 */
export function draftRules(
  card: DraftCard,
  text: string,
  r: Resolved,
  o: { target?: Target; to: Recipient | null; editProblem?: EditProblem | 'none' }
): DraftRule[] {
  const t = o.target
  const out: DraftRule[] = []
  if (isOfferReply(card.kind)) {
    const asked = r.paras.flatMap((p) => p.parts).some((p) => p.kind === 'ask')
    if (card.kind === 'counter')
      out.push(
        ok(!asked, SAYS_ASK, NEEDS_ASK),
        r.confirming ? { state: 'waiting', text: waitsOnYou(r.confirming) } : { state: 'ok', text: CONFIRMED_ONLY }
      )
    if (card.kind === 'questions') out.push(ok(/\?/.test(text), ASKS_QUESTIONS, NEEDS_QUESTION))
    if (card.kind === 'accept') out.push(ok(says(text, ACCEPT_YES), ACCEPTS_AS_IS, NEEDS_ACCEPT))
    if (card.kind !== 'counter' && !card.edited) out.push({ state: 'ok', text: NO_FACTS_USED })
    out.push(ok(!hasFiller(text), NO_FILLER, HAS_FILLER), { state: 'ok', text: YOU_SEND_IT })
    if (r.failed.length) out.push({ state: 'waiting', text: leftOutDraft(r.failed.length) })
    if (card.edited && o.editProblem)
      out.push(
        o.editProblem === 'none'
          ? { state: 'ok', text: EDIT_HOLDS }
          : { state: 'waiting', text: EDIT_FAILS[o.editProblem] ?? EDIT_FAILS_OTHER }
      )
    return out
  }
  if (card.kind === 'search')
    out.push(
      ok(!says(text, `[${FILL_WANTS}]`), SAYS_WANTS, NEEDS_WANTS),
      ok(asksForConversation(text) && easyNo(text), ASKS_CONVERSATION, NEEDS_CONVERSATION)
    )
  const limit = card.kind === 'referral' || card.kind === 'follow-up' ? DRAFT_LIMITS[card.kind] : undefined
  if (limit) {
    const n = wordCount(text)
    out.push({ state: n <= limit ? 'ok' : 'waiting', text: n <= limit ? ruleWords(n, limit) : tooManyWords(n, limit) })
  }
  if (t)
    switch (card.kind) {
      case 'who':
      case 'school':
        out.push(
          ok(says(text, t.company) && says(text, t.role), NAMES_COMPANY_ROLE, NO_COMPANY_ROLE),
          ok(asksOnlyForName(text, t.role), ONLY_A_NAME, MORE_THAN_A_NAME)
        )
        if (!card.edited) out.push({ state: 'ok', text: NO_FACTS_USED })
        break
      case 'informational':
        out.push(ok(asksAboutTheirWork(text, t.role), ABOUT_THEIR_WORK, ASKS_FOR_JOB))
        if (!card.edited) out.push({ state: 'ok', text: NO_FACTS_USED })
        break
      case 'referral':
        out.push(
          ok(hasJobLink(text, t.url), HAS_LINK, NO_LINK_YET),
          ok(hasSummary(text), forwardable(o.to ? first(o.to.name) : 'they'), NO_SUMMARY),
          ok(asksToRefer(text) && easyNo(text), ONE_ASK, NO_CLEAR_ASK)
        )
        break
      case 'follow-up': {
        const asked = r.paras.flatMap((p) => p.parts).filter((p) => p.kind === 'ask')
        out.push(
          ok(
            says(text, t.role) && !asked.some((p) => p.kind === 'ask' && p.ask === 'applied'),
            NAMES_ROLE_DATE,
            NEEDS_ROLE_DATE
          ),
          ok(!asked.some((p) => p.kind === 'ask' && p.ask === 'new-thing'), ONE_NEW_THING, NEEDS_NEW_THING)
        )
        break
      }
    }
  if (card.kind === 'referral' || card.kind === 'follow-up' || card.kind === 'search')
    out.push(
      r.confirming ? { state: 'waiting', text: waitsOnYou(r.confirming) } : { state: 'ok', text: CONFIRMED_ONLY }
    )
  out.push(ok(!hasFiller(text), NO_FILLER, HAS_FILLER))
  if (r.failed.length) out.push({ state: 'waiting', text: leftOutDraft(r.failed.length) })
  if (card.edited && o.editProblem)
    out.push(
      o.editProblem === 'none'
        ? { state: 'ok', text: EDIT_HOLDS }
        : { state: 'waiting', text: EDIT_FAILS[o.editProblem] ?? EDIT_FAILS_OTHER }
    )
  return out
}

/**
 * The contact at this job's company, if the person added one: their saved contacts first, then the name on the job.
 * `spellings` are the names the person saved for one organisation (spellingsOf).
 */
export function contactAt(
  target: Target,
  contacts: Contact[],
  spellings: string[][]
): { contact?: Contact; to: Recipient } | null {
  const c = contacts.find((x) => sameCompany(x.company, target.company, spellings))
  if (c) return { contact: c, to: { name: c.name } }
  const named = target.contact?.trim()
  return named ? { to: { name: named } } : null
}

export { sameCompany, spellingsOf }
export { draftFacts, isOfferReply, strongest }
export { first as firstName }
