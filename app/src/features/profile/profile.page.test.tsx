import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Contact, EligibilityAnswer, Rec } from '../../model/types'
import { AT, aRecord, aSource, fakeRuntime, seededRepo } from '../../test/builders'
import { renderWithStore } from '../../test/render'
import { addPasted, byKind, region, setup } from '../../test/screens/profile'
import { ProfileScreen } from './index'

afterEach(cleanup)

const filter = (name: RegExp | string) =>
  within(screen.getByRole('group', { name: 'Show facts' })).getByRole('button', { name })

/** Profile over a store with these records, answers, direction and contacts. */
async function open(
  data: {
    records?: Rec[]
    answers?: EligibilityAnswer[]
    limits?: string
    contacts?: Contact[]
  } = {}
) {
  const rt = fakeRuntime()
  const repo = await seededRepo(rt, {
    records: data.records ?? [],
    sources: [aSource({ id: 'src_1', kind: 'resume', name: 'resume.pdf' })],
    meta: {
      ...(data.answers ? { eligibility: { answers: data.answers } } : {}),
      ...(data.limits !== undefined
        ? { direction: { wants: 'Product roles', limits: data.limits, skipped: false } }
        : {})
    }
  })
  for (const c of data.contacts ?? []) await repo.contacts.put(c)
  const view = renderWithStore({ rt, repo }, ({ repo, rt }) => <ProfileScreen repo={repo} rt={rt} />)
  await screen.findByRole('region', { name: 'Sources' })
  return view
}

describe('the page header (#166)', () => {
  it('counts the facts, confirmed and unconfirmed, leaving out rejected ones', async () => {
    await open({
      records: [
        aRecord('skill', { id: 'k1', name: 'SQL', review: 'confirmed' }),
        aRecord('skill', { id: 'k2', name: 'Python', review: 'unreviewed' }),
        aRecord('skill', { id: 'k3', name: 'Excel', review: 'unreviewed' }),
        aRecord('skill', { id: 'k4', name: 'Cobol', review: 'rejected' })
      ]
    })
    expect(await screen.findByText(/^3 facts · 1 confirmed · 2 need your OK\./)).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1, name: 'Profile' })).toBeTruthy()
  })
})

