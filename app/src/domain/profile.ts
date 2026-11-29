import type { Rec } from '../model/types'

// Whether the profile has anything to work from. Shared by the fit read, the resume and the LinkedIn edits.
export const NO_PROFILE = 'Add your resume first, so there is something to compare this job with.'
export const NOT_FOUND = "This job isn't here any more."

/** Why a fit read was not made, in words to show the person. Nothing was saved. */
export class FitError extends Error {
  constructor(
    public code: 'no-target' | 'no-profile' | 'no-requirements' | 'posting',
    message: string
  ) {
    super(message)
  }
}

export const usable = (records: Rec[]): Rec[] => records.filter((r) => r.prov.review !== 'rejected')

/** The role the person holds now, or held last: one with no end or "present" first, then the latest start. */
export function currentRole(records: Rec[]) {
  const roles = records.flatMap((r) => (r.kind === 'position' && r.prov.review !== 'rejected' ? [r] : []))
  const open = roles.filter((r) => !r.end || r.end.toLowerCase() === 'present')
  const pool = open.length ? open : roles
  return [...pool].sort((a, b) => (b.start ?? '').localeCompare(a.start ?? ''))[0]
}
