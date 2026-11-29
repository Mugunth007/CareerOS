// Shared setup for the fit tests: the job screen for the Acme job, with Claude's fit answer. Only tests import this file.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import answer from '../../../fixtures/ai/assessFit.acme.json'
import posting from '../../../fixtures/ai/readPosting.acme.json'
import type { FitAnswer } from '../../ai/tasks/assessFit'
import type { Direction, EligibilityAnswer, Target } from '../../model/types'
import { TargetScreen } from '../../features/fit'
import { Announcer } from '../../ui'
import { aSource, fakeRuntime, seededRepo } from '../builders'
import { RECORDS, TARGET } from '../fixtures/fitFixtures'

export { posting }
export const ACME_TEXT = readFileSync(join(__dirname, '../../../fixtures/postings/acme-senior-pm.txt'), 'utf8')
/** A fresh copy of Claude's fit answer for the Acme job. */
export const fresh = () => JSON.parse(JSON.stringify(answer)) as FitAnswer
/** The Acme posting as saved when the job was added. */
export const ACME_SOURCE = aSource({
  id: 'src_acme',
  kind: 'posting',
  name: 'Acme · Senior Product Manager, Payments',
  text: 'old'
})

interface Opts {
  /** Claude's fit answer: the Acme answer unless given. */
  ai?: unknown
  /** Changes to the Acme job, or null for no job. */
  target?: Partial<Target> | null
  /** Save Jordan's records; true unless false. */
  records?: boolean
  direction?: Direction
  /**
   * The deal-breakers the job screen checks first (PRD 9.9): answered yes (work authorisation, and the place and office
   * days) unless false, so the read's own verdict shows. Jordan's roles span enough years either way.
   */
  answered?: boolean
}

/** Jordan's records, with the earliest role starting early enough to count the years the Acme job asks for. */
const DATED = RECORDS.map((r) => (r.id === 'rec_pos_dash' && r.kind === 'position' ? { ...r, start: '2019-01' } : r))
/** Yes to the Acme job's work authorisation and its place and office days, as the job screen asks them. */
export const DEAL_BREAKERS_MET: EligibilityAnswer[] = [
  {
    key: 'work-authorization',
    kind: 'work-authorization',
    asked: TARGET.requirements[0].text,
    answer: 'yes',
    updatedAt: TARGET.addedAt
  },
  {
    key: `location:${TARGET.location!.toLowerCase()}`,
    kind: 'location',
    asked: TARGET.location!,
    answer: 'yes',
    updatedAt: TARGET.addedAt
  },
  // The pay the Acme posting gives, once a pasted posting is read into the job.
  {
    key: `pay:${posting.pay.toLowerCase()}`,
    kind: 'other',
    asked: posting.pay,
    answer: 'yes',
    updatedAt: TARGET.addedAt
  }
]
export async function setup(o: Opts = {}) {
  const rt = fakeRuntime({
    ai: { assessFit: 'ai' in o ? o.ai : fresh(), readPosting: JSON.parse(JSON.stringify(posting)) }
  })
  const repo = await seededRepo(rt, {
    targets: o.target !== null ? [{ ...TARGET, ...o.target }] : [],
    records: o.records !== false ? DATED : []
  })
  if (o.answered !== false) for (const a of DEAL_BREAKERS_MET) await repo.setAnswer(a)
  if (o.direction) await repo.setDirection(o.direction)
  await repo.sources.put(ACME_SOURCE)
  const mount = (id = TARGET.id) =>
    render(
      <>
        <TargetScreen repo={repo} rt={rt} targetId={id} />
        <Announcer />
      </>
    )
  return { rt, repo, prompts: rt.asked.assessFit, mount }
}
export const readFit = async () => {
  fireEvent.click(await screen.findByRole('button', { name: 'Read the fit' }))
  await screen.findByRole('heading', { name: /Apply|Skip this one/ })
}
