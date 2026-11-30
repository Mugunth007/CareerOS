// The Career break card (PRD 6.5, #300): add, edit and remove a career break in the conversation, checked as Profile
// checks it, with the private note shown only to the person.
import { cleanup, fireEvent, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { CareerBreak, Message } from '../../model/types'
import { AT, aConversation } from '../../test/builders'
import { chatLog, openChat } from '../../test/screens/chat'

afterEach(() => {
  cleanup()
  location.hash = ''
})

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
const CARING: CareerBreak = {
  id: 'brk_1',
  start: '2022-03',
  end: '2023-02',
  label: 'caring',
  reason: 'My father’s surgery',
  addedAt: AT,
  updatedAt: AT
}
const withCard = (b: CareerBreak) => ({
  id: 'conv_b',
  data: {
    careerBreaks: [b],
    conversations: [
      aConversation({
        id: 'conv_b',
        messages: [coach('m1', [{ kind: 'card', card: { type: 'career-break', breakId: b.id } }])]
      })
    ]
  }
})

describe('Add a career break, in the conversation', () => {
  it('opens the form in place, refuses bad dates, then saves and shows the Career break card', async () => {
    const conv = aConversation({ id: 'conv_b', messages: [coach('m1', [{ kind: 'replies', options: ['add-break'] }])] })
    const { repo } = await openChat({ id: 'conv_b', data: { conversations: [conv] } })
    location.hash = '#/c/conv_b'
    fireEvent.click(await within(chatLog()).findByRole('button', { name: 'Add a career break' }))
    const form = await within(chatLog()).findByRole('form', { name: 'The career break' })
    // It stays in the conversation, not Profile.
    expect(location.hash).toBe('#/c/conv_b')
    const save = () => fireEvent.click(within(form).getByRole('button', { name: 'Save career break' }))
    fireEvent.change(within(form).getByLabelText('From (YYYY-MM)'), { target: { value: 'March 2021' } })
    save()
    expect(await within(form).findByRole('alert')).toHaveProperty('textContent', 'Write the start as YYYY or YYYY-MM.')
    fireEvent.change(within(form).getByLabelText('From (YYYY-MM)'), { target: { value: '2021-03' } })
    fireEvent.change(within(form).getByLabelText('To (YYYY-MM)'), { target: { value: '2020-01' } })
    save()
    await waitFor(() =>
      expect(within(form).getByRole('alert').textContent).toBe(
        'Write the end as YYYY or YYYY-MM, not before the start.'
      )
    )
    expect(await repo.careerBreaks.all()).toEqual([])
    fireEvent.change(within(form).getByLabelText('To (YYYY-MM)'), { target: { value: '2023-09' } })
    fireEvent.change(within(form).getByLabelText('Private note (optional)'), {
      target: { value: 'Looked after my father.' }
    })
    save()
    const card = await waitFor(() => lastCard('Career break'))
    // "Personal reasons" until the person picks another label.
    expect(within(card).getByRole('heading', { name: 'Personal reasons' })).toBeTruthy()
    expect(card.textContent).toContain('2021-03 to 2023-09')
    expect(card.textContent).toContain('Private note: Looked after my father.')
    const [b] = await repo.careerBreaks.all()
    expect(b).toMatchObject({ start: '2021-03', end: '2023-09', label: 'personal', reason: 'Looked after my father.' })
    expect(await within(chatLog()).findByText('Your career break is saved. Any note stays private.')).toBeTruthy()
    // A career break is never a fact.
    expect(await repo.records.all()).toEqual([])
  })

  it('keeps "still on it" as an open end, with the label the person picked', async () => {
    const conv = aConversation({
      id: 'conv_b',
      messages: [coach('m1', [{ kind: 'card', card: { type: 'career-break' } }])]
    })
    const { repo } = await openChat({ id: 'conv_b', data: { conversations: [conv] } })
    const form = await within(chatLog()).findByRole('form', { name: 'The career break' })
    fireEvent.change(within(form).getByLabelText('From (YYYY-MM)'), { target: { value: '2024-06' } })
    fireEvent.click(within(form).getByLabelText('I’m still on it'))
    expect(within(form).queryByLabelText('To (YYYY-MM)')).toBeNull()
    fireEvent.change(within(form).getByLabelText('Label'), { target: { value: 'Study' } })
    fireEvent.click(within(form).getByRole('button', { name: 'Save career break' }))
    const card = await waitFor(() => lastCard('Career break'))
    expect(within(card).getByRole('heading', { name: 'Study' })).toBeTruthy()
    expect(card.textContent).toContain('2024-06 to now')
    // The break's row has no note (the card's "What does this mean?" still names the private note).
    expect(within(card).getByRole('list').textContent).not.toContain('Private note')
    const [b] = await repo.careerBreaks.all()
    expect(b).toMatchObject({ start: '2024-06', end: 'present', label: 'study' })
    expect(b.reason).toBeUndefined()
  })

  it('closes unsaved on Cancel', async () => {
    const conv = aConversation({
      id: 'conv_b',
      messages: [coach('m1', [{ kind: 'card', card: { type: 'career-break' } }])]
    })
    const { repo } = await openChat({ id: 'conv_b', data: { conversations: [conv] } })
    fireEvent.click(await within(chatLog()).findByRole('button', { name: 'Cancel' }))
    expect(await within(chatLog()).findByText(/No career break added/)).toBeTruthy()
    expect(await repo.careerBreaks.all()).toEqual([])
    // #464: the way back in stays open after Cancel.
    expect(within(chatLog()).getByRole('button', { name: 'Ways back in after a break' })).toBeTruthy()
  })
})

describe('the Career break card, drawn live from the break', () => {
  it('edits in place, refusing an end before the start, and drops a note the person clears', async () => {
    const { repo } = await openChat(withCard(CARING))
    const card = await waitFor(() => lastCard('Career break'))
    expect(card.textContent).toContain('Private note: My father’s surgery')
    fireEvent.click(
      within(card).getByRole('button', { name: 'Edit the career break: Caring for someone, 2022-03 to 2023-02' })
    )
    const form = within(card).getByRole('form', { name: 'The career break' })
    expect((within(form).getByLabelText('From (YYYY-MM)') as HTMLInputElement).value).toBe('2022-03')
    fireEvent.change(within(form).getByLabelText('To (YYYY-MM)'), { target: { value: '2021-12' } })
    fireEvent.click(within(form).getByRole('button', { name: 'Save career break' }))
    expect(await within(form).findByRole('alert')).toBeTruthy()
    expect((await repo.careerBreaks.get('brk_1'))?.end).toBe('2023-02')
    fireEvent.change(within(form).getByLabelText('To (YYYY-MM)'), { target: { value: '2023-06' } })
    fireEvent.change(within(form).getByLabelText('Private note (optional)'), { target: { value: '' } })
    fireEvent.change(within(form).getByLabelText('Label'), { target: { value: 'Health' } })
    fireEvent.click(within(form).getByRole('button', { name: 'Save career break' }))
    await waitFor(() => expect(within(lastCard('Career break')).getByRole('heading', { name: 'Health' })).toBeTruthy())
    expect(lastCard('Career break').textContent).toContain('2022-03 to 2023-06')
    expect(within(lastCard('Career break')).getByRole('list').textContent).not.toContain('Private note')
    const b = await repo.careerBreaks.get('brk_1')
    expect(b).toMatchObject({ start: '2022-03', end: '2023-06', label: 'health' })
    expect(b?.reason).toBeUndefined()
  })

  it('removes the break, with Undo putting it back', async () => {
    const { repo } = await openChat(withCard(CARING))
    const card = await waitFor(() => lastCard('Career break'))
    fireEvent.click(
      within(card).getByRole('button', { name: 'Remove the career break: Caring for someone, 2022-03 to 2023-02' })
    )
    await waitFor(() => expect(lastCard('Career break').textContent).toContain('Removed the career break'))
    expect(await repo.careerBreaks.all()).toEqual([])
    fireEvent.click(
      within(lastCard('Career break')).getByRole('button', {
        name: 'Undo removing the career break: Caring for someone, 2022-03 to 2023-02'
      })
    )
    await waitFor(() =>
      expect(within(lastCard('Career break')).getByRole('heading', { name: 'Caring for someone' })).toBeTruthy()
    )
    expect(await repo.careerBreaks.get('brk_1')).toMatchObject({ label: 'caring', reason: 'My father’s surgery' })
  })

  it('says so when the break was removed elsewhere', async () => {
    const o = withCard(CARING)
    const { repo } = await openChat({ ...o, data: { ...o.data, careerBreaks: [] } })
    expect(await within(chatLog()).findByText('This career break isn’t in your profile any more.')).toBeTruthy()
    expect(await repo.careerBreaks.all()).toEqual([])
  })
})
