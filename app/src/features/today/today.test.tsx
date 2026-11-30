import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { seedActivity } from '../../model/migrations/activity'
import { createRepo } from '../../model/repo'
import type { Target } from '../../model/types'
import { localRuntime } from '../../runtime/local'
import { TodayScreen } from './index'

afterEach(cleanup)
const T = '2026-11-01T00:00:00.000Z'
const target = (id: string, over: Partial<Target> = {}): Target => ({
  id,
  sourceId: `src_${id}`,
  company: 'Acme',
  role: 'Product lead',
  requirements: [{ id: 'r', text: 'SQL', tier: 'core', quote: 'SQL' }],
  knockouts: [],
  tier: 3,
  tierSetBy: 'app',
  reason: '',
  nextStep: 'Read the fit',
  status: 'To apply',
  addedAt: T,
  ...over
})
const open = async (ts: Target[]) => {
  const repo = createRepo(localRuntime().store)
  for (const t of ts) await repo.targets.put(t)
  render(<TodayScreen repo={repo} />)
  return repo
}

it('has the heading Today and lists each action as a link to where it happens', async () => {
  const repo = await open([
    target('a'),
    target('b', { tier: 1, nextStep: 'Send the note', nextStepBy: 'person', company: 'Globex' })
  ])
  await repo.records.put({
    id: 'k1',
    kind: 'skill',
    name: 'SQL',
    updatedAt: T,
    prov: { sourceId: 's', quote: 'SQL', review: 'unreviewed' }
  })
  await repo.resumes.put({
    id: 'u',
    targetId: 'b',
    createdAt: T,
    lines: [{ id: 'l', section: 'skills', text: 'SQL', restsOn: ['k1'], needsConfirm: false }]
  })
  await repo.fitReads.put({ id: 'f', targetId: 'b', items: [], gaps: [], verdict: 'apply', reason: 'x', createdAt: T })
  cleanup()
  render(<TodayScreen repo={repo} />)
  expect(await screen.findByRole('heading', { level: 1, name: 'Today' })).toBeTruthy()
  const facts = await screen.findByRole('link', { name: 'Confirm 1 fact your resume for Globex relies on' })
  expect(facts.getAttribute('href')).toBe('#/profile')
  // A plain list: each job links to its screen, with its verdict and its one next step (#210).
  const jobs = within(screen.getByRole('list', { name: 'Your jobs, with their verdict and one next step' }))
  expect(jobs.getByText('Send the note')).toBeTruthy()
  // The verdict is the job's one verdict, from its latest read (#301).
  expect(jobs.getByText('Apply')).toBeTruthy()
  expect(jobs.getByText('Read the fit for Product lead at Acme')).toBeTruthy()
  expect(
    jobs
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'))
      .sort()
  ).toEqual(['#/targets/a', '#/targets/b'])
  // Each kind of step is in its own section now: the fact first, then the two job steps.
  const items = (name: string) => within(screen.getByRole('region', { name })).getAllByRole('listitem')
  expect(items('Facts to look at when you can')).toHaveLength(1)
  expect(items('Your jobs')).toHaveLength(2)
})

it('says nothing needs you when there are jobs and no actions', async () => {
  await open([target('a', { status: 'Rejected' })])
  expect(await screen.findByText('Nothing needs you right now.')).toBeTruthy()
})

it('points to adding a job when there are none', async () => {
  await open([])
  expect(await screen.findByText("Add a job you're aiming for")).toBeTruthy()
  expect(screen.getByRole('link', { name: /Add a job/ }).getAttribute('href')).toBe('#/targets')
})

it('never shows a count as a score', async () => {
  await open([target('a'), target('b'), target('c')])
  await screen.findAllByRole('list')
  expect(document.body.textContent).not.toMatch(/\d+\s*(%|of \d+|\/ ?\d+)/)
})

it('follows up from the stored dates, counting days from the person’s today', async () => {
  const repo = createRepo(localRuntime().store)
  await repo.targets.put(target('a', { status: 'Applied', statusSince: '2026-11-18', requirements: [] }))
  render(<TodayScreen repo={repo} today={() => new Date(2026, 10, 26, 23, 30)} />)
  const link = await screen.findByRole('link', { name: "Follow up with Acme if you haven't heard back" })
  expect(link.getAttribute('href')).toBe('#/targets/a')
})

it('keeps an Offer on Today with its deadline, and drops an accepted job', async () => {
  const repo = createRepo(localRuntime().store)
  await repo.targets.put(target('a', { status: 'Offer', dueOn: '2026-11-29' }))
  await repo.targets.put(target('b', { status: 'Accepted', company: 'Globex' }))
  render(<TodayScreen repo={repo} today={() => new Date(2026, 10, 26, 9)} />)
  expect(await screen.findByRole('link', { name: 'Decide on the offer from Acme by the date they gave' })).toBeTruthy()
  expect(within(screen.getByRole('list', { name: 'Coming up' })).getAllByRole('listitem')).toHaveLength(1)
})

