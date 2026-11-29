// Shared setup for the resume tests: the job screen for Jordan and the Acme job, with Claude's resume answer.
// Only tests import this file.
import { Announcer, ToastHost } from '../../ui'
import { fireEvent, render, screen } from '@testing-library/react'
import answer from '../../../fixtures/ai/writeResume.acme.json'
import type { WriteAnswer } from '../../ai/tasks/writeResume'
import type { Repo } from '../../model/repo'
import type { Rec } from '../../model/types'
import { TargetScreen } from '../../features/fit'
import { DEAL_BREAKERS_MET } from './fit'
import { fakeRuntime, seededRepo } from '../builders'
import { FIT, RESUME_RECORDS, TARGET } from '../fixtures/resumeFixtures'

/**
 * Jordan's records, with the earliest role starting early enough that the years the Acme job asks for count as met
 * (a deal-breaker, PRD 9.9), so the job screen shows the read's own verdict.
 */
export const DATED = RESUME_RECORDS.map((r) =>
  r.id === 'rec_pos_dash' && r.kind === 'position' ? { ...r, start: '2019-01' } : r
)

/** A fresh copy of Claude's resume answer for the Acme job. */
export const fresh = () => JSON.parse(JSON.stringify(answer)) as WriteAnswer
export type Line = WriteAnswer['lines'][number]

interface Opts {
  /** Claude's answer: the Acme answer unless given. */
  ai?: unknown
  records?: Rec[]
  /** Save the fit read first; true unless false. */
  fit?: boolean
}
export async function setup(o: Opts = {}) {
  const rt = fakeRuntime({ ai: { writeResume: 'ai' in o ? o.ai : fresh() } })
  const repo = await seededRepo(rt, {
    targets: [TARGET],
    records: o.records ?? DATED,
    fitReads: o.fit !== false ? [FIT] : []
  })
  // The Acme job's deal-breakers, answered yes, so the job screen shows the read's own verdict.
  for (const a of DEAL_BREAKERS_MET) await repo.setAnswer(a)
  const mount = () =>
    render(
      <>
        <TargetScreen repo={repo} rt={rt} targetId={TARGET.id} />
        <ToastHost />
        <Announcer />
      </>
    )
  return { rt, repo, prompts: rt.prompts, mount }
}
/** The newest resume version. */
export const latest = async (repo: Repo) => {
  const all = (await repo.resumes.all()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  return all[0]
}
export const write = async () => {
  fireEvent.click(await screen.findByRole('button', { name: 'Write resume' }))
  await screen.findByRole('region', { name: 'Work Experience' })
}
export const lineItem = (text: string | RegExp) => screen.getByText(text).closest('li') as HTMLElement
export const asBlob = (data: Blob | string): Blob => (typeof data === 'string' ? new Blob([data]) : data)
