// Jobs on the 2.0 layout (docs/specs/targets.md, #167): a card per job with its verdict, questions, step, applied day
// and contact; the summary; the filter by verdict; and the way into each job's conversation.
import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { FitRead } from '../../model/types'
import { AT } from '../../test/builders'
import { seed, setup } from '../../test/screens/targets'

afterEach(cleanup)

const WORK = {
  id: 'req_work',
  text: 'Legally authorized to work in the United States',
  tier: 'gate' as const,
  quote: 'q'
}
const fit = (targetId: string, verdict: FitRead['verdict']): FitRead => ({
  id: `fit_${targetId}`,
  targetId,
  items: [],
  gaps: [],
  verdict,
  reason: 'r',
  createdAt: AT
})

async function five() {
  const view = setup()
  const { repo } = view
  await repo.fitReads.put(fit('tgt_0', 'apply'))
  await repo.fitReads.put(fit('tgt_1', 'skip'))
  await repo.fitReads.put(fit('tgt_4', 'apply-with-referral'))
  await repo.contacts.put({
    id: 'contact_priya',
    name: 'Priya Shah',
    company: 'Northwind Inc',
    quote: 'Priya Shah works at Northwind',
    addedAt: AT,
    updatedAt: AT
  })
  await seed(repo, [
    { company: 'Acme', role: 'PM', location: 'Remote' },
    { company: 'Globex', role: 'GPM' },
    { company: 'Initech', role: 'Lead', requirements: [WORK] },
    { company: 'Fabrikam', role: 'Staff PM' },
    { company: 'Northwind', role: 'Head of Product', status: 'Applied', statusSince: '2026-11-18' }
  ])
  await screen.findAllByText('Acme · PM')
  return view
}
const card = (title: string) =>
  screen.getByText(title, { selector: '.job .entry-title' }).closest('.job') as HTMLElement

describe('a card per job', () => {
  it('sums up the jobs in the header: how many, and how many to apply to and to skip', async () => {
    await five()
    // Northwind is applied to already, so it is not counted as one to apply to.
    expect(screen.getByText('5 jobs · 1 to apply · 1 to skip')).toBeTruthy()
  })

  it('shows the verdict in words, a question waiting, or that it is not read yet', async () => {
    await five()
    expect(within(card('Acme · PM')).getByText('Apply')).toBeTruthy()
    expect(within(card('Globex · GPM')).getByText('Skip this one')).toBeTruthy()
    expect(within(card('Initech · Lead')).getByText('2 questions for you')).toBeTruthy()
    expect(within(card('Initech · Lead')).queryByText('Not read yet')).toBeNull()
    expect(within(card('Fabrikam · Staff PM')).getByText('Not read yet')).toBeTruthy()
    expect(within(card('Northwind · Head of Product')).getByText('Apply, with a referral')).toBeTruthy()
  })

  it('keeps a skip neutral, and says the skip line once the card is opened', async () => {
    await five()
    const skip = within(card('Globex · GPM')).getByText('Skip this one')
    expect(skip.className).toContain('neutral')
    expect(within(card('Globex · GPM')).queryByText(/A skip means/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Globex · GPM' }))
    expect(within(card('Globex · GPM')).getByText(/A skip means this posting asks for things/)).toBeTruthy()
  })

  it('shows the place, the next step, the day applied and the contact at the company', async () => {
    await five()
    expect(within(card('Acme · PM')).getByText('Remote')).toBeTruthy()
    expect(within(card('Acme · PM')).getByText('Next step: Ask who you know at Acme, then apply')).toBeTruthy()
    const nw = within(card('Northwind · Head of Product'))
    expect(nw.getByText('Applied on 2026-11-18')).toBeTruthy()
    expect(nw.getByText('Contact: Priya Shah')).toBeTruthy()
  })

  it('opens the job conversation from "Talk about this job", and the job screen from Open', async () => {
    await five()
    const c = within(card('Acme · PM'))
    expect(c.getByRole('link', { name: 'Talk about this job: Acme · PM' }).getAttribute('href')).toBe(
      '#/c/new?job=tgt_0'
    )
    expect(c.getByRole('link', { name: 'Open Acme · PM' }).getAttribute('href')).toBe('#/targets/tgt_0')
  })

  it('says it can also be pasted into a conversation, by the add form', async () => {
    setup()
    expect(await screen.findByText(/You can also paste a link or a posting into a conversation/)).toBeTruthy()
  })
})

describe('the filter by verdict', () => {
  const shown = () => [...document.querySelectorAll('.job .entry-title')].map((e) => e.textContent)

  it('counts each verdict, shows one at a time, and All shows every job again', async () => {
    await five()
    const filter = screen.getByRole('group', { name: 'Show jobs' })
    expect(
      within(filter)
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['All', 'Apply (1)', 'Apply with a referral (1)', 'Skip (1)', 'No verdict yet (2)'])
    expect(within(filter).getByRole('button', { name: 'All' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(within(filter).getByRole('button', { name: 'Skip (1)' }))
    expect(shown()).toEqual(['Globex · GPM'])
    fireEvent.click(within(filter).getByRole('button', { name: 'No verdict yet (2)' }))
    expect(shown().sort()).toEqual(['Fabrikam · Staff PM', 'Initech · Lead'])
    fireEvent.click(within(filter).getByRole('button', { name: 'All' }))
    expect(shown()).toHaveLength(5)
  })

  it('says when no job has that verdict', async () => {
    const { repo } = setup()
    await seed(repo, [{ company: 'Acme', role: 'PM' }])
    fireEvent.click(await screen.findByRole('button', { name: 'Skip (0)' }))
    expect(screen.getByText('No jobs here')).toBeTruthy()
    expect(shown()).toEqual([])
  })
})
