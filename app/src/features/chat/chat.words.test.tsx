// Design 15 (#203): word-map suggestions on the Bridge wording card, and the Roles that fit card (PRD 6.2, 6.5).
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Message, Rec } from '../../model/types'
import { aRecord } from '../../test/builders'
import type { MessageActions } from './actions'
import { BridgeCard, RolesCard } from './SkillCards'

afterEach(cleanup)

const ok = (id: string, text: string): Rec =>
  ({
    ...aRecord('achievement', { id, text, numbers: [] }),
    prov: { sourceId: 's', quote: text, review: 'confirmed' }
  }) as Rec
const TEACHER = [
  aRecord('position', { id: 'p1', organization: 'Lincoln High', title: 'English teacher' }),
  ok('a1', 'Designed unit plans for 140 students'),
  ok('a2', 'Rewrote the curriculum for year 10')
]
const msg = { id: 'm1', at: '', from: 'coach', coach: 'career', blocks: [] } as Message
function actions(records: Rec[], over: Partial<MessageActions> = {}): MessageActions {
  return {
    records,
    byId: new Map(records.map((r) => [r.id, r])),
    busy: false,
    onFact: vi.fn(),
    onSaveBridge: vi.fn(async () => null),
    onDismissBridge: vi.fn(),
    onAimFor: vi.fn(async () => true),
    onDismissRoles: vi.fn(),
    ...over
  } as unknown as MessageActions
}

describe('word-map suggestions on the Bridge wording card', () => {
  it('marks them as suggestions and puts one in place of the fact’s word, for the person to save', () => {
    const a = actions(TEACHER)
    render(<BridgeCard msg={msg} card={{ recordId: 'a1', gap: 'Instructional design' }} a={a} />)
    const group = screen.getByRole('group', { name: 'Words the new field often uses' })
    expect(within(group).getAllByText('Suggestion').length).toBe(2)
    expect(within(group).getByText(/not facts/)).toBeTruthy()
    fireEvent.click(within(group).getByRole('button', { name: 'Use the suggestion “learners” in place of “students”' }))
    const box = screen.getByRole('textbox', { name: 'In your words' }) as HTMLTextAreaElement
    expect(box.value).toBe('Designed unit plans for 140 learners')
    fireEvent.click(within(group).getByRole('button', { name: /“learning units” in place of “unit plans”/ }))
    expect(box.value).toBe('Designed learning units for 140 learners')
    // Once used, a suggestion has nothing left to change.
    expect((within(group).getByRole('button', { name: /“learners”/ }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Save as my words' }))
    expect(a.onSaveBridge).toHaveBeenCalledWith('m1', 'Designed learning units for 140 learners')
  })
  it('shows no suggestions when the word map has none for the fact', () => {
    render(<BridgeCard msg={msg} card={{ recordId: 'a2', gap: 'x' }} a={actions([ok('a2', 'Ran the chess club')])} />)
    expect(screen.queryByRole('group', { name: 'Words the new field often uses' })).toBeNull()
  })
})

describe('Roles that fit', () => {
  it('lists role titles with the facts behind them; Aim for this saves the title', async () => {
    const a = actions(TEACHER)
    render(<RolesCard msg={msg} card={{}} a={a} />)
    const card = screen.getByRole('group', { name: 'Roles your facts point to' })
    expect(within(card).getByText('Instructional designer')).toBeTruthy()
    fireEvent.click(within(card).getByRole('button', { name: 'Aim for Instructional designer' }))
    await waitFor(() => expect(a.onAimFor).toHaveBeenCalledWith('m1', 'Instructional designer'))
  })
  it('Edit changes the title before aiming for it', async () => {
    const a = actions(TEACHER)
    render(<RolesCard msg={msg} card={{}} a={a} />)
    fireEvent.click(screen.getByRole('button', { name: 'Edit the title Corporate trainer' }))
    fireEvent.change(screen.getByLabelText('Role title'), { target: { value: 'Sales enablement trainer' } })
    fireEvent.click(screen.getByRole('button', { name: 'Aim for Sales enablement trainer' }))
    await waitFor(() => expect(a.onAimFor).toHaveBeenCalledWith('m1', 'Sales enablement trainer'))
  })
  it('says what was picked or dismissed, and says plainly when there is nothing to suggest', () => {
    const { rerender } = render(
      <RolesCard msg={msg} card={{ picked: 'Instructional designer' }} a={actions(TEACHER)} />
    )
    expect(screen.getByText(/You’re aiming for Instructional designer/)).toBeTruthy()
    rerender(<RolesCard msg={msg} card={{ dismissed: true }} a={actions(TEACHER)} />)
    expect(screen.getByText(/^Dismissed/)).toBeTruthy()
    rerender(<RolesCard msg={msg} card={{}} a={actions([ok('x', 'Ran the chess club')])} />)
    expect(screen.getByText(/don’t point to a role title/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Dismiss these suggestions' })).toBeNull()
  })
  it('a veteran’s facts point at civilian roles', () => {
    const vet = [
      ok('v1', 'Platoon sergeant for 32 soldiers'),
      ok('v2', 'Kept the property book for 4 million dollars of equipment')
    ]
    render(<RolesCard msg={msg} card={{}} a={actions(vet)} />)
    expect(screen.getByText('Operations manager')).toBeTruthy()
    expect(screen.getByText('Supply chain analyst')).toBeTruthy()
  })
})
