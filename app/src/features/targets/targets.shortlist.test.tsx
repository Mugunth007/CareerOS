// This week's shortlist at the top of Jobs (#303): its groups, each job's link and next step, the skip line once, and
// the fixed line when nothing is read yet.
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { App } from '../../App'
import type { FitRead, Target, Verdict } from '../../model/types'
import { aTarget, fakeRuntime, seededRepo, type StoreData } from '../../test/builders'

const LINE = "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you."
const job = (id: string, company: string, tier: Target['tier']): Target =>
  aTarget({ id, company, role: 'PM', location: 'Remote', tier })
const read = (targetId: string, verdict: Verdict, createdAt: string): FitRead => ({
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

async function openJobs(data: StoreData) {
  const rt = fakeRuntime()
  await seededRepo(rt, data)
  location.hash = '#/targets'
  render(<App boot={() => Promise.resolve(rt)} />)
  return screen.findByRole('region', { name: 'This week’s shortlist' })
}
const items = (section: HTMLElement, group: string) =>
  within(within(section).getByRole('list', { name: group }))
    .getAllByRole('link')
    .map((a) => a.textContent)

it('shows the shortlist at the top of Jobs: three this week by tier, the rest after, and Skips with the line once', async () => {
  const jobs = [
    job('t1', 'Acme', 2),
    job('t2', 'Globex', 1),
    job('t3', 'Initech', 1),
    job('t4', 'Umbrella', 3),
    job('t5', 'Hooli', 1),
    job('t6', 'Stark', 1)
  ]
  const section = await openJobs({
    targets: [...jobs, aTarget({ id: 't7', company: 'Closed Co', role: 'PM', tier: 1, status: 'Applied' })],
    fitReads: [
      read('t1', 'apply', '2026-11-05'),
      read('t2', 'apply', '2026-11-01'),
      read('t3', 'apply-with-referral', '2026-11-09'),
      read('t4', 'apply', '2026-11-20'),
      read('t5', 'skip', '2026-11-01'),
      read('t6', 'skip', '2026-11-02'),
      read('t7', 'apply', '2026-11-20')
    ]
  })
  expect(
    within(section)
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
  ).toEqual(['This week', 'After that', 'Skip these'])
  expect(items(section, 'This week')).toEqual(['Initech · PM', 'Globex · PM', 'Acme · PM'])
  expect(items(section, 'After that')).toEqual(['Umbrella · PM'])
  expect(items(section, 'Skip these')).toEqual(['Stark · PM', 'Hooli · PM'])
  // A job already applied for is not on it.
  expect(within(section).queryByText('Closed Co · PM')).toBeNull()
  // Each job links to its page, with its one next step, and no score or rank number.
  expect(within(section).getByRole('link', { name: 'Initech · PM' }).getAttribute('href')).toBe('#/targets/t3')
  expect(within(section).getAllByText(/^Next step: /).length).toBe(6)
  expect(within(section).getAllByText(LINE)).toHaveLength(1)
  expect(section.textContent).not.toMatch(/%|score|#\d/i)
})

it('with nothing read yet, says the shortlist comes from fit reads', async () => {
  const section = await openJobs({ targets: [job('t1', 'Acme', 1)] })
  expect(
    within(section).getByText('The shortlist comes from fit reads. Read the fit of a job you want, and it shows here.')
  ).toBeTruthy()
  expect(within(section).queryByRole('list')).toBeNull()
})
