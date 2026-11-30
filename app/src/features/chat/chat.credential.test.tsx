// The Credential card and the licence and clearance rows of the Fit read card (PRD 6.5, 9.9; #297).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { FitRead, Message, Rec } from '../../model/types'
import { AT, aConversation, aRecord, aTarget } from '../../test/builders'
import { chatLog, openChat } from '../../test/screens/chat'

afterEach(cleanup)

const coach = (id: string, blocks: Message['blocks']): Message => ({
  id,
  at: AT,
  from: 'coach',
  coach: 'career',
  blocks
})
const lastCard = (kind: string) => {
  const c = within(chatLog())
    .queryAllByText(kind, { selector: '.ui-card-kind' })
    .map((k) => k.closest('.ui-card') as HTMLElement)
    .at(-1)
  if (!c) throw new Error(`No ${kind} card yet`)
  return c
}
const withCard = (rec: Rec) =>
  aConversation({
    id: 'conv_c',
    messages: [coach('m1', [{ kind: 'card', card: { type: 'credential', recordId: rec.id } }])]
  })

describe('Add a credential, in the conversation', () => {
  it('saves a typed record in the person’s exact words, then shows it as a Credential card', async () => {
    const conv = aConversation({
      id: 'conv_c',
      messages: [coach('m1', [{ kind: 'replies', options: ['add-credential'] }])]
    })
    const { repo } = await openChat({ id: 'conv_c', data: { conversations: [conv] } })
    fireEvent.click(await within(chatLog()).findByRole('button', { name: 'Add a credential' }))
    const form = await within(chatLog()).findByRole('form', { name: 'The credential' })
    // Nothing saves without a name.
    fireEvent.click(within(form).getByRole('button', { name: 'Save credential' }))
    expect(await within(form).findByRole('alert')).toBeTruthy()
    fireEvent.change(within(form).getByLabelText('Name, exactly as written'), { target: { value: 'RN' } })
    fireEvent.change(within(form).getByLabelText('Type'), { target: { value: 'Licence' } })
    fireEvent.change(within(form).getByLabelText('Issuer'), { target: { value: 'Texas Board of Nursing' } })
    fireEvent.change(within(form).getByLabelText('Status'), { target: { value: 'In progress' } })
    fireEvent.click(within(form).getByRole('button', { name: 'Save credential' }))
    await waitFor(() => expect(within(lastCard('Credential')).getByRole('heading', { name: 'RN' })).toBeTruthy())
    const [rec] = (await repo.records.all()).filter((r) => r.kind === 'credential')
    expect(rec).toMatchObject({
      kind: 'credential',
      name: 'RN',
      type: 'licence',
      issuer: 'Texas Board of Nursing',
      status: 'in-progress',
      prov: { quote: 'RN', review: 'confirmed' }
    })
    const card = lastCard('Credential')
    expect(card.textContent).toContain('In progress')
    // Typed by the person, so it needs no OK.
    expect(within(card).queryByRole('button', { name: 'Confirm RN' })).toBeNull()
    expect(within(card).getByRole('button', { name: 'Edit RN in Details' })).toBeTruthy()
  })

  it('closes unsaved on Cancel', async () => {
    const conv = aConversation({
      id: 'conv_c',
      messages: [coach('m1', [{ kind: 'card', card: { type: 'credential' } }])]
    })
    const { repo } = await openChat({ id: 'conv_c', data: { conversations: [conv] } })
    fireEvent.click(await within(chatLog()).findByRole('button', { name: 'Cancel' }))
    expect(await within(chatLog()).findByText(/No credential added/)).toBeTruthy()
    expect(await repo.records.all()).toEqual([])
  })
})

