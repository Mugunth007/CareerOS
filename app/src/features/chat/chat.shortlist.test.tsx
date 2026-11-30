// This week's shortlist card (docs/specs/chat.md, #303), through the whole app: offered from "What can you do?" and
// after a Batch summary, its groups with no score, and the fixed line with Open Jobs when nothing is read yet.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import posting from '../../../fixtures/ai/readPosting.acme.json'
import { App } from '../../App'
import type { FitRead, Target, Verdict } from '../../model/types'
import { aTarget, fakeRuntime, seededRepo, type StoreData } from '../../test/builders'
import { RECORDS, TARGET } from '../../test/fixtures/fitFixtures'

const ASK = 'Which three should I do this week?'
const POSTING = readFileSync(join(__dirname, '../../../fixtures/postings/acme-senior-pm.txt'), 'utf8')
const ACME_URL = 'https://boards.acme.example.test/jobs/4012'
const GLOBEX_URL = 'https://jobs.globex.example.test/88'
const job = (id: string, company: string, tier: Target['tier']): Target =>
  aTarget({ id, company, role: 'PM', location: 'Remote', tier })
const read = (targetId: string, verdict: Verdict, createdAt = '2026-11-01T00:00:00.000Z'): FitRead => ({
  id: `fit_${targetId}`,
  targetId,
  createdAt,
  items: [],
  gaps: [],
  verdict,
  reason: 'r'
})

beforeEach(() => {
  location.hash = ''
  window.innerWidth = 1280
})
afterEach(cleanup)

async function boot(data: StoreData = {}) {
  location.hash = '#/c/new'
  const rt = fakeRuntime({
    ai: { readPosting: () => JSON.parse(JSON.stringify(posting)) },
    pages: { [ACME_URL]: POSTING, [GLOBEX_URL]: POSTING }
  })
  await seededRepo(rt, { records: RECORDS, ...data })
  render(<App boot={() => Promise.resolve(rt)} />)
  await screen.findByRole('log', { name: 'Conversation' })
}
async function ask(data?: StoreData) {
  await boot(data)
  fireEvent.click(await screen.findByRole('button', { name: 'What can you do?' }))
  fireEvent.click(await screen.findByRole('button', { name: ASK }))
}
const log = () => screen.getByRole('log', { name: 'Conversation' })
const lastCard = (kind: string) => {
  const c = within(log())
    .queryAllByText(kind, { selector: '.ui-card-kind' })
    .map((k) => k.closest('.ui-card') as HTMLElement)
    .at(-1)
  if (!c) throw new Error(`No ${kind} card yet`)
  return c
}
const rows = (card: HTMLElement, group: string) =>
  within(within(card).getByRole('list', { name: group }))
    .getAllByRole('listitem')
    .map((r) => r.querySelector('.ui-row-main > div')?.textContent)

it('answers "Which three should I do this week?" with the shortlist, in groups with no score', async () => {
  const jobs = [job('t1', 'Globex', 2), job('t2', 'Initech', 1), job('t3', 'Umbrella', 1), job('t4', 'Hooli', 1)]
  await ask({
    // The Acme job has an unanswered deal-breaker, so it waits on a question.
    targets: [...jobs, job('t5', 'Stark', 1), TARGET],
    fitReads: [
      read('t1', 'apply'),
      read('t2', 'apply-with-referral'),
      read('t3', 'apply', '2026-11-09T00:00:00.000Z'),
      read('t4', 'apply'),
      read('t5', 'skip')
    ]
  })
  const card = await waitFor(() => lastCard('This week’s shortlist'))
  expect(within(card).getByRole('heading', { name: '3 jobs to apply for this week' })).toBeTruthy()
  expect(
    within(card)
      .getAllByRole('region')
      .map((r) => r.getAttribute('aria-label'))
  ).toEqual(['This week', 'After that', 'Answer first', 'Skip these'])
  expect(rows(card, 'This week')).toEqual(['Umbrella · PM', 'Initech · PM', 'Hooli · PM'])
  expect(rows(card, 'After that')).toEqual(['Globex · PM'])
  expect(rows(card, 'Answer first')).toEqual(['Acme · Senior Product Manager, Payments'])
  expect(rows(card, 'Skip these')).toEqual(['Stark · PM'])
  expect(within(card).getAllByText('Next:')).toHaveLength(6)
  expect(card.textContent).not.toMatch(/%|score/i)
  // Open takes the job to its own conversation.
  fireEvent.click(within(card).getByRole('button', { name: 'Open Umbrella · PM' }))
  await screen.findByRole('heading', { level: 1, name: 'Umbrella · PM' })
})

it('with nothing read yet, says the shortlist comes from fit reads and offers Jobs', async () => {
  await ask({ targets: [job('t1', 'Globex', 1)] })
  const card = await waitFor(() => lastCard('This week’s shortlist'))
  expect(within(card).getByText('No fit reads yet')).toBeTruthy()
  expect(
    within(card).getByText('The shortlist comes from fit reads. Read the fit of a job you want, and it shows here.')
  ).toBeTruthy()
  fireEvent.click(within(card).getByRole('button', { name: 'Open Jobs' }))
  await waitFor(() => expect(location.hash).toBe('#/targets'))
})

it('is offered after a Batch summary', async () => {
  await boot()
  const box = screen.getByRole('textbox', { name: 'Message' })
  const text = `${ACME_URL}\n${GLOBEX_URL}`
  fireEvent.paste(box, { clipboardData: { getData: () => text } })
  fireEvent.change(box, { target: { value: text } })
  fireEvent.keyDown(box, { key: 'Enter' })
  fireEvent.click(await within(log()).findByRole('button', { name: 'Read all (up to 10)' }))
  // The run waits on the batch's questions (#302); Continue goes on without them, to the Batch summary.
  const run = await waitFor(() => lastCard('Jobs to read'))
  fireEvent.click(await within(run).findByRole('button', { name: 'Continue' }))
  await waitFor(() => lastCard('Batch summary'))
  fireEvent.click(await within(log()).findByRole('button', { name: ASK }))
  const card = await waitFor(() => lastCard('This week’s shortlist'))
  expect(within(card).getByRole('list', { name: 'Answer first' })).toBeTruthy()
})
