// Every user-facing string the today screen shows.

export const confirmFacts = (n: number, company: string) =>
  `Confirm ${n} ${n === 1 ? 'fact' : 'facts'} your resume for ${company} relies on`
export const readFitFor = (role: string, company: string) => `Read the fit for ${role} at ${company}`
export const writeFor = (company: string) => `Write your resume for ${company}`
export const stepAt = (step: string, company: string) => `${step} · ${company}`

// Steps a job's status gives, from its dates. `ago` and `inDays` say a count of days in words.
const ago = (n: number) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`)
const inDays = (n: number) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`)
type Meeting = 'screen' | 'interview'
const MEETING: Record<Meeting, string> = { screen: 'recruiter screen', interview: 'interview' }
export const followUp = (company: string, days: number) => `Follow up with ${company}: applied ${ago(days)}`
export const followUpDue = (company: string) => `Follow up with ${company}: it's the day you set`
export const followUpUndated = (company: string) => `Follow up with ${company} if you haven't heard back`
export const prepare = (m: Meeting, company: string) => `Prepare for your ${MEETING[m]} at ${company}`
export const prepareIn = (m: Meeting, company: string, days: number) =>
  `Prepare for your ${MEETING[m]} at ${company}: ${inDays(days)}`
export const followUpAfterMeeting = (m: Meeting, company: string, days: number) =>
  `Follow up with ${company}: your ${MEETING[m]} was ${ago(days)}`
export const decideUndated = (company: string) =>
  `Decide on the offer from ${company}, and ask when they need your answer`
export const decideBy = (company: string, days: number) =>
  days === 0
    ? `Decide on the offer from ${company} today`
    : days === 1
      ? `Decide on the offer from ${company} by tomorrow`
      : `Decide on the offer from ${company}: ${days} days left`
export const decideLate = (company: string) => `Check in with ${company} about the offer: the decide-by date has passed`
export const afterNo = (company: string) => `${company} said no this time. If you'd like, ask them for feedback`

export const TODAY = 'Today'
export const LEDE = 'What is waiting for you, from your jobs, your plans and your facts. Take it one thing at a time.'
// The sections, in the order they are shown.
export const DUE = "What's due"
export const DRAFT_FOLLOW_UP = 'Draft the follow-up'
export const draftFollowUpFor = (title: string) => `Draft the follow-up for ${title}`
export const QUESTIONS = 'Questions waiting'
export const QUESTIONS_HINT = 'Only you can answer these. Each answer carries over to other jobs that ask the same.'
export const ANSWER = 'Answer'
export const answerFor = (title: string) => `Answer the questions for ${title}`
export const PLANS = "This week's plan"
export const inConversation = (title: string) => `From the conversation ${title}`
/** A plan kept from a conversation the person deleted (PRD 6.7). */
export const fromDeleted = (title: string) => `From the conversation ${title}, which you deleted`
export const OPEN_CONVERSATION = 'Open the conversation'
export const openConversation = (plan: string) => `Open the conversation with ${plan}`
export const FACTS = 'Facts waiting for you'
export const factsWaiting = (n: number) =>
  n === 1 ? '1 fact is waiting for you to confirm it.' : `${n} facts are waiting for you to confirm them.`
export const OPEN_PROFILE = 'Open Profile'
export const NEXT_STEPS = 'Next steps on your jobs'
export const NOTHING_NEEDED = 'Nothing needs you right now.'
export const NO_JOBS = "Add a job you're aiming for"
export const ADD_A_JOB = 'Add a job'
export const NO_JOBS_HINT = 'Paste a link or the text of a posting, and CareerOS reads what it asks for.'
