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
  "Choose your resume file, drop it here or use the paperclip below. You can also paste its text. I'll add what I find to your profile, and you confirm each fact yourself."
export const PASTE_A_JOB = "Paste the job's link or the posting text here. Nothing is read until you choose."
export const OPEN_LATER = 'Open questions and advice from the coaches arrive in a later update.'
export const SAW_LINK = "That's a link. I won't open it until you say what it is."
export const SAW_POSTING = 'That looks like a job posting. I read it only if you ask.'
export const SAW_RESUME = 'That looks like a resume. I add it to your profile only if you ask.'
export const SAW_TEXT = "I've kept that as material to look at, not as your own words."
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
  'open-jobs': 'Open Jobs',
  'mood-laid-off': 'Just laid off',
  'mood-searching': 'Been searching a while',
  'mood-changing': 'Changing fields',
  'mood-skip': 'Skip for now',
  'see-sample': 'See a sample first',
  'just-ask': 'Just ask a question',
  'read-jobs': 'Read these as jobs',
  'draft-note': 'Draft a “who do you know?” note',
  'ask-skill-gap': 'Ask the Skill coach about a gap'
}

// ───────── Getting started (the first run as a conversation)
export const GETTING_STARTED = 'Getting started'
export const HOW_ARE_YOU = 'Before anything else, how are things right now?'
/** A short fixed acknowledgement for each answer to how the person is: warm, plain, no praise. */
export const MOOD_ACK = {
  'mood-laid-off': "I'm sorry. A layoff is a lot to take in, and it's fine to take this week slowly.",
  'mood-searching': 'A long search wears anyone down. We can look at what is worth your time.',
  'mood-changing': 'A change of field starts from the work you have already done, so we can start there.',
  'mood-skip': "That's fine. We can start wherever you like."
} as const
export const RESUME_OFFER =
  'When you are ready, I can read your resume and add what I find to your profile, for you to confirm.'
export const SAMPLE_WHILE =
  'The sample is a made-up person, with nothing to upload and nothing sent to Claude. When you come back, add your resume or ask a question.'
export const JUST_ASK = "Type your question below. I'll say plainly what I can and can't do with it yet."
export const CONFIRM_LATER =
  'Confirm them now or later. Until you do, a fit read can still use them, and marks them unconfirmed.'
export const PLAN_INTRO =
  'Here is a plan for this week. Nothing on it is urgent, and the second item is where we look at a job.'
export const DIRECTION_INTRO = 'Two questions you can answer now, later or not at all. A fit read uses your answers.'
export const GOT_A_JOB = "Got a job you're looking at? Paste the link or the text."
export const ADD_BY_HAND_LATER = 'You can add facts by hand on Profile.'

// ───────── wellbeing (PRD 9.6): fixed words, never Claude's
export const CRISIS_REPLY =
  "I'm really sorry you're feeling this way. You don't have to go through it alone, and the people on these lines are there to listen now."
export const DISTRESS_REPLY =
  'That sounds hard, and it makes sense to feel worn down. Keep today small: one thing is enough, or nothing at all. If it has gone on a while, talking to someone you trust or a professional can help.'
export const WELLBEING_KIND = 'Support'
export const WELLBEING_TITLE = 'You can talk to someone now'
export const WELLBEING_LINES = [
  'In the US, call or text 988, the Suicide & Crisis Lifeline, at any hour.',
  'Elsewhere, findahelpline.com lists free, confidential lines by country.',
  'If you are in danger right now, call your local emergency number.'
]
export const IM_SAFE = "I'm safe"
export const WELLBEING_DISMISSED = 'The support lines stay here if you need them.'
export const SHOW_LINES = 'Show the support lines'

// ───────── the First-week plan (fixed; only item 4 is adapted, from a record)
export const FIRST_WEEK_KIND = 'First-week plan'
export const FIRST_WEEK_TITLE = 'This week, gently'
export const FIRST_WEEK_LABEL = 'First-week plan'
export const FIRST_WEEK = {
  tell: 'Tell two or three people you trust what happened.',
  job: "Look at one job you're curious about.",
  dates: 'Write down your last day and the dates your pay and benefits end.',
  proud: "Note three pieces of work you're proud of.",
  break: "Do one thing each day that isn't the search."
} as const
export const proudAt = (organization: string) => `Note three pieces of work at ${organization} you're proud of.`
export const LOOK_AT_A_JOB = 'Look at a job'

