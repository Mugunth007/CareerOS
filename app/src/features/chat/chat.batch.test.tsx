// One batch run for several jobs (#302, docs/specs/chat.md, "Several links"): each posting, the deal-breakers, the
// batch's questions once, then each fit, ending with the Batch summary. Through the whole app, on the local runtime.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import answer from '../../../fixtures/ai/assessFit.acme.json'
import posting from '../../../fixtures/ai/readPosting.acme.json'
import { App } from '../../App'
import type { Repo } from '../../model/repo'
import type { Rec } from '../../model/types'
import { fakeRuntime, seededRepo, type FakeRuntime } from '../../test/builders'
import { RECORDS, REQUIREMENTS } from '../../test/fixtures/fitFixtures'

const POSTING = readFileSync(join(__dirname, '../../../fixtures/postings/acme-senior-pm.txt'), 'utf8')
const URLS = [
  'https://boards.acme.example.test/jobs/4012',
  'https://jobs.globex.example.test/88',
  'https://careers.initech.example.test/7'
]
// Jordan's roles with fixed dates, so the years counted from them don't change as time passes.
const DATED: Rec[] = RECORDS.map((r) =>
  r.id === 'rec_pos_senior' && r.kind === 'position'
    ? { ...r, end: '2026-10' }
    : r.id === 'rec_pos_dash' && r.kind === 'position'
      ? { ...r, start: '2019-01' }
      : r
)

/** Claude's fit answer, with the fixture's requirement ids mapped to the job's own, in the order the prompt lists them. */
function fitAnswer(prompt: string) {
  const ids = [...prompt.matchAll(/^\[(req_[^\]]+)\] \(/gm)].map((m) => m[1])
  const map: Record<string, string> = Object.fromEntries(REQUIREMENTS.map((r, i) => [r.id, ids[i] ?? r.id]))
  const a = JSON.parse(JSON.stringify(answer)) as typeof answer
  return {
    ...a,
    items: a.items.map((i) => ({ ...i, requirementId: map[i.requirementId] })),
    gaps: a.gaps.map((g) => map[g])
  }
}

beforeEach(() => {
  location.hash = ''
  window.innerWidth = 1280
})
afterEach(cleanup)

async function boot(readPosting: () => unknown = () => JSON.parse(JSON.stringify(posting))) {
  location.hash = '#/c/new'
  const rt = fakeRuntime({
    ai: { readPosting, assessFit: fitAnswer },
    pages: Object.fromEntries(URLS.map((u) => [u, POSTING]))
  })
  const repo = await seededRepo(rt, { records: DATED })
  render(<App boot={() => Promise.resolve(rt)} />)
  await screen.findByRole('log', { name: 'Conversation' })
  return { rt, repo }
}

const log = () => screen.getByRole('log', { name: 'Conversation' })
const cards = (kind: string) =>
  within(log())
    .queryAllByText(kind, { selector: '.ui-card-kind' })
    .map((k) => k.closest('.ui-card') as HTMLElement)
const lastCard = (kind: string) =>
  waitFor(() => {
    const c = cards(kind).at(-1)
    if (!c) throw new Error(`No ${kind} card yet`)
    return c
  })
const send = (text: string) => {
  const box = screen.getByRole('textbox', { name: 'Message' })
  fireEvent.paste(box, { clipboardData: { getData: () => text } })
  fireEvent.change(box, { target: { value: text } })
  fireEvent.keyDown(box, { key: 'Enter' })
}
async function readAll(links = URLS) {
  send(links.join('\n'))
  await within(log()).findByText(`Those are ${links.length} links. I won't open any of them until you say so.`)
  fireEvent.click(within(log()).getAllByRole('button', { name: 'Read all (up to 10)' }).at(-1)!)
}
/** Answers every question on the batch's Questions card, one at a time: no sponsorship needed, Yes to the rest. */
async function answerAll(card: HTMLElement) {
  for (;;) {
    const open = within(card)
      .queryAllByRole('group')
      .find((g) => within(g).queryByRole('button', { name: /^Yes: / }))
    if (!open) return
    const sponsor = open.getAttribute('aria-label') === 'Will you need them to sponsor you?'
    fireEvent.click(within(open).getByRole('button', { name: sponsor ? /^No: / : /^Yes: / }))
    await waitFor(() => expect(within(open).queryByRole('button', { name: /^Yes: / })).toBeNull())
  }
}
const asked = (rt: FakeRuntime, task: string) => rt.asked[task]?.length ?? 0

