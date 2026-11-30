import { cleanup, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Contact, Target } from '../../model/types'
import { AT, aTarget, fakeRuntime, seededRepo } from '../../test/builders'
import { renderWithStore } from '../../test/render'
import { ProfileScreen } from './index'

async function openProfile({ contacts, targets }: { contacts: Contact[]; targets: Target[] }) {
  const rt = fakeRuntime()
  const repo = await seededRepo(rt, { targets })
  for (const c of contacts) await repo.contacts.put(c)
  renderWithStore({ rt, repo }, ({ repo, rt }) => <ProfileScreen repo={repo} rt={rt} />)
  return screen.findByRole('region', { name: 'Contacts' })
}

afterEach(cleanup)

const priya: Contact = { id: 'contact_1', name: 'Priya Shah', company: 'Acme', addedAt: AT, updatedAt: AT }

// #307: Draft a note on a contact opens the conversation about a saved job at their company and drafts the referral ask.
describe('Draft a note on a contact', () => {
  it('with one job at their company, opens that job’s conversation to draft the referral ask', async () => {
    const contacts = await openProfile({ contacts: [priya], targets: [aTarget({ id: 'tgt_1', role: 'Engineer' })] })
    const link = await within(contacts).findByRole('link', {
      name: 'Draft a note to Priya Shah about the Engineer role at Acme'
    })
    expect(link.getAttribute('href')).toBe('#/c/new?job=tgt_1&then=referral')
    expect(link.textContent).toBe('Draft a note')
  })

  it('with several, picks the most recent one still to apply for', async () => {
    const contacts = await openProfile({
      contacts: [priya],
      targets: [
        aTarget({ id: 'tgt_old', role: 'Analyst', addedAt: '2026-10-01T00:00:00.000Z' }),
        aTarget({ id: 'tgt_new', role: 'Engineer', addedAt: '2026-11-02T00:00:00.000Z' }),
        aTarget({ id: 'tgt_applied', role: 'Lead', status: 'Applied', addedAt: '2026-11-20T00:00:00.000Z' }),
        aTarget({ id: 'tgt_other', company: 'Globex', addedAt: '2026-11-25T00:00:00.000Z' })
      ]
    })
    const link = await within(contacts).findByRole('link', { name: /^Draft a note to Priya Shah/ })
    expect(link.getAttribute('href')).toBe('#/c/new?job=tgt_new&then=referral')
  })

  it('with none, is off and says to add a job at their company', async () => {
    const contacts = await openProfile({ contacts: [priya], targets: [aTarget({ company: 'Globex' })] })
    const button = (await within(contacts).findByRole('button', { name: 'Draft a note' })) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    const why = within(contacts).getByText('Add a job at Acme to draft a note to Priya.')
    expect(button.getAttribute('aria-describedby')).toBe(why.id)
    expect(within(contacts).queryByRole('link', { name: /Draft a note/ })).toBeNull()
  })
})
