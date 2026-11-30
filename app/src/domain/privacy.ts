// What CareerOS keeps and sends (PRD 10 privacyFacts), as fixed keys. The words for each are the feature's copy, which
// says the same as PRIVACY.md. Nothing here reads the person's data.

/** What is stored in the person's own Claude account. */
const STORED = [
  'sources',
  'facts',
  'jobs',
  'fit-reads',
  'answers',
  'resumes',
  'linkedin',
  'conversations',
  'plans',
  'drafts',
  'contacts',
  'career-breaks',
  'activity'
] as const
/** What is sent to Claude to be read or written. */
const SENT_TO_CLAUDE = ['sources', 'facts', 'jobs', 'fit-reads', 'resumes', 'linkedin'] as const
/** What is never sent to Claude. */
const NEVER_SENT = ['answers', 'contacts', 'contact-notes', 'career-break-reasons'] as const

export interface PrivacyFacts {
  stored: string[]
  sentToClaude: string[]
  neverSent: string[]
  /** Where the person deletes it all. */
  deleteFrom: 'settings'
}

export const privacyFacts = (): PrivacyFacts => ({
  stored: [...STORED],
  sentToClaude: [...SENT_TO_CLAUDE],
  neverSent: [...NEVER_SENT],
  deleteFrom: 'settings'
})
