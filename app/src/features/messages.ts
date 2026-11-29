import { MIN_CHARS } from '../ingest/pageText'
import type { DealBreaker } from '../domain/dealBreakers'
import type { FitResult, Verdict } from '../model/types'

// Copy that more than one feature shows. Copy used by one feature is in that feature's copy.ts.
// Layers below features/ cannot import from here, so they keep their own words:
//   ai/errors.ts            what each Claude error code means for the person
//   ingest/pageText.ts      page text too short or too long
//   domain/profile.ts       no profile yet, job not found
//   domain/eligibility.ts   the notes on a must-have the person answered or still has to
//   domain/labels.ts        the name of each kind of record
//   export/resumeModel.ts   resume section titles, and why a line can't be sent
//   ui/                     a few defaults in generic components (Untitled, Not set)
// The app frame (nav.ts, Shell.tsx, App.tsx) has its own few words too, and the words in
// scripts/build-artifact.mjs are shown only if app.js never runs.
export const SAVE_FAILED = "That didn't save. Check your connection and try again."
export const LINK_FAILED = "We couldn't read that page. Check the link and try again, or paste the page text here."
export const LOAD_FAILED = "CareerOS couldn't load your saved data. Check your connection."
export const TOO_MANY_ITEMS = 'CareerOS has more saved items than it can show at once. Export a backup and tell us.'
/** Wherever the Claude app's browser cannot be used: under link fields, after a read that could not open, and in Settings. */
export const BROWSER_UNAVAILABLE =
  'Reading links works when CareerOS is open in a chat in the Claude desktop app, not in its own installed window. You can paste the page text instead.'
export const POSTING_TOO_SHORT = `We couldn't read a posting from that. Paste the whole job posting: it needs at least ${MIN_CHARS} characters.`
/** While Claude reads a resume, a link or a posting. */
export const READING = 'Claude is reading. This can take a minute.'
/** While Claude writes resume lines or LinkedIn wording. */
export const WRITING = 'Claude is writing. This can take a minute.'
/** The buttons on LoadFailed and SaveError. */
export const TRY_AGAIN = 'Try again'
export const DISMISS = 'Dismiss'
/** A line or record in the person's own words for a fact ("your words", see honesty/bridge.ts). */
export const YOUR_WORDS = 'Your words'
/** How a record's review state reads, wherever a line or an edit lists what it rests on. */
export const REVIEW_WORDS = { confirmed: 'Confirmed', unreviewed: 'Not confirmed yet', rejected: 'Rejected' } as const
/** The tag tone for each review state: marker only for not confirmed yet. */
export const REVIEW_TONE = { confirmed: 'new', unreviewed: 'marker', rejected: 'del' } as const
/** In a list of what a line or an edit rests on, for a record that has since been deleted. */
export const RECORD_GONE = 'A record that is no longer in your profile'
/** Progress while a LinkedIn profile is read, from the profile screen and the LinkedIn reader. */
export const READING_LINKEDIN = 'Reading your LinkedIn profile…'
/** Said to screen readers when a step with Claude, a restore or a delete ends without finishing. The banner on screen says why. */
export const STEP_FAILED = "That didn't finish. The message on the screen says why."

/** A fit read's verdict and each requirement's result, on a job and in the sample. */
export const VERDICT_WORDS: Record<Verdict, string> = {
  apply: 'Apply',
  'apply-with-referral': 'Apply, with a referral',
  skip: 'Skip this one'
}
export const RESULT_LABELS: Record<FitResult, string> = {
  met: 'You have this',
  partly: 'Partly',
  transferable: 'Transferable',
  new: 'New to you'
}
/** Why the resume check left a line out, on a job's resume and in the sample. */
export const LEFT_REASONS = {
  term: (t?: string) =>
    t ? `"${t}" isn't in the facts this line rests on.` : "A name in it isn't in the facts this line rests on.",
  number: (t?: string) =>
    t ? `"${t}" isn't in the facts this line rests on.` : "A figure in it isn't in the facts this line rests on.",
  'posting-word': (t?: string) =>
    t
      ? `"${t}" is the job's word, and none of the facts this line rests on uses it.`
      : "It uses the job's wording, and none of the facts it rests on does.",
  basis: () => "It doesn't rest on facts that belong in this part of the resume.",
  banned: () => 'It uses a word that says nothing your facts show.',
  'too-long': () => 'It was too long for one line.',
  'over-limit': () => 'There were already enough lines in this part.',
  repeat: () => 'It repeated another line.'
} as const

