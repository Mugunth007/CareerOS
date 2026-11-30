import type { ReqTier, Status, Target } from '../../model/types'

// Every user-facing string the jobs screen shows. The status names are in targetLogic.ts: they are stored values too.

export const DUPLICATE = 'You already have this job'
export const TIER_HEADINGS: Record<Target['tier'], string> = {
  1: '1 · Apply this week',
  2: '2 · Next 2 weeks',
  3: '3 · Opportunistic',
  4: '4 · Deprioritize'
}
export const PASTED_POSTING = 'Pasted posting'
/** The next step a new job starts with. */
export const FIRST_STEP = 'Read the fit'
/** The next step a job starts with when its status changes to one past "To apply". The person can change it. */
export const STATUS_STEP: Partial<Record<Status, string>> = {
  Applied: 'Follow up a week after you apply',
  'Recruiter screen': 'Prepare for the recruiter screen',
  Interviewing: 'Prepare for the interview',
  Offer: 'Decide on the offer',
  Accepted: 'Let the other companies know',
  Declined: 'Nothing more to do',
  Rejected: 'Ask for feedback if you would like',
  Withdrawn: 'Nothing more to do',
  Skipped: 'Nothing more to do'
}
/** What the job's one date means in each status that has one. A status not listed has no date. */
export const DUE_LABEL: Partial<Record<Status, string>> = {
  Applied: 'Follow up on',
  'Recruiter screen': 'Screen on',
  Interviewing: 'Interview on',
  Offer: 'Decide by'
}
export const DUE_HINT: Partial<Record<Status, string>> = {
  Applied: 'Leave it empty and Today reminds you a week after you applied. After you follow up, pick the next date.',
  'Recruiter screen': 'Today helps you prepare before it, and reminds you to follow up after it.',
  Interviewing: 'Today helps you prepare before it, and reminds you to follow up after it.',
  Offer: 'The date they need your answer by. Today counts down to it.'
}

// TargetsScreen
export const JOBS = 'Jobs'
export const ADD_JOB = 'Add job'
export const INTRO =
  'Add the jobs you are aiming for, by link or by pasting the posting. Claude reads what each posting asks for. You decide how much time each job gets, and what to do next.'
export const ADD_A_JOB = 'Add a job'
export const CLOSE = 'Close'
export const NO_JOBS = 'No jobs yet'
/** The page's lede once there are jobs. "To apply" and "to skip" count only jobs still to apply for. */
export const jobsSummary = (n: number, apply: number, skip: number) =>
  `${n === 1 ? '1 job' : `${n} jobs`} · ${apply} to apply · ${skip} to skip`
export const ALSO_IN_CHAT = 'You can also paste a link or a posting into a conversation, and the coach reads it there.'
// The filter by verdict, for this visit only.
export const FILTER = 'Show jobs'
export const FILTER_ALL = 'All'
export const FILTER_LABELS = {
  apply: 'Apply',
  'apply-with-referral': 'Apply with a referral',
  skip: 'Skip',
  none: 'No verdict yet'
} as const
export const filterCount = (label: string, n: number) => `${label} (${n})`
export const NONE_HERE = 'No jobs here'
export const NONE_HERE_HINT = 'Pick All to see every job.'
export const NO_JOBS_HINT =
  'Add a link or paste a posting above. Each job gets a tier, a reason, one next step and a status.'

// The Jobs table (PRD 6.8, #209)
export const JOBS_TABLE = 'Your jobs at a glance'
export const COLUMNS = ['Job', 'Tier', 'Verdict', 'Top gap', 'Next step', 'Applied', 'Replied', 'Follow-up'] as const
export const tierShort = (tier: Target['tier']) => TIER_HEADINGS[tier]
export const NO_VERDICT = 'Not read yet'
export const needsOk = (n: number) => (n === 1 ? '1 fact needs your OK' : `${n} facts need your OK`)
export const checkFacts = (title: string, n: number) =>
  `${needsOk(n)}: the read for ${title} rests on ${n === 1 ? 'a fact' : 'facts'} you haven't confirmed. Check ${n === 1 ? 'it' : 'the first'} in Details.`