async function readBatch(): Promise<{ rt: FakeRuntime; repo: Repo; batch: HTMLElement }> {
  const { rt, repo } = await boot()
  await readAll()
  const questions = await lastCard('Questions for these jobs')
  await answerAll(questions)
  return { rt, repo, batch: await lastCard('Batch summary') }
}

it('reads three postings, asks their questions once, reads three fits and sorts the summary', async () => {
  const { rt, repo } = await boot()
  await readAll()
  // Before it starts, it says how many reads it makes.
  expect(await within(log()).findByText('This reads 3 jobs and their fit: 6 reads.')).toBeTruthy()
  const questions = await lastCard('Questions for these jobs')
  expect(cards('Job')).toHaveLength(3)
  // Asked once for the whole batch, not per job, and no fit is read until they are answered.
  expect(cards('Questions for these jobs')).toHaveLength(1)
  expect(asked(rt, 'assessFit')).toBe(0)
  expect(within(await lastCard('Jobs to read')).getByText(/^Waiting on your answers above/)).toBeTruthy()
  expect((await repo.runs.all())[0].status).toBe('waiting')

  await answerAll(questions)
  const batch = await lastCard('Batch summary')
  expect(asked(rt, 'readPosting')).toBe(3)
  expect(asked(rt, 'assessFit')).toBe(3)
  expect(within(batch).getByRole('heading', { name: '3 of 3 read as jobs' })).toBeTruthy()
  // Sorted by each job's own verdict: all three read Apply, with a referral.
  const group = within(batch).getByRole('list', { name: 'Apply, with a referral' })
  expect(within(group).getAllByRole('listitem')).toHaveLength(3)
  expect(within(batch).queryByRole('list', { name: 'Fit not read yet' })).toBeNull()
  expect((await repo.runs.all())[0].status).toBe('done')
})

it('Stop after the second job keeps the two read, and reads no fit', async () => {
  let n = 0
  let finish = () => {}
  const { rt, repo } = await boot(() => {
    if (++n < 3) return JSON.parse(JSON.stringify(posting))
    return new Promise((done) => {
      finish = () => done(JSON.parse(JSON.stringify(posting)))
    })
  })
  await readAll()
  expect(await screen.findByText('Reading job 3 of 3…', { selector: '.ui-status-text' })).toBeTruthy()
  fireEvent.click(screen.getAllByRole('button', { name: 'Stop' })[0])
  finish()
  const batch = await lastCard('Batch summary')
  expect(within(batch).getByRole('heading', { name: '2 of 3 read as jobs' })).toBeTruthy()
  expect(within(batch).getByText('1 was not read, because you stopped.')).toBeTruthy()
  expect(asked(rt, 'assessFit')).toBe(0)
  const run = (await repo.runs.all())[0]
  expect(run.status).toBe('stopped')
  expect(run.steps.filter((s) => s.status === 'done')).toHaveLength(2)
})

it('reading the same links again makes no new Claude call', async () => {
  const { rt } = await readBatch()
  expect(asked(rt, 'readPosting')).toBe(3)
  expect(asked(rt, 'assessFit')).toBe(3)
  await readAll()
  await waitFor(() => expect(cards('Batch summary')).toHaveLength(2))
  // The jobs are those saved, their questions answered and their fits read by this version: nothing is asked again.
  expect(cards('Questions for these jobs')).toHaveLength(1)
  expect(asked(rt, 'readPosting')).toBe(3)
  expect(asked(rt, 'assessFit')).toBe(3)
  const batch = cards('Batch summary').at(-1)!
  expect(within(batch).getByRole('heading', { name: '3 of 3 read as jobs' })).toBeTruthy()
})
