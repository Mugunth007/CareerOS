import type { ReqTier } from '../../model/types'

// Every user-facing string the job screen and its fit read show.

export const GROUPS: { tier: Exclude<ReqTier, 'boilerplate'>; heading: string }[] = [
  { tier: 'gate', heading: 'Must have' },
  { tier: 'core', heading: 'Core' },
  { tier: 'listed', heading: 'Also listed' }
]
export const NO_REQUIREMENTS = 'Paste the posting text to get a fit read.'
export const NOTHING_TO_DO = 'Nothing to do'
export const DEFAULT_APPLY = 'Tailor your resume and apply'
export const findReferrer = (company: string) => `Find someone at ${company} who can refer you`
export const answerFirst = (company: string, n: number) =>
  n === 1 ? `Answer a question about a must-have at ${company}` : `Answer ${n} questions about must-haves at ${company}`

// Your words, for a requirement the profile shows only partly or from another field
export const IN_YOUR_WORDS = 'Describe this in your own words'
export const inYourWordsFor = (req: string) => `Describe this in your own words, for: ${req}`

// Must-have questions in the fit read
export { ANSWER_WORDS, CAN_YOU_MEET } from '../messages'
export const answerLabel = (answer: string, req: string) => `${answer}: ${req}`
export const CHANGE_ANSWER = 'Change your answer'
export const changeAnswerLabel = (req: string) => `Change your answer: ${req}`
export const ANSWER_KEPT = 'Your answer is kept for other jobs that ask the same, and never goes on your resume.'

// Your answers (shown in Profile)
export const YOUR_ANSWERS = 'Your answers · deal-breakers'
export const YOUR_ANSWERS_HINT =
  'Checked before any verdict, for every job that asks the same. They never go on your resume.'
export const NOT_ASKED_YET = 'Not answered yet. The first job that asks will ask you.'
export const LOWEST_PAY = 'Lowest pay you’d take'
export const NO_FLOOR = 'Not given yet. Add a figure to what you won’t accept.'
export const floorFrom = (floor: string) => `${floor}, from what you said you won’t accept`
export const yearsCounted = (n: number) => `${n === 1 ? '1 year' : `${n} years`}, counted from the dates of your roles.`
export const NO_DATED_ROLES = 'None of your roles has dates yet, so there is nothing to count.'
export const undatedRoles = (n: number) =>
  `${n === 1 ? '1 role has' : `${n} roles have`} no dates, so ${n === 1 ? 'it isn’t' : 'they aren’t'} counted.`
export const YEARS_BY_CODE =
  'Counted by code, never asked. A shortfall is a gap, never a Skip. Change a role’s dates to change it.'
export const YEARS_LABEL = 'Years of experience'
export const OTHER_MUST_HAVES = 'Other must-haves'
export const LIMITS_FIELD = 'What you won’t accept (pay, location, hours)'
export const LIMITS_FIELD_HINT =
  'Write the lowest pay as a figure, such as $120,000. You don’t need to say why. This is sent to Claude with each fit read.'
export const SAVE = 'Save'
export const CANCEL = 'Cancel'
export const FORGET = 'Forget'
export const forgetLabel = (asked: string) => `Forget your answer: ${asked}`
export const youSaid = (answer: string) => `You said: ${answer}`

// FitPanel
export const HIDE_SUPPORTS = 'Hide what supports this'
export const SHOW_SUPPORTS = 'What supports this'
/** Starts with the words on the button, so a voice user can say what they see (WCAG 2.5.3). */
export const whatSupports = (req: string, open: boolean) => `${open ? HIDE_SUPPORTS : SHOW_SUPPORTS}: ${req}`
export const recordsBehind = (req: string) => `Facts behind ${req}`
export const VERDICT = 'Verdict'
export const claudesRead = (reason: string) => `Claude's read: ${reason}`
export const readOn = (date: string) => `Read on ${date}`
export const READ_AGAIN = 'Read again'
export const PROFILE_CHANGED = 'Your profile has changed since this read.'
export const WORK_ON_THESE = 'Work on these'
export const STANDARD_WORDING = 'Standard wording'

// TargetScreen
export const BACK_TO_JOBS = 'Back to jobs'
export const PASTE_POSTING = 'Paste the posting text'
export const READ_PASTED = 'Read pasted posting'
export const GO_TO_PROFILE = 'Go to your profile'
export const READ_THE_FIT = 'Read the fit'

// Said to screen readers (see ui/Announcer.tsx)
export const FIT_READ_DONE = 'Claude has read the fit. The answer is under the job title.'
export const POSTING_READ_DONE = 'Claude has read the posting.'

// Design 16 (#204): phrases a posting may not need, and years or degrees as gaps (PRD 9.7)
export const MAY_NOT_NEED_TAG = 'May not be needed for the job'
export const ROLE_GAP = 'Usually learned in a role'
