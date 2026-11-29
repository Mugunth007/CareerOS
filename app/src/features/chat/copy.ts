import type { ReplyId } from '../../model/types'
import type { LineProblem } from '../../honesty/claims'

// Every word the conversation screen shows. The coaches' words are fixed here too: until the coach runtime lands,
// code builds every coach message from these templates and the person's records (docs/specs/chat.md).

// ───────── coaches
export const CAREER = 'Career coach'
export const SKILL = 'Skill coach'
export const INTERVIEW = 'Interview coach'
export const CAREER_SCOPE = 'Jobs, networking, resume, the first week'
export const SKILL_SCOPE = 'Skills, gaps across jobs, learning plans'
export const INTERVIEW_NOTE = 'Coming in 2.1'
export const aboutCoach = (name: string) => `About the ${name}`
/** The info panel: a coach is Claude following CareerOS's instructions, never a person. */
export const notAPerson = (name: string) =>
  `This is Claude, following CareerOS's instructions in the role of a ${name.toLowerCase()}. It isn't a person.`
export const CAREER_LEADS = [
  'Leads: the first week, jobs and fit, networking, follow-ups, resume and LinkedIn, screen prep and stories.',
  'Hands over: skills and learning plans, to the Skill coach.'
]
export const SKILL_LEADS = [
  'Leads: skills, gaps across jobs and learning plans.',
  'Never recommends a course or link it has no source for, and keeps a search step in every week.'
]
export const CHECKED_FIRST = 'Everything it says about you is checked against your facts first.'
export const joined = (name: string) => `${name} joined. It sees this conversation.`

// ───────── what the coaches say (general sentences cite no facts; the one that does is filled from a record)
export const CAREER_HELLO =
  "I'm the Career coach. I help with jobs, networking, your resume and the first weeks of a search."
export const SKILL_HELLO = "I'm the Skill coach. I help with your skills, the gaps across your jobs and learning plans."
export const yourRole = (title: string, organization: string) =>
  `Your facts include your role as ${title} at ${organization}.`
export const FOR_NOW = 'For now I can read your resume or a job you paste here, and tell you what the coaches will do.'
export const NOT_YET = "I can't answer open questions yet. That arrives in a later update of CareerOS."
export const ADD_RESUME_HOW =
  "Attach your resume with the paperclip below, or paste its text here. I'll add what I find to your profile, and you confirm each fact yourself."
export const PASTE_A_JOB = "Paste the job's link or the posting text here. Nothing is read until you choose."
export const OPEN_LATER = 'Open questions and advice from the coaches arrive in a later update.'
export const SAW_LINK = "That's a link. I won't open it until you say what it is."
export const SAW_POSTING = 'That looks like a job posting. I read it only if you ask.'
export const SAW_RESUME = 'That looks like a resume. I add it to your profile only if you ask.'
export const SAW_TEXT = "I've kept that as material to look at, not as your own words."
export const JOBS_LATER =
  'Reading a job here arrives in the next update. For now, add it on the Jobs screen, where it gets a fit read.'
export const TALK_LATER = "I can't talk it through freely yet: open conversation arrives in a later update."
export const KEPT_AS_MATERIAL = 'It stays here as material, and nothing in it counts as a fact about you.'
export const READ_STOPPED = 'Stopped. Nothing more was read.'
export const NO_LINK = "I couldn't find a link in that message to read."

/** The words on each quick reply and suggestion. */
export const REPLY_WORDS: Record<ReplyId, string> = {
  'add-resume': 'Add my resume',
  'look-at-job': 'Look at a job',
  'what-can-you-do': 'What can you do?',
  'read-job': 'Read this job',
  'read-page': 'Read this page about me',
  'read-as-job': 'Read this as a job',
  'add-to-profile': 'Add this to my profile',
  'just-talk': 'Just talk about it',
  'open-profile': 'Open Profile',
  'open-jobs': 'Open Jobs'
}

