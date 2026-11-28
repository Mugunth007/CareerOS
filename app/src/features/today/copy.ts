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
export const NOTHING_NEEDED = 'Nothing needs you right now.'
export const NO_JOBS = "Add a job you're aiming for"
export const ADD_A_JOB = 'Add a job'
export const NO_JOBS_HINT = 'Paste a link or the text of a posting, and CareerOS reads what it asks for.'