describe('the filter (#166)', () => {
  it('shows only unconfirmed facts, only confirmed ones, or the rejected list, and All again', async () => {
    setup()
    await addPasted()
    fireEvent.click(within(region('Skills')).getByRole('button', { name: /^SQL/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm SQL' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Confirm SQL' })).toBeNull())
    fireEvent.click(within(region('Skills')).getByRole('button', { name: /^Roadmapping/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Reject Roadmapping' }))
    await waitFor(() => expect(within(region('Skills')).queryByText('Roadmapping')).toBeNull())

    fireEvent.click(filter('Confirmed'))
    expect(filter('Confirmed').getAttribute('aria-pressed')).toBe('true')
    expect(within(region('Skills')).getByText('SQL', { selector: '.entry-title' })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Person' })).toBeNull()

    fireEvent.click(filter(/^Needs your OK \(\d+\)$/))
    expect(within(region('Skills')).queryByText('SQL', { selector: '.entry-title' })).toBeNull()
    expect(region('Person')).toBeTruthy()

    fireEvent.click(filter('Rejected (1)'))
    expect(within(region('Rejected (1)')).getByRole('button', { name: 'Bring back Roadmapping' })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Skills' })).toBeNull()

    fireEvent.click(filter('All'))
    expect(within(region('Skills')).getByText('SQL', { selector: '.entry-title' })).toBeTruthy()
  })

  it('keeps a fact confirmed under Unconfirmed in view until the filter changes, and says when nothing waits', async () => {
    await open({ records: [aRecord('skill', { id: 'k1', name: 'SQL', review: 'unreviewed' })] })
    fireEvent.click(filter('Needs your OK (1)'))
    fireEvent.click(within(region('Skills')).getByRole('button', { name: /^SQL/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm SQL' }))
    await waitFor(() => expect(filter('Needs your OK (0)')).toBeTruthy())
    expect(within(region('Skills')).getByText('SQL', { selector: '.entry-title' })).toBeTruthy()
    fireEvent.click(filter('All'))
    fireEvent.click(filter('Needs your OK (0)'))
    expect(screen.getByText('Nothing waiting')).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Skills' })).toBeNull()
  })

  it('goes back to All when the last rejected fact is brought back', async () => {
    await open({ records: [aRecord('skill', { id: 'k1', name: 'SQL', review: 'rejected' })] })
    fireEvent.click(filter('Rejected (1)'))
    fireEvent.click(screen.getByRole('button', { name: 'Bring back SQL' }))
    await waitFor(() => expect(within(region('Skills')).getByText('SQL', { selector: '.entry-title' })).toBeTruthy())
    expect(filter('All').getAttribute('aria-pressed')).toBe('true')
    expect(screen.queryByRole('button', { name: /^Rejected/ })).toBeNull()
  })
})

describe('group confirm (#166)', () => {
  it('confirms the group shown under Unconfirmed, only facts in their source words, with Undo', async () => {
    const { repo } = setup()
    await addPasted()
    fireEvent.click(filter(/^Needs your OK/))
    const skills = region('Skills')
    fireEvent.click(within(skills).getByRole('button', { name: /^Confirm all \d+$/ }))
    await waitFor(async () =>
      expect((await byKind(repo, 'skill')).every((r) => r.prov.review === 'confirmed')).toBe(true)
    )
    expect((await byKind(repo, 'education')).every((r) => r.prov.review === 'unreviewed')).toBe(true)
    // Still in view, marked confirmed, until the filter changes.
    expect(within(region('Skills')).getAllByText('Confirmed').length).toBeGreaterThan(0)
    fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await waitFor(async () =>
      expect((await byKind(repo, 'skill')).every((r) => r.prov.review === 'unreviewed')).toBe(true)
    )
  })

  it('lists each source with its facts and confirms everything from it', async () => {
    const { repo } = setup()
    await addPasted()
    const sources = region('Sources')
    expect(within(sources).getByText('Pasted resume')).toBeTruthy()
    expect(within(sources).getByText(/^Resume · \d+ facts · \d+ to confirm/)).toBeTruthy()
    fireEvent.click(within(sources).getByRole('button', { name: /^Confirm \d+ from this source$/ }))
    await waitFor(async () => expect((await repo.records.all()).every((r) => r.prov.review === 'confirmed')).toBe(true))
    expect(within(region('Sources')).getByText(/^Resume · \d+ facts · all confirmed/)).toBeTruthy()
  })
})

const work: EligibilityAnswer = {
  key: 'work-authorization',
  kind: 'work-authorization',
  asked: 'Must be authorized to work in the US',
  answer: 'yes',
  updatedAt: AT
}
const office: EligibilityAnswer = {
  key: 'onsite:3 days a week in the austin office',
  kind: 'onsite',
  asked: '3 days a week in the Austin office',
  answer: 'no',
  updatedAt: AT
}

describe('your answers · deal-breakers (#166)', () => {
  it('shows work authorisation, place, the lowest pay and years counted from dates', async () => {
    await open({
      answers: [work, office],
      limits: 'Nothing under $120k',
      records: [
        aRecord('position', {
          id: 'p1',
          organization: 'Northwind',
          title: 'Analyst',
          start: '2016-01',
          end: '2019-12'
        }),
        aRecord('position', { id: 'p2', organization: 'Initech', title: 'PM', start: '2020-01', end: '2023-12' }),
        aRecord('position', { id: 'p3', organization: 'Acme', title: 'Intern' })
      ]
    })
    const answers = await screen.findByRole('region', { name: 'Your answers · deal-breakers' })
    expect(within(answers).getByText('Work authorisation')).toBeTruthy()
    expect(within(answers).getByText('Must be authorized to work in the US')).toBeTruthy()
    expect(within(answers).getByText(/You said: Yes/)).toBeTruthy()
    expect(within(answers).getByText('Location and office days')).toBeTruthy()
    expect(within(answers).getByText(/You said: No/)).toBeTruthy()
    expect(within(answers).getByText('$120,000, from what you said you won’t accept')).toBeTruthy()
    expect(within(answers).getByTestId('years').textContent).toBe(
      '8 years, counted from the dates of your roles. 1 role has no dates, so it isn’t counted.'
    )
    // Years are counted by code: there is nothing to change.
    expect(within(answers).queryByRole('button', { name: /Years/ })).toBeNull()
  })

  it('says a deal-breaker no job has asked about is not answered yet', async () => {
    await open()
    const answers = await screen.findByRole('region', { name: 'Your answers · deal-breakers' })
    expect(within(answers).getAllByText('Not answered yet. The first job that asks will ask you.')).toHaveLength(2)
    expect(within(answers).getByText(/^Not given yet/)).toBeTruthy()
    expect(within(answers).getByText(/None of your roles has dates yet/)).toBeTruthy()
  })

  it('changes an answer, kept for every job, and forgets one', async () => {
    const { repo } = await open({ answers: [work, office] })
    const answers = await screen.findByRole('region', { name: 'Your answers · deal-breakers' })
    fireEvent.click(within(answers).getByRole('button', { name: `Change your answer: ${work.asked}` }))
    // An answer kept for every job is Yes or No; sponsorship is its own question now.
    expect(within(answers).queryByRole('button', { name: `With sponsorship: ${work.asked}` })).toBeNull()
    fireEvent.click(within(answers).getByRole('button', { name: `No: ${work.asked}` }))
    await waitFor(async () => expect((await repo.answers()).find((a) => a.key === work.key)?.answer).toBe('no'))
    expect((await within(answers).findAllByText(/You said: No/)).length).toBeGreaterThan(0)
    // "Yes, with adjustments" is for one job only, so it isn't offered for every job.
    fireEvent.click(within(answers).getByRole('button', { name: `Change your answer: ${office.asked}` }))
    expect(within(answers).queryByRole('button', { name: `Yes, with adjustments: ${office.asked}` })).toBeNull()
    fireEvent.click(within(answers).getByRole('button', { name: `Forget your answer: ${office.asked}` }))
    await waitFor(async () => expect((await repo.answers()).map((a) => a.key)).toEqual([work.key]))
  })

  it('changes the lowest pay in the words of what you won’t accept', async () => {
    const { repo } = await open({ limits: 'No more than 2 days in an office' })
    const answers = await screen.findByRole('region', { name: 'Your answers · deal-breakers' })
    fireEvent.click(within(answers).getByRole('button', { name: 'Change your answer: Lowest pay you’d take' }))
    const box = within(answers).getByLabelText('What you won’t accept (pay, location, hours)') as HTMLInputElement
    expect(box.value).toBe('No more than 2 days in an office')
    fireEvent.change(box, { target: { value: 'Nothing under £60k' } })
    fireEvent.click(within(answers).getByRole('button', { name: 'Save' }))
    expect(await within(answers).findByText('£60,000, from what you said you won’t accept')).toBeTruthy()
    expect(await repo.direction()).toMatchObject({ wants: 'Product roles', limits: 'Nothing under £60k' })
  })
})

const priya: Contact = {
  id: 'contact_1',
  name: 'Priya Shah',
  company: 'Acme',
  role: 'platform engineer',
  how: 'Introduced by Sam',
  quote: 'Sam put me in touch with Priya Shah, a platform engineer at Acme.',
  addedAt: AT,
  updatedAt: AT
}
const lee: Contact = {
  ...priya,
  id: 'contact_2',
  name: 'Lee Wong',
  company: 'Globex',
  quote: 'Lee Wong works at Globex.'
}

describe('contacts (#166)', () => {
  it('says CareerOS saves only the contacts you add, and has none until you do', async () => {
    await open()
    const contacts = await screen.findByRole('region', { name: 'Contacts' })
    expect(within(contacts).getByText(/CareerOS saves only contacts you add/)).toBeTruthy()
    expect(within(contacts).getByText(/^No contacts yet/)).toBeTruthy()
  })

  it('lists each contact with your words, and edits one', async () => {
    const { repo } = await open({ contacts: [priya] })
    const contacts = await screen.findByRole('region', { name: 'Contacts' })
    expect(within(contacts).getByText('Priya Shah · Acme')).toBeTruthy()
    expect(within(contacts).getByText('Introduced by Sam')).toBeTruthy()
    // The sentence a contact came from isn't shown or kept any more (#213); the private note is.
    expect(within(contacts).queryByText(`“${priya.quote}”`)).toBeNull()
    fireEvent.click(within(contacts).getByRole('button', { name: 'Edit Priya Shah' }))
    await waitFor(() => expect(document.activeElement).toBe(within(contacts).getByLabelText('Name')))
    fireEvent.change(within(contacts).getByLabelText('Company'), { target: { value: '' } })
    fireEvent.click(within(contacts).getByRole('button', { name: 'Save' }))
    expect((await within(contacts).findByRole('alert')).textContent).toBe('A contact needs a name and a company.')
    fireEvent.change(within(contacts).getByLabelText('Company'), { target: { value: 'Acme Corp' } })
    fireEvent.change(within(contacts).getByLabelText('How you know them'), { target: { value: '' } })
    fireEvent.click(within(contacts).getByRole('button', { name: 'Save' }))
    expect(await within(contacts).findByText('Priya Shah · Acme Corp')).toBeTruthy()
    const saved = await repo.contacts.get('contact_1')
    expect(saved).toMatchObject({ company: 'Acme Corp', role: 'platform engineer' })
    expect(saved).not.toHaveProperty('how')
    expect(saved).not.toHaveProperty('quote')
    await waitFor(() =>
      expect(document.activeElement).toBe(within(contacts).getByRole('button', { name: 'Edit Priya Shah' }))
    )
  })

  it('removes a contact, moves focus to the next, and puts it back with Undo', async () => {
    const { repo } = await open({ contacts: [priya, lee] })
    const contacts = await screen.findByRole('region', { name: 'Contacts' })
    // Listed by name: Lee, then Priya.
    fireEvent.click(within(contacts).getByRole('button', { name: 'Remove Lee Wong from your contacts' }))
    await waitFor(() => expect(within(contacts).queryByText('Lee Wong · Globex')).toBeNull())
    expect(await repo.contacts.get('contact_2')).toBeFalsy()
    await waitFor(() =>
      expect(document.activeElement).toBe(within(contacts).getByRole('button', { name: 'Edit Priya Shah' }))
    )
    expect(screen.getByText('Removed Lee Wong from your contacts')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(await within(contacts).findByText('Lee Wong · Globex')).toBeTruthy()
    expect(await repo.contacts.get('contact_2')).toMatchObject({ name: 'Lee Wong', quote: lee.quote })
  })
})