describe('the Credential card, drawn live from its record', () => {
  const pmp = aRecord('credential', { id: 'rec_pmp', name: 'PMP', issuer: 'PMI', review: 'unreviewed' })

  it('Confirm while it needs the person’s OK; the status shows as not set', async () => {
    const { repo } = await openChat({ id: 'conv_c', data: { records: [pmp], conversations: [withCard(pmp)] } })
    const card = await waitFor(() => lastCard('Credential'))
    expect(card.textContent).toContain('Status not set')
    expect(card.textContent).toContain('Needs your OK')
    fireEvent.click(within(card).getByRole('button', { name: 'Confirm PMP' }))
    await waitFor(async () => expect((await repo.records.get('rec_pmp'))?.prov.review).toBe('confirmed'))
    await waitFor(() =>
      expect(within(lastCard('Credential')).queryByRole('button', { name: 'Confirm PMP' })).toBeNull()
    )
  })

  it('Edit opens Details', async () => {
    const { opened } = await openChat({ id: 'conv_c', data: { records: [pmp], conversations: [withCard(pmp)] } })
    fireEvent.click(
      within(await waitFor(() => lastCard('Credential'))).getByRole('button', { name: 'Edit PMP in Details' })
    )
    expect(opened).toContainEqual({ kind: 'fact', id: 'rec_pmp' })
  })

  it('Remove, then Undo puts it back as it was', async () => {
    const { repo } = await openChat({ id: 'conv_c', data: { records: [pmp], conversations: [withCard(pmp)] } })
    fireEvent.click(within(await waitFor(() => lastCard('Credential'))).getByRole('button', { name: 'Remove PMP' }))
    expect(await within(chatLog()).findByText('PMP is removed from your profile.')).toBeTruthy()
    expect((await repo.records.get('rec_pmp'))?.prov.review).toBe('rejected')
    fireEvent.click(within(lastCard('Credential')).getByRole('button', { name: 'Undo removing PMP' }))
    await waitFor(() => expect(within(lastCard('Credential')).getByRole('heading', { name: 'PMP' })).toBeTruthy())
    expect((await repo.records.get('rec_pmp'))?.prov.review).toBe('unreviewed')
  })
})

describe('the Fit read card: a licence or clearance must-have, by its credential', () => {
  const target = aTarget({
    id: 'tgt_c',
    company: 'Initech',
    role: 'Analyst',
    requirements: [
      { id: 'req_sc', text: 'Active Secret clearance', tier: 'gate', quote: 'Active Secret clearance' },
      { id: 'req_rn', text: 'RN licence', tier: 'gate', quote: 'RN licence' }
    ]
  })
  const fit = (items: FitRead['items']): FitRead => ({
    id: 'fit_c',
    targetId: 'tgt_c',
    createdAt: AT,
    items,
    gaps: [],
    verdict: 'apply',
    reason: 'This looks worth applying to.'
  })
  const sc = aRecord('credential', { id: 'rec_sc', name: 'Secret', type: 'clearance', status: 'active' })
  const rn = aRecord('credential', { id: 'rec_rn', name: 'RN', status: 'lapsed' })
  const open = (records: Rec[], f: FitRead) =>
    openChat({
      id: 'conv_f',
      data: {
        records,
        targets: [target],
        fitReads: [f],
        conversations: [
          aConversation({
            id: 'conv_f',
            messages: [coach('m1', [{ kind: 'card', card: { type: 'fit', targetId: 'tgt_c' } }])]
          })
        ]
      }
    })
  const rowOf = (card: HTMLElement, text: string) =>
    within(within(card).getByRole('region', { name: 'Licences and clearances' }))
      .getByText(text)
      .closest('.ui-row') as HTMLElement

  it('shows the clearance as Met with its credential’s chip, and a lapsed licence as Not met with why', async () => {
    await open(
      [sc, rn],
      fit([
        { requirementId: 'req_sc', result: 'met', recordIds: ['rec_sc'], note: '' },
        { requirementId: 'req_rn', result: 'new', recordIds: ['rec_rn'], note: 'Your RN is lapsed.' }
      ])
    )
    const card = await waitFor(() => lastCard('Fit read'))
    const clearance = rowOf(card, 'Active Secret clearance')
    expect(clearance.textContent).toContain('Met')
    expect(within(clearance).getByRole('button', { name: /Secret/ })).toBeTruthy()
    const licence = rowOf(card, 'RN licence')
    expect(licence.textContent).toContain('Not met')
    expect(licence.textContent).toContain('Your RN is lapsed.')
    // A must-have not met offers to add a credential.
    expect(within(card).getByRole('button', { name: 'Add a credential' })).toBeTruthy()
  })

  it('says "Status not set" beside a must-have met by a credential with no status', async () => {
    const noStatus = aRecord('credential', { id: 'rec_sc', name: 'Secret' })
    await open([noStatus], fit([{ requirementId: 'req_sc', result: 'met', recordIds: ['rec_sc'], note: '' }]))
    const card = await waitFor(() => lastCard('Fit read'))
    expect(rowOf(card, 'Active Secret clearance').textContent).toContain('Status not set')
    expect(screen.queryByText('In progress')).toBeNull()
  })
})