// ───────── deal-breakers (PRD 9.9): the same words in the conversation's Fit read card and on the job screen
export const DEAL_BREAKERS = 'Deal-breakers, checked first'
export const CHECK_NAMES = {
  work: 'Work authorisation',
  place: 'Location and office days',
  years: 'Years of experience',
  pay: 'Pay'
} as const
export const MET = 'Met'
export const NOT_MET = 'Not met'
export const NOT_ANSWERED = 'Not answered yet'
const ANSWER_NOTES = {
  yes: 'you said yes',
  no: 'you said no',
  'with-sponsorship': 'you said with sponsorship'
} as const
const SPONSOR_RULED_OUT = 'the posting rules out sponsorship'
const countedYears = (n: number) => `${n === 1 ? '1 year' : `${n} years`}, counted from the dates of your roles`
const aboveFloor = (floor: string) => `at or above your lowest figure of ${floor}`
const belowFloor = (floor: string) => `below your lowest figure of ${floor}`
/** Under every Skip, wherever it is shown (PRD principle 5). */
export const SKIP_LINE =
  "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you."
export const CAN_YOU_MEET = 'Can you meet this?'
export const ANSWER_WORDS = { yes: 'Yes', no: 'No', 'with-sponsorship': 'With sponsorship' } as const
export const DEAL_BREAKER_KEPT =
  'Your answer carries over to other jobs that ask the same, and never goes on your resume.'

/** What a deal-breaker row says beside its name: the job's words and how code settled it. */
export function dealBreakerNote(d: DealBreaker): string {
  const how =
    d.check === 'years' && d.counted && !d.answer
      ? countedYears(d.counted.years)
      : d.check === 'pay' && d.floor
        ? d.state === 'met'
          ? aboveFloor(d.floor)
          : belowFloor(d.floor)
        : d.answer
          ? d.answer === 'with-sponsorship' && d.state === 'not-met'
            ? `${ANSWER_NOTES[d.answer]}, and ${SPONSOR_RULED_OUT}`
            : ANSWER_NOTES[d.answer]
          : null
  return how ? `${d.asked} · ${how}` : d.asked
}

/** The words a failed deal-breaker is named by. */
export const failedWhat = (d: DealBreaker) => (d.check === 'pay' ? `${CHECK_NAMES.pay}, ${d.asked}` : d.asked)
/** The reason under a Skip from a failed deal-breaker. */
export const dealBreakerReason = (d: DealBreaker) => `A deal-breaker isn’t met: ${failedWhat(d)}.`

/** The question an unknown deal-breaker asks, and whether "With sponsorship" is a fair answer. */
export function dealBreakerQuestion(
  d: DealBreaker,
  company: string
): { title: string; sub?: string; ask: string; sponsor: boolean } {
  switch (d.check) {
    case 'work':
      return { title: d.asked, ask: CAN_YOU_MEET, sponsor: true }
    case 'place':
      return { title: `${company} lists this: ${d.asked}`, ask: 'Can you work there, on those terms?', sponsor: false }
    case 'years':
      return {
        title: d.asked,
        sub: 'Some of your roles have no dates, so your years can’t be counted from them.',
        ask: 'Do you have this much experience?',
        sponsor: false
      }
    case 'pay':
      return {
        title: `${company} pays ${d.asked}`,
        ask: 'Is that at or above the lowest pay you’d take?',
        sponsor: false
      }
  }
}
/** The support lines (PRD 9.6): fixed words, never Claude's. On the wellbeing card in a conversation and in Settings. */
export const SUPPORT_TITLE = 'You can talk to someone now'
export const SUPPORT_LINES = [
  'In the US, call or text 988, the Suicide & Crisis Lifeline, at any hour.',
  'Elsewhere, findahelpline.com lists free, confidential lines by country.',
  'If you are in danger right now, call your local emergency number.'
]
/** What "Show checks" is called, in a conversation's header and in Settings. */
export const SHOW_CHECKS = 'Show checks'