/** The links above the Jobs table: the first of Today's items (PRD 6.1). */
export const SUGGESTIONS = 'Suggestions from Today'
export const REPLIED_YES = 'Yes'
export const NOT_YET = 'Not yet'
export const FOLLOW_UP_DUE = 'Due now'
export const DETAILS_HEAD = 'Each job, to change its status, dates and tier'
// Paste many (PRD 6.8)
export const PASTE_MANY = 'Paste several job links'
export const PASTE_MANY_HINT = 'One per line, up to 10. Each job is read, then its fit, and you can stop between them.'
export const READ_ALL = 'Read all (up to 10)'
export const MANY_BUSY =
  'Another set of jobs is being read, here or in another tab. Wait for it to finish, then try again.'
export const readDone = (ok: number, n: number) => `Read ${ok} of ${n}. Any that couldn't be read say why above.`
export const STOP = 'Stop'
export const NO_LINKS = 'No links found. Paste one link per line.'
export const OTHER_WAYS = 'Other ways'

// AddTarget
export const JOB_LINK = 'Add a job link'
export const JOB_LINK_HINT = "Claude reads the posting in the Claude app's browser. Nothing is written to any site."
export const READ_JOB_LINK = 'Read job link'
export const PASTE_POSTING = 'Paste the job posting'
export const PASTE_POSTING_HINT = "If a posting can't be opened, copy its text and paste it here."
export const READ_PASTED = 'Read pasted posting'
export const BY_HAND = 'Add this job by hand'
export const BY_HAND_HINT =
  'You can still add this job. Tell us the company and the role. The requirements stay empty until Claude can read it.'
export const COMPANY = 'Company'
export const ROLE = 'Role'
export const SAVE_JOB = 'Save this job'
export const CANCEL = 'Cancel'

// TargetRow: one job's card
export const NOT_READ = 'Not read yet'
export const questionsFor = (n: number) => (n === 1 ? '1 question for you' : `${n} questions for you`)
export const appliedOn = (day: string) => `Applied on ${day}`
export const contactIs = (name: string) => `Contact: ${name}`
export const OPEN = 'Open'
export const openJob = (title: string) => `Open ${title}`
export const EDIT = 'Edit'
export const TIER_LABEL: Record<ReqTier, string> = {
  gate: 'Must have',
  core: 'Core',
  listed: 'Listed',
  boilerplate: 'Boilerplate'
}
export const editJob = (title: string) => `Edit ${title}`
export const nextStep = (step: string) => `Next step: ${step}`
export const POSTED_LONG_AGO = 'Posted over 3 weeks ago'
export const statusAge = (days: number) =>
  days <= 0 ? 'Status set today' : days === 1 ? 'Status set yesterday' : `Status set ${days} days ago`
export const due = (label: string, on: string) => `${label} ${on}`
export const TIER = 'Tier'
export const STATUS = 'Status'
export const REASON = 'Reason'
export const NEXT_STEP = 'Next step'
export const NEXT_STEP_HINT = 'Your own step, if you have one. Leave it empty and CareerOS suggests one.'
export const CONTACT = 'Contact'
export const CONTACT_HINT = 'Someone you know there, or the recruiter.'
export const posted = (on: string) => `Posted ${on}`
export const KNOCKOUTS = 'Questions the application may ask'
export const REQUIREMENTS = 'What the posting asks for'
export const REMOVE_ASK = 'Remove this job? Its fit read and resume go too.'
export const YES_REMOVE = 'Yes, remove'
export const yesRemove = (title: string) => `Yes, remove ${title}`
export const KEEP = 'Keep it'
export const keep = (title: string) => `Keep ${title}`
export const OPEN_POSTING = 'Open the posting'
export const openPosting = (title: string) => `Open the posting for ${title}`
export const REMOVE = 'Remove'
export const removeJob = (title: string) => `Remove ${title}`

// Said to screen readers (see ui/Announcer.tsx)
export const JOB_ADDED = 'Claude has read the posting. The job is in your list.'

// The job's own conversation (docs/specs/chat.md)
export const TALK_ABOUT = 'Talk about this job'
export const talkAbout = (title: string) => `Talk about this job: ${title}`
