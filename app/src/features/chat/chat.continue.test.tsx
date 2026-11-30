// A batch of pasted links that stopped partway when the page closed (#286, docs/specs/chat.md, "Continue"): after a
// reload its conversation shows the Continue card, and Continue reads only the jobs not read yet.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import posting from '../../../fixtures/ai/readPosting.acme.json'
import { App } from '../../App'
import type { Conversation, EligibilityAnswer, Run } from '../../model/types'
import { AT, aConversation, fakeRuntime, seededRepo } from '../../test/builders'
import answer from '../../../fixtures/ai/assessFit.acme.json'
import { RECORDS, REQUIREMENTS, TARGET } from '../../test/fixtures/fitFixtures'

const POSTING = readFileSync(join(__dirname, '../../../fixtures/postings/acme-senior-pm.txt'), 'utf8')
const ACME_URL = 'https://boards.acme.example.test/jobs/4012'
const GLOBEX_URL = 'https://jobs.globex.example.test/88'
const GONE_URL = 'https://nowhere.example.test/1'
/** The Acme job's work and place questions, answered. */
const OTHERS: EligibilityAnswer[] = [
  { key: 'work-authorization', kind: 'work-authorization', asked: REQUIREMENTS[0].text, answer: 'yes', updatedAt: AT },
  {
    key: 'location:chicago, il (hybrid, 2 days in office)',
    kind: 'location',
    asked: 'Chicago',
    answer: 'yes',
    updatedAt: AT
  }
]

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

const CONV: Conversation = aConversation({
  id: 'conv_batch',
  title: 'Pasted links',
  messages: [
    {
      id: 'msg_paste',
      at: AT,
      from: 'person',
      blocks: [{ kind: 'pasted', as: 'link', text: `${ACME_URL}\n${GLOBEX_URL}\n${GONE_URL}` }]
    },
    {
      id: 'msg_acme',
      at: AT,
      from: 'coach',
      coach: 'career',
      blocks: [{ kind: 'card', card: { type: 'job', targetId: TARGET.id } }]
    }
  ]
})
/** The run as the closed page left it: the first job read, the second being read, its heartbeat long gone. */
const RUN: Run = {
  id: 'run_batch',
  workflow: 'readJobs',
  version: 2,
  status: 'running',
  steps: [
    { key: 'a:readPosting@1', status: 'done', input: { url: ACME_URL }, resultIds: [TARGET.id] },
    { key: 'b:readPosting@1', status: 'running', input: { url: GLOBEX_URL }, resultIds: [] },
    { key: 'c:readPosting@1', status: 'pending', input: { url: GONE_URL }, resultIds: [] },
    { key: 'batch:dealBreakers@1', status: 'pending', resultIds: [] },
    { key: 'batch:questions@1', status: 'pending', resultIds: [] },
    { key: 'a:assessFit@1', status: 'pending', resultIds: [] },
    { key: 'b:assessFit@1', status: 'pending', resultIds: [] },
    { key: 'c:assessFit@1', status: 'pending', resultIds: [] }
  ],
  done: 1,
  total: 8,
  conversationId: CONV.id,
  lock: { tab: 'tab_closed', heartbeatAt: AT },
  createdAt: AT,
  updatedAt: AT
}

beforeEach(() => {
  location.hash = ''
  window.innerWidth = 1280
})
afterEach(cleanup)

const log = () => screen.getByRole('log', { name: 'Conversation' })
const cards = (kind: string) =>
  within(log())
    .queryAllByText(kind, { selector: '.ui-card-kind' })
    .map((k) => k.closest('.ui-card') as HTMLElement)