// ───────── the direction card (what the 1.x first run asked first)
export const DIRECTION_KIND = 'Questions for you'
export const DIRECTION_TITLE = 'What you want next'
export const WANTS_LABEL = 'What kind of role do you want next?'
export const LIMITS_LABEL = "Anything you won't accept? (pay, location, hours)"
export const LIMITS_HINT = "You don't need to say why."
export const SAVE_ANSWERS = 'Save answers'
export const SKIP_QUESTIONS = 'Skip for now'
export const CHANGE_ANSWERS = 'Change answers'
export const DIRECTION_SKIPPED = 'Skipped. You can answer these at any time.'
export const youWant = (wants: string) => `You want: ${wants}`
export const youWontAccept = (limits: string) => `You won't accept: ${limits}`

// ───────── the Facts found card
export const FACTS_KIND = 'Facts found'
export const fromSource = (name: string) => `from ${name}`
export const factsTitle = (n: number, waiting: number) =>
  n === 0
    ? 'No facts from this are left.'
    : waiting === 0
      ? `${n === 1 ? '1 fact' : `${n} facts`}, all confirmed`
      : `${n === 1 ? '1 fact' : `${n} facts`}, ${waiting} waiting for you`
export const moreFrom = (name: string) => `More from ${name}`
export const allFrom = (name: string) => `From ${name}`
export const CONFIRM = 'Confirm'
export const REJECT = 'Reject'
export const EDIT = 'Edit'
export const CONFIRM_GROUP = 'Confirm group'
export const UNDO = 'Undo'
export const CONFIRMED_WORD = 'Confirmed'
export const UNCONFIRMED_WORD = 'Unconfirmed'
export const ALL_CONFIRMED = 'All confirmed'
export const confirmOne = (label: string) => `Confirm ${label}`
export const rejectOne = (label: string) => `Reject ${label}`
export const editOne = (label: string) => `Edit ${label} in the side panel`
export const confirmGroup = (group: string) => `Confirm group: ${group}`
export const rejectedCount = (n: number) => `Rejected (${n})`
export const undoGroup = (n: number, group: string) =>
  `Undo: bring back ${n === 1 ? 'the rejected fact' : `${n} rejected facts`} in ${group}`
export const groupCount = (n: number) => `· ${n}`
export const rewordedNote = (n: number) =>
  `${n} reworded by Claude: compare ${n === 1 ? 'it' : 'each'} with its source words and confirm ${n === 1 ? 'it' : 'them'} one by one.`
export const quoted = (q: string) => `“${q}”`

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

// ───────── the job conversation (one per job) and its cards
export const SAW_LINKS = (n: number) => `Those are ${n} links. I won't open any of them until you say so.`
export const readingJob = (n: number, total: number) => `Reading job ${n} of ${total}…`
export const READING_JOB_LINK = 'Reading the job page…'
export const READING_POSTING = 'Reading the posting…'
export const CHECKING = 'Checking deal-breakers…'
export const checkingThen = (n: number) =>
  `Checking deal-breakers, then ${n === 1 ? '1 requirement' : `${n} requirements`} against your facts…`
export const jobRead = (title: string) =>
  `I read it as a job: ${title}. It has its own conversation, so everything about it stays in one place.`
export const ALREADY_HAVE = 'You already have this job, so I opened its conversation.'
export const JOB_HERE = 'This conversation is about this job. Its fit read, and anything else about it, stays here.'
export const READ_FAILED_HOW = 'You can still add it on the Jobs screen by its company and role.'
export const LINK_NOT_READ = "I couldn't read that page as a job."
export const POSTING_NOT_READ = "I couldn't read a job from that text."
export const NO_POSTING = "I couldn't find the posting in that message to read."
export const BEFORE_FIT = 'Before your fit, one thing your profile doesn’t show yet.'
export const ONE_MORE = 'One more must-have your profile doesn’t show. Your answer changes the read above at once.'
export const NO_REQUIREMENTS_HERE =
  'This job has no requirements to compare yet. Open it and paste the posting text, then read the fit.'
export const stoppedAt = (what: string) =>
  `${what} is a deal-breaker here, so I stopped there instead of reading the rest.`
export const restsOnRole = (title: string, organization: string) =>
  `The read rests most on your role as ${title} at ${organization}.`
export const restsOnSkill = (name: string) => `Your facts list ${name}, which this job asks for.`
export const restsOnWork = (text: string) => `The closest match in your facts: ${text.replace(/[.\s]+$/, '')}.`
export const restsOnFact = (label: string) => `Your facts include ${label}.`
export const closestRole = (title: string, organization: string) =>
  `Your work as ${title} at ${organization} is the nearest you have to one of their asks.`
export const closestWork = (text: string) =>
  `The nearest you have to one of their asks: ${text.replace(/[.\s]+$/, '')}.`
export const SOME_UNCONFIRMED = 'Some facts this read rests on aren’t confirmed yet. Confirming them makes it firmer.'
export const GAPS_FIRST = 'The gaps on the card are where to look before you apply.'
export const NOTE_LATER =
  'Drafting a “who do you know?” note arrives in the next update of CareerOS. Until then, the next step on the card says who to ask.'
