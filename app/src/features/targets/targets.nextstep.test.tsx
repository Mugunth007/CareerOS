// One next step everywhere (#301): the Jobs table, the conversation's Fit read card and Today show the same step for
// one job, from domain/nextStep.ts.
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { App } from '../../App'
import type { Contact, FitRead, Target } from '../../model/types'
import { AT, fakeRuntime, seededRepo } from '../../test/builders'
import { RECORDS, TARGET } from '../../test/fixtures/fitFixtures'

const JOB: Target = { ...TARGET, tier: 2, location: 'Remote' }
const FIT: FitRead = {
  id: 'fit_1',
  targetId: TARGET.id,
  createdAt: AT,
  items: [{ requirementId: 'req_sql', result: 'met', recordIds: ['rec_skill_sql'], note: 'n' }],
  gaps: [],
  verdict: 'apply-with-referral',
  reason: 'r'
}
const PRIYA: Contact = { id: 'c1', name: 'Priya Shah', company: 'Acme', quote: 'Priya', addedAt: AT, updatedAt: AT }
const STEP = 'Ask Priya Shah, the contact you added, about the role at Acme, or for a referral'

beforeEach(() => {
  location.hash = ''
  window.innerWidth = 1280
})
afterEach(cleanup)

it('the table, the Fit read card and Today show the same next step for one job', async () => {
  const rt = fakeRuntime({})
  const repo = await seededRepo(rt, {
    records: RECORDS,
    targets: [JOB],
    fitReads: [FIT],
    sources: [{ id: TARGET.sourceId, kind: 'posting', name: 'Acme', text: 't', addedAt: AT }]
  })
  await repo.setAnswer({
    key: 'work-authorization',
    kind: 'work-authorization',
    asked: 'x',
    answer: 'yes',
    updatedAt: AT
  })
  await repo.setDirection({ wants: '', limits: '', skipped: true })
  await repo.contacts.put(PRIYA)

  location.hash = `#/c/new?job=${TARGET.id}`
  render(<App boot={() => Promise.resolve(rt)} />)
  const log = await screen.findByRole('log', { name: 'Conversation' })
  const card = await waitFor(() => {
    const c = within(log)
      .queryAllByText('Fit read', { selector: '.ui-card-kind' })
      .map((k) => k.closest('.ui-card') as HTMLElement)
      .at(-1)
    if (!c) throw new Error('No Fit read card yet')
    return c
  })
  expect(card.textContent).toContain(`Next step: ${STEP}`)

  location.hash = '#/targets'
  const table = await screen.findByRole('table', { name: 'Your jobs at a glance' })
  const cells = within(within(table).getAllByRole('row')[1]).getAllByRole('cell')
  expect(cells[3].textContent).toBe(STEP)

  location.hash = '#/today'
  const jobs = await screen.findByRole('list', { name: 'Your jobs, with their verdict and one next step' })
  expect(within(jobs).getByText(STEP)).toBeTruthy()
})