it('shows a Continue card after a reload partway through a batch, and Continue reads only the rest', async () => {
  location.hash = `#/c/${CONV.id}`
  const rt = fakeRuntime({
    ai: { readPosting: () => JSON.parse(JSON.stringify(posting)) },
    pages: { [ACME_URL]: POSTING, [GLOBEX_URL]: POSTING }
  })
  const repo = await seededRepo(rt, {
    records: RECORDS,
    targets: [{ ...TARGET, url: ACME_URL }],
    conversations: [CONV]
  })
  await repo.runs.put(RUN)
  render(<App boot={() => Promise.resolve(rt)} />)

  const run = await waitFor(() => {
    const c = cards('Jobs to read').at(-1)
    if (!c) throw new Error('No Continue card yet')
    return c
  })
  expect(within(run).getByText('Reading these jobs stopped partway. 1 of 3 is done.')).toBeTruthy()
  expect(within(run).getByRole('button', { name: 'Leave it' })).toBeTruthy()
  expect(cards('Job')).toHaveLength(1)

  fireEvent.click(within(run).getByRole('button', { name: 'Continue' }))
  // The questions are asked once the jobs are read; Continue again goes on without them.
  await waitFor(() => {
    if (!cards('Questions for these jobs').length) throw new Error('No questions yet')
  })
  fireEvent.click(within(cards('Jobs to read').at(-1)!).getByRole('button', { name: 'Continue' }))
  const batch = await waitFor(() => {
    const c = cards('Batch summary').at(-1)
    if (!c) throw new Error('No Batch summary yet')
    return c
  })
  // The first job isn't read again; the second is its own Job card, and the third says why it couldn't be read.
  expect(cards('Job')).toHaveLength(2)
  expect(rt.asked.readPosting).toHaveLength(1)
  expect(within(batch).getByRole('heading', { name: '2 of 3 read as jobs' })).toBeTruthy()
  expect(within(batch).getByText('1 couldn’t be read; the reason is above.')).toBeTruthy()
  // The card, drawn live from the run, says it finished and offers nothing more.
  expect(within(run).getByText('Finished. 2 of 3 read.')).toBeTruthy()
  expect(within(run).queryByRole('button', { name: 'Continue' })).toBeNull()
  expect((await repo.runs.get(RUN.id))?.status).toBe('done')
})

it('Leave it ends the run where it stopped, keeping the job it read', async () => {
  location.hash = `#/c/${CONV.id}`
  const rt = fakeRuntime({ pages: {} })
  const repo = await seededRepo(rt, {
    records: RECORDS,
    targets: [{ ...TARGET, url: ACME_URL }],
    conversations: [CONV]
  })
  await repo.runs.put(RUN)
  render(<App boot={() => Promise.resolve(rt)} />)
  const leave = await screen.findByRole('button', { name: 'Leave it' })
  fireEvent.click(leave)
  expect(await screen.findByText('Left as it was. 1 of 3 read.')).toBeTruthy()
  expect((await repo.runs.get(RUN.id))?.status).toBe('stopped')
  expect(await repo.targets.get(TARGET.id)).toBeTruthy()
})

it('after a reload while the batch waits on its questions, the last answer reads the fits', async () => {
  location.hash = `#/c/${CONV.id}`
  const rt = fakeRuntime({ ai: { readPosting: () => JSON.parse(JSON.stringify(posting)), assessFit: fitAnswer } })
  const ask: Conversation['messages'][number] = {
    id: 'msg_ask',
    at: AT,
    from: 'coach',
    coach: 'career',
    blocks: [
      {
        kind: 'card',
        card: {
          type: 'questions',
          targetId: TARGET.id,
          targetIds: [TARGET.id],
          items: [{ check: 'sponsor', key: 'sponsorship' }]
        }
      },
      { kind: 'card', card: { type: 'run', runId: RUN.id } }
    ]
  }
  const repo = await seededRepo(rt, {
    records: RECORDS,
    targets: [{ ...TARGET, url: ACME_URL }],
    conversations: [{ ...CONV, messages: [...CONV.messages, ask] }]
  })
  // Everything else this job asks is answered; only sponsorship is left.
  for (const a of OTHERS) await repo.setAnswer(a)
  const waiting: Run = {
    ...RUN,
    status: 'waiting',
    steps: RUN.steps.map((s) =>
      s.key.startsWith('a:') && s.key.endsWith('readPosting@1')
        ? s
        : s.key.endsWith('readPosting@1')
          ? { ...s, status: 'failed', error: 'not-read' }
          : s.key === 'batch:dealBreakers@1'
            ? { ...s, status: 'done' }
            : s
    ),
    lock: undefined
  }
  await repo.runs.put(waiting)
  render(<App boot={() => Promise.resolve(rt)} />)
  const questions = await waitFor(() => {
    const c = cards('Questions for these jobs').at(-1)
    if (!c) throw new Error('No questions yet')
    return c
  })
  expect(within(cards('Jobs to read').at(-1)!).getByText(/^Waiting on your answers above/)).toBeTruthy()
  fireEvent.click(within(questions).getByRole('button', { name: /^No: / }))
  await waitFor(() => {
    if (!cards('Batch summary').length) throw new Error('No Batch summary yet')
  })
  expect(rt.asked.readPosting).toHaveLength(0)
  expect(rt.asked.assessFit).toHaveLength(1)
  expect((await repo.runs.get(RUN.id))?.status).toBe('done')
})
