// Name aliases in the conversation: "Other spellings" from Facts found, and the card's Add and Remove (PRD 6.5; #298).
import { cleanup, fireEvent, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Message, Rec } from '../../model/types'
import { AT, aConversation, aRecord, aSource } from '../../test/builders'
import { chatLog, openChat } from '../../test/screens/chat'

afterEach(cleanup)

const coach = (id: string, blocks: Message['blocks']): Message => ({
  id,
  at: AT,
  from: 'coach',
  coach: 'career',
  blocks
})
const cards = (kind: string) =>
  within(chatLog())
    .queryAllByText(kind, { selector: '.ui-card-kind' })
    .map((k) => k.closest('.ui-card') as HTMLElement)
const lastCard = (kind: string) => {
  const c = cards(kind).at(-1)
  if (!c) throw new Error(`No ${kind} card yet`)
  return c
}

const nestle = aRecord('position', {
  id: 'rec_n',
  organization: 'Nestlé',
  title: 'Analyst',
  prov: { sourceId: 'src_r' }
})

describe('Other spellings from Facts found', () => {
  it('offers it on a role, school and credential, not a skill, and adds one card for the record', async () => {
    const records: Rec[] = [
      nestle,
      aRecord('education', { id: 'rec_e', school: 'Université de Montréal', prov: { sourceId: 'src_r' } }),
      aRecord('credential', { id: 'rec_c', name: 'PMP', prov: { sourceId: 'src_r' } }),
      aRecord('skill', { id: 'rec_s', name: 'SQL', prov: { sourceId: 'src_r' } })
    ]
    const conv = aConversation({
      id: 'conv_a',
      messages: [coach('m1', [{ kind: 'card', card: { type: 'facts', sourceId: 'src_r' } }])]
    })
    await openChat({
      id: 'conv_a',
      data: { records, sources: [aSource({ id: 'src_r', name: 'cv.pdf' })], conversations: [conv] }
    })
    const log = chatLog()
    const offer = await within(log).findByRole('button', { name: 'Other spellings for Analyst at Nestlé' })
    expect(within(log).getByRole('button', { name: 'Other spellings for Université de Montréal' })).toBeTruthy()
    expect(within(log).getByRole('button', { name: 'Other spellings for PMP' })).toBeTruthy()
    expect(within(log).queryByRole('button', { name: 'Other spellings for SQL' })).toBeNull()
    fireEvent.click(offer)
    await waitFor(() =>
      expect(within(lastCard('Other spellings')).getByRole('heading', { name: 'Nestlé' })).toBeTruthy()
    )
    expect(within(log).getByText('Other spellings of Nestlé')).toBeTruthy()
    // A second press doesn't add a second card for the same record.
    fireEvent.click(within(log).getByRole('button', { name: 'Other spellings for Analyst at Nestlé' }))
    await new Promise((r) => setTimeout(r, 50))
    expect(cards('Other spellings')).toHaveLength(1)
  })
})

describe('the Other spellings card', () => {
  const withCard = (rec: Rec) =>
    aConversation({
      id: 'conv_a',
      messages: [coach('m1', [{ kind: 'card', card: { type: 'aliases', recordId: rec.id } }])]
    })
  const add = (card: HTMLElement, text: string) => {
    fireEvent.change(within(card).getByLabelText('Another spelling'), { target: { value: text } })
    fireEvent.click(within(card).getByRole('button', { name: 'Add' }))
  }

  it('adds and removes a spelling, saved on the record through the profile store', async () => {
    const { repo } = await openChat({ id: 'conv_a', data: { records: [nestle], conversations: [withCard(nestle)] } })
    const card = await waitFor(() => lastCard('Other spellings'))
    add(card, 'Nestlé S.A.')
    await waitFor(async () => expect(await repo.records.get('rec_n')).toMatchObject({ aliases: ['Nestlé S.A.'] }))
    await waitFor(() => expect(within(lastCard('Other spellings')).getByText('Nestlé S.A.')).toBeTruthy())
    fireEvent.click(
      within(lastCard('Other spellings')).getByRole('button', { name: 'Remove the spelling Nestlé S.A.' })
    )
    await waitFor(async () =>
      expect((await repo.records.get('rec_n')) as Rec & { aliases?: string[] }).not.toHaveProperty('aliases')
    )
  })

  it('refuses the name itself (accents aside), a repeat and an eleventh spelling', async () => {
    const ten = Array.from({ length: 10 }, (_, i) => `N${i}`)
    const full = { ...nestle, id: 'rec_f', aliases: ten } as Rec
    const { repo } = await openChat({
      id: 'conv_a',
      data: {
        records: [nestle, full],
        conversations: [
          aConversation({
            id: 'conv_a',
            messages: [
              coach('m1', [{ kind: 'card', card: { type: 'aliases', recordId: 'rec_n' } }]),
              coach('m2', [{ kind: 'card', card: { type: 'aliases', recordId: 'rec_f' } }])
            ]
          })
        ]
      }
    })
    await waitFor(() => expect(cards('Other spellings')).toHaveLength(2))
    const [one, tenCard] = cards('Other spellings')
    add(one, 'nestle')
    expect(await within(one).findByRole('alert')).toHaveProperty(
      'textContent',
      'That is already how this name is written.'
    )
    add(tenCard, 'n3')
    expect(await within(tenCard).findByRole('alert')).toHaveProperty(
      'textContent',
      'That spelling is already in the list.'
    )
    add(tenCard, 'Nestle Group')
    expect(await within(tenCard).findByRole('alert')).toHaveProperty('textContent', 'Up to 10 spellings can be kept.')
    expect(await repo.records.get('rec_n')).not.toHaveProperty('aliases')
    expect(((await repo.records.get('rec_f')) as Rec & { aliases?: string[] }).aliases).toEqual(ten)
  })

  it('says so when the record is gone', async () => {
    const gone = { ...nestle, prov: { ...nestle.prov, review: 'rejected' as const } }
    await openChat({ id: 'conv_a', data: { records: [gone], conversations: [withCard(gone)] } })
    expect(await within(chatLog()).findByText('This fact isn’t in your profile any more.')).toBeTruthy()
  })
})