describe('calm Today (#210)', () => {
  it('shows a no as a quiet line, never a task', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.targets.put(target('a', { status: 'Rejected', statusSince: '2026-11-25' }))
    await repo.targets.put(target('b', { company: 'Globex' }))
    render(<TodayScreen repo={repo} today={() => new Date(2026, 10, 26, 9)} />)
    const line = await screen.findByText('Acme said no this time.')
    expect(line.closest('li')).toBeNull()
    expect(line.className).toBe('hint')
  })

  it('counts what was done only above zero, with no streak, and can hide it', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.targets.put(target('a', { status: 'Recruiter screen' }))
    // Stored as a 1.x profile would be: the upgrade's seed step gives the log what is true now.
    await seedActivity(repo)
    render(<TodayScreen repo={repo} today={() => new Date(2026, 10, 26, 9)} />)
    const done = await screen.findByRole('region', { name: 'Done so far' })
    expect(
      within(done)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual(['Applied to 1 job', '1 reply', '1 screen booked'])
    expect(done.textContent).not.toMatch(/streak|in a row/i)
    fireEvent.click(within(done).getByRole('button', { name: 'Hide this' }))
    expect(await screen.findByRole('button', { name: 'Show what you’ve done' })).toBeTruthy()
    expect((await repo.prefs()).hideDone).toBe(true)
  })

  it('keeps an optional runway month, and refuses one not written as YYYY-MM', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.targets.put(target('a'))
    render(<TodayScreen repo={repo} today={() => new Date(2026, 10, 26, 9)} />)
    const done = await screen.findByRole('region', { name: 'Done so far' })
    fireEvent.change(within(done).getByLabelText('Runway (optional)'), { target: { value: 'March' } })
    fireEvent.click(within(done).getByRole('button', { name: 'Save' }))
    expect(await within(done).findByText('Write the month as YYYY-MM.')).toBeTruthy()
    fireEvent.change(within(done).getByLabelText('Runway (optional)'), { target: { value: '2027-03' } })
    fireEvent.click(within(done).getByRole('button', { name: 'Save' }))
    expect(await within(done).findByText('You planned for this search to run to 2027-03.')).toBeTruthy()
  })
})

it('offers a follow-up for a note copied five or more days ago, while the job is still to apply for (#210)', async () => {
  const repo = createRepo(localRuntime().store)
  await repo.targets.put(target('a'))
  await repo.drafts.put({
    id: 'draft_1',
    kind: 'who',
    targetId: 'a',
    facts: [],
    leftOut: [],
    copiedOn: '2026-11-18',
    madeIn: { id: 'c1', title: 'Acme' },
    createdAt: '2026-11-18T00:00:00.000Z',
    updatedAt: '2026-11-18T00:00:00.000Z'
  })
  await repo.chats.save({
    id: 'c1',
    title: 'Acme',
    titleBy: 'app',
    topic: { kind: 'job', targetId: 'a' },
    coach: 'career',
    createdAt: '2026-11-18T00:00:00.000Z',
    updatedAt: '2026-11-18T00:00:00.000Z',
    messages: [
      {
        id: 'm1',
        at: '2026-11-18T00:00:00.000Z',
        from: 'coach',
        coach: 'career',
        blocks: [{ kind: 'card', card: { type: 'draft', draftId: 'draft_1' } }]
      }
    ]
  })
  // Stored as a 1.x profile would be: the upgrade's seed step gives the log what is true now.
  await seedActivity(repo)
  render(<TodayScreen repo={repo} today={() => new Date(2026, 10, 26, 9)} />)
  const link = await screen.findByRole('link', {
    name: "Follow up on the note you sent about Acme, if you haven't heard back"
  })
  expect(link.getAttribute('href')).toBe('#/c/c1')
  expect(within(screen.getByRole('region', { name: 'Done so far' })).getByText('1 draft copied')).toBeTruthy()
})

it('a copied note from a deleted conversation opens the job’s own conversation', async () => {
  const repo = createRepo(localRuntime().store)
  await repo.targets.put(target('a'))
  await repo.drafts.put({
    id: 'draft_1',
    kind: 'who',
    targetId: 'a',
    facts: [],
    leftOut: [],
    copiedOn: '2026-11-18',
    madeIn: { id: 'gone', title: 'Acme' },
    createdAt: '2026-11-18T00:00:00.000Z',
    updatedAt: '2026-11-18T00:00:00.000Z'
  })
  render(<TodayScreen repo={repo} today={() => new Date(2026, 10, 26, 9)} />)
  const link = await screen.findByRole('link', {
    name: "Follow up on the note you sent about Acme, if you haven't heard back"
  })
  expect(link.getAttribute('href')).toBe('#/c/new?job=a')
})

it('still counts a removed job as applied, from the activity log', async () => {
  const repo = createRepo(localRuntime().store)
  await repo.targets.put(target('a', { status: 'Applied' }))
  await repo.targets.put(target('b', { company: 'Globex' }))
  await seedActivity(repo)
  await repo.targets.remove('a')
  render(<TodayScreen repo={repo} today={() => new Date(2026, 10, 26, 9)} />)
  const done = await screen.findByRole('region', { name: 'Done so far' })
  expect(within(done).getByText('Applied to 1 job')).toBeTruthy()
})
