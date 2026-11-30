import type { Direction, Rec, Source } from '../model/types'

// Where the person is (PRD 10 profileStatus): counts and what's missing, by code, for "Where do I start?". It returns
// counts and kinds only; the words for them are the caller's.

/** What the profile doesn't have yet, in the order to add it. */
type Missing = 'resume' | 'facts' | 'direction' | 'jobs'

export interface ProfileStatus {
  /** Facts that aren't rejected: those the person confirmed, and those that still need their OK. */
  facts: { confirmed: number; needsOk: number }
  sources: number
  jobs: number
  missing: Missing[]
}

export function profileStatus({
  records,
  sources,
  targets,
  direction
}: {
  records: Rec[]
  sources: Pick<Source, 'kind'>[]
  targets: readonly unknown[]
  direction?: Direction | null
}): ProfileStatus {
  const confirmed = records.filter((r) => r.prov.review === 'confirmed').length
  const needsOk = records.filter((r) => r.prov.review === 'unreviewed').length
  const missing: Missing[] = []
  if (!sources.some((s) => s.kind === 'resume' || s.kind === 'linkedin')) missing.push('resume')
  if (confirmed + needsOk === 0) missing.push('facts')
  // A direction the person skipped is an answer, not a gap.
  if (!direction || (!direction.wants.trim() && !direction.skipped)) missing.push('direction')
  if (!targets.length) missing.push('jobs')
  return { facts: { confirmed, needsOk }, sources: sources.length, jobs: targets.length, missing }
}