// ───────── the screen
export const NEW_CONVERSATION = 'New conversation'
export const CONVERSATION = 'Conversation'
export const MESSAGE = 'Message'
export const PLACEHOLDER = 'Ask about a job, a skill or your next step'
export const HINT = 'Enter to send · Shift+Enter for a new line · @ for a coach'
export const SEND = 'Send'
export const STOP = 'Stop'
export const ATTACH = 'Attach a file'
export const FILE_INPUT = 'Resume file'
export const SEND_TO = 'Send to'
export const REPLIES = 'Replies'
export const SUGGESTIONS = 'Suggestions'
export const SHOW_CHECKS = 'Show checks'
export const PASTED_LINK = 'Pasted link · read only if you choose'
export const PASTED_TEXT = 'Pasted text · material, not your own words'
export const GONE = "This conversation isn't here any more."
export const START_ONE = 'Start a new conversation'
export const reading = (name: string) => `Reading ${name}…`
export const READING_PASTE = 'Reading the pasted text…'
export const READING_LINK = 'Reading the page…'
export const RENAME = 'Rename'
export const RENAME_LABEL = 'Conversation name'
export const SAVE = 'Save'
export const CANCEL = 'Cancel'

// ───────── titles made by code
export const PASTED_LINK_TITLE = 'A pasted link'
export const PASTED_TEXT_TITLE = 'Pasted text'

// ───────── limits
export const TOO_MANY_CONVERSATIONS =
  "You have 200 conversations, the most CareerOS keeps. Delete one you're done with to start another."
export const TOO_MANY_MESSAGES =
  'This conversation has 500 messages, the most one can hold. Start a new conversation to carry on.'
export const PASTE_TOO_LONG =
  "That's too long to keep in a conversation. Paste a shorter part, or add it on Profile or Jobs."

// ───────── checks
export const checkedAgainst = (n: number) => `Checked against ${n} of your facts`
export const CHECKED_TITLE = 'How this was checked'
export const CHECKS_EXPLAINED =
  'Every sentence about you is checked against your facts before it shows. A sentence that fails is left out, and you see that it was.'
export const UNCONFIRMED_NOTE =
  'Unconfirmed facts can back what a coach says here, marked as unconfirmed. Confirm them on Profile or from a chip.'
export const leftOut = (n: number) =>
  n === 1
    ? "I left out a sentence that wasn't backed by your facts"
    : `I left out ${n} sentences that weren't backed by your facts`
/** Why a sentence was left out: the rule it failed, never the sentence. */
export const RULE_WORDS: Record<LineProblem, string> = {
  'no-basis': "It didn't rest on any of your facts.",
  'unknown-record': "It cited a fact that isn't in your profile.",
  'rejected-record': 'It cited a fact you rejected.',
  'number-not-in-records': "A figure in it isn't in the facts it cited.",
  'term-not-in-records': "A name or word in it isn't in the facts it cited."
}
export const RULE_UNKNOWN = "It didn't pass the check against your facts."
export const GENERAL = 'general'
export const UNCONFIRMED = 'unconfirmed'
export const REJECTED = 'rejected'
export const REMOVED = 'removed'
export const factName = (label: string, state: string) => `Fact: ${label}. ${state}. Open it in the side panel.`
export const STATE_WORDS = {
  confirmed: 'Confirmed',
  unconfirmed: 'Unconfirmed',
  rejected: 'Rejected',
  removed: 'Removed'
}

// ───────── cards
export const ADDED_KIND = 'Added to your profile'
export const factsRead = (n: number) =>
  n === 1
    ? '1 fact is from this. Nothing is confirmed until you confirm it.'
    : `${n} facts are from this. Nothing is confirmed until you confirm it.`
export const SOURCE_GONE = 'This is no longer in your profile.'
export const REVIEW_IN_PROFILE = 'Review in Profile'
