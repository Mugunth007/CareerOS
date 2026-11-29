import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { byKind, region, setup } from '../../test/screens/profile'

afterEach(cleanup)

// Design 14 (#202): a credential's status and region, and the other spellings of a name (PRD 6.5).

async function addCredential(status?: string) {
  fireEvent.click(await screen.findByRole('button', { name: 'Add by hand' }))
  fireEvent.change(screen.getByLabelText('Kind'), { target: { value: 'Credential' } })
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'RN' } })
  fireEvent.change(screen.getByLabelText('Issuer'), { target: { value: 'Texas Board of Nursing' } })
  fireEvent.change(screen.getByLabelText(/Where it holds/), { target: { value: 'Texas' } })
  if (status) fireEvent.change(screen.getByLabelText('Status'), { target: { value: status } })
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
  return within(await screen.findByRole('region', { name: 'Credentials' }))
}

describe('a credential', () => {
  it('keeps the exact words, the region and the status the person picked', async () => {
    const { repo } = setup()
    const creds = await addCredential('In progress')
    expect(await creds.findByText('RN')).toBeTruthy()
    expect(creds.getByText('In progress')).toBeTruthy()
    expect(creds.getByText('Texas')).toBeTruthy()
    const [rec] = await byKind(repo, 'credential')
    expect(rec).toMatchObject({ name: 'RN', region: 'Texas', status: 'in-progress' })
  })
  it('says when no status is set, so it is never read as held', async () => {
    setup()
    const creds = await addCredential()
    expect(await creds.findByText('Status not set')).toBeTruthy()
  })
})

describe('other spellings', () => {
  it('adds and removes a spelling, refuses the name itself and a repeat, and keeps them through an edit', async () => {
    const { repo } = setup()
    await addCredential('Active')
    fireEvent.click(within(region('Credentials')).getByRole('button', { name: /^RN/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Other spellings of RN' }))
    const box = screen.getByLabelText('Another spelling')
    fireEvent.change(box, { target: { value: 'rn' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'That is already how this name is written.')
    fireEvent.change(box, { target: { value: 'Registered Nurse' } })
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(await screen.findByText('Also written as Registered Nurse')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Another spelling'), { target: { value: 'registered nurse' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByText('That spelling is already in the list.', { selector: '[role=alert]' })).toBeTruthy()
    expect(((await byKind(repo, 'credential'))[0] as { aliases?: string[] }).aliases).toEqual(['Registered Nurse'])

    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    fireEvent.click(screen.getByRole('button', { name: 'Edit RN' }))
    fireEvent.change(screen.getByLabelText('Issuer'), { target: { value: 'Texas BON' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Texas BON')).toBeTruthy()
    expect(((await byKind(repo, 'credential'))[0] as { aliases?: string[] }).aliases).toEqual(['Registered Nurse'])

    fireEvent.click(screen.getByRole('button', { name: 'Other spellings of RN' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove the spelling Registered Nurse' }))
    await screen.findByLabelText('Another spelling')
    await new Promise((r) => setTimeout(r, 0))
    expect(((await byKind(repo, 'credential'))[0] as { aliases?: string[] }).aliases).toBeUndefined()
  })
})