export const SKILL_GAP_LATER =
  'The Skill coach’s help with gaps arrives in a later update. The gaps on the card are the ones to start with.'
export const batchDone = (read: number, total: number) =>
  read === total
    ? `I read all ${total} as jobs. Each has its own conversation: open one with Talk about this job.`
    : `I read ${read} of ${total} as jobs. Each has its own conversation: open one with Talk about this job.`
export const batchStopped = (read: number, total: number) =>
  `Stopped. ${read} of ${total} ${read === 1 ? 'is' : 'are'} read and kept; nothing more was read.`

// The Job card
export const JOB_KIND = 'Job'
export const MUST_HAVES = 'Must-haves'
export const NICE_TO_HAVES = 'Nice to have'
export const NO_REQUIREMENTS_YET = 'No requirements were read from this posting.'
export const OPEN = 'Open'
export const openJob = (title: string) => `Open ${title} in the side panel`
export const READ_MY_FIT = 'Read my fit'
export const TALK_ABOUT = 'Talk about this job'
export const talkAbout = (title: string) => `Talk about this job: ${title}`
export const REMOVE = 'Remove'
export const removeJob = (title: string) => `Remove ${title}`
export const jobRemoved = (title: string) => `Removed ${title}, with its fit read and resumes.`
export const undoRemove = (title: string) => `Undo: put back ${title}`
export const JOB_GONE = 'This job is no longer in your list.'

// The Question for you card
export const QUESTION_KIND = 'Question for you'
export const CAN_YOU_MEET = 'Can you meet this?'
export const placeQuestion = (company: string, where: string) => `${company} lists this: ${where}`
export const CAN_YOU_WORK_THERE = 'Can you work there, on those terms?'
export const YEARS_UNCOUNTED = 'Some of your roles have no dates, so I can’t count your years from them.'
export const HAVE_YEARS = 'Do you have this much experience?'
export const payQuestion = (company: string, pay: string) => `${company} pays ${pay}`
export const PAY_OK = 'Is that at or above the lowest pay you’d take?'
export const ANSWER_KEPT = 'Your answer carries over to other jobs that ask the same, and never goes on your resume.'
export const ANSWER_WORDS = { yes: 'Yes', no: 'No', 'with-sponsorship': 'With sponsorship' } as const
export const answerTo = (answer: string, question: string) => `${answer}: ${question}`
export const youSaid = (answer: string) => `You said: ${answer}.`
export const CHANGE_ANSWER = 'Change your answer'
export const QUESTION_GONE = 'This question is no longer asked: the job or its requirement has changed.'

// The Fit read card
export const FIT_KIND = 'Fit read'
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
export const ANSWER_NOTES = {
  yes: 'you said yes',
  no: 'you said no',
  'with-sponsorship': 'you said with sponsorship'
} as const
export const SPONSOR_RULED_OUT = 'the posting rules out sponsorship'
export const countedYears = (n: number) => `${n === 1 ? '1 year' : `${n} years`}, counted from the dates of your roles`
export const aboveFloor = (floor: string) => `at or above your lowest figure of ${floor}`
export const belowFloor = (floor: string) => `below your lowest figure of ${floor}`
export const failedReason = (what: string) => `A deal-breaker isn’t met: ${what}.`
export const SKIP_LINE =
  "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you."
export const GAPS = 'Gaps'
export const MUST_HAVE_TAG = 'Must-have'
export const NICE_TAG = 'Nice to have'
export const RELATED_WORK = 'Related work'
export const NEXT_STEP_LEAD = 'Next step:'
export const NEXT_SKIP = 'Put this time into a better-fit job. Your answers are kept for the others.'
export const NEXT_ANSWER = 'Answer the question about a must-have below first.'
export const nextContact = (contact: string, company: string) =>
  `Ask ${contact}, the contact you added, about the role at ${company}, or for a referral.`
export const nextNetwork = (company: string) =>
  `Ask your own network who they know at ${company}. If nobody, an informational chat with someone there is next, and applying cold last.`
export const NEXT_READ = 'Read the fit once the deal-breakers are settled.'
export const TAILOR = 'Tailor a resume'
export const tailorFor = (title: string) => `Tailor a resume for ${title}`
export const openFit = (title: string) => `Open the fit read for ${title} in the side panel`

// The Batch progress card
export const BATCH_KIND = 'Batch progress'
export const batchTitle = (read: number, total: number) => `${read} of ${total} read as jobs`
export const batchNotRead = (n: number) =>
  n === 1 ? '1 couldn’t be read; the reason is above.' : `${n} couldn’t be read; the reasons are above.`
export const batchLeft = (n: number) =>
  n === 1 ? '1 was not read, because you stopped.' : `${n} were not read, because you stopped.`
export const JOBS_READ = 'Jobs read'
