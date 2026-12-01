import { hasBannedWord } from './resumeLines'
import { plain } from './text'

// How a draft message must read (PRD 9.2 and 9.10), checked by code on the text as it is: the text code built, or the
// person's own edit of it. These say nothing about facts; the line rules (checks.ts) do that. None of this calls Claude.

/** The most words a referral ask and a follow-up may have. */
export const DRAFT_LIMITS = { referral: 100, 'follow-up': 80 } as const

/** Words as a reader counts them: each run of non-space characters with a letter or digit in it. A link is one word. */
export function wordCount(text: string): number {
  return plain(text)
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length
}

// Phrases that read as written by AI to a recruiter or hiring manager (PRD 9.2, point 9), on top of the resume list.
const FILLER = [
  /\bpassionate\b/i,
  /\bspearhead(?:ed|ing|s)?\b/i,
  /\bleverag(?:e|ed|es|ing)\b/i,
  /\bexcited to\b/i,
  /\bhope this (?:message |note |email )?finds you well\b/i,
  /\bthrilled\b/i,
  /\bdelve\b/i
]

/** True when the text has a filler phrase: one from the resume list, or one of PRD 9.2's for drafts. */
export function hasFiller(text: string): boolean {
  const t = plain(text)
  return hasBannedWord(t) || FILLER.some((re) => re.test(t))
}

const QUESTION = /\?/
// Asking for more than a name: a referral, an introduction, a job, an interview or a word put in.
const BEYOND_A_NAME =
  /\b(?:refer|referral|referrals|recommend|introduce|introduction|intro|put in a (?:good )?word|hire|hiring|interview|job|jobs|opening|openings|vacancy|vacancies)\b/i
// Asking a stranger for a job or a referral.
const JOB_ASK =
  /\b(?:refer|referral|referrals|recommend me|hire|hiring|job|jobs|opening|openings|vacancy|vacancies|position|positions|apply|application|resume|cv)\b/i
// A question about the stranger's own work or team.
const ABOUT_THEIR_WORK = /\b(?:your|you)\b[^.?!]*\b(?:work|team|role|day|job)\b|\b(?:work|team)\b[^.?!]*\byou/i
const REFER_ASK = /\b(?:refer|referral|recommend|put in a (?:good )?word|pass (?:my|this) (?:name|resume|cv) on)\b/i
const EASY_NO =
  /\b(?:no worries|(?:completely |totally |perfectly )?fine|no problem|no pressure|feel free to say no|if (?:now|it) (?:isn't|is not|doesn't|does not)|i understand if)\b/i
// A requisition ID: "Req 4821", "requisition ID R-12345", "Job ID: 4012", "#4821".
const REQ_ID =
  /\b(?:req(?:uisition)?|job)\.?\s*(?:id|no\.?|number)?\s*(?:is\s+)?[:#]?\s*[a-z]{0,3}-?\d{3,}\b|#\d{3,}\b/i
const SUMMARY = /\bsummary you can forward\b/i

const fold = (s: string) => plain(s).toLowerCase().replace(/\s+/g, ' ')
/** True when `part` stands in `text`, ignoring case and spacing. */
export const says = (text: string, part: string) => part.trim() !== '' && fold(text).includes(fold(part.trim()))

/** Says what the person's network is asked: only for a name (a question, and nothing about a referral or a job). */
export const asksOnlyForName = (text: string, role?: string) =>
  QUESTION.test(text) && !BEYOND_A_NAME.test(stripRole(text, role))
/** Asks a stranger a question about their work or team, never for a job or a referral. */
export const asksAboutTheirWork = (text: string, role?: string) =>
  QUESTION.test(text) && ABOUT_THEIR_WORK.test(text) && !JOB_ASK.test(stripRole(text, role))
/** One clear ask (to refer the person) that is a question. */
export const asksToRefer = (text: string) => QUESTION.test(text) && REFER_ASK.test(text)
/** Asks for a conversation, as a question (a note about the search, #475). */
export const asksForConversation = (text: string) => QUESTION.test(text) && /\bconversation\b/i.test(text)
/** An easy way to say no. */
export const easyNo = (text: string) => EASY_NO.test(text)
/** The job's link, or a requisition ID. */
export const hasJobLink = (text: string, url?: string) => (!!url && says(text, bare(url))) || REQ_ID.test(text)
/** The two-line summary the referrer can forward, under its fixed lead. */
export const hasSummary = (text: string) => SUMMARY.test(text)

/** A link without its scheme and "www.", so "acme.example/jobs/1" in a note matches "https://www.acme.example/jobs/1". */
const bare = (url: string) =>
  url
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '')

/** The text without the job's own title, which may hold a word such as "Recruiting" or "Hiring": it names the role. */
function stripRole(text: string, role = ''): string {
  const words = plain(role).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return text
  const re = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'), 'gi')
  return plain(text).replace(re, ' ')
}
