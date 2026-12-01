// Design 15 (#203): word-map suggestions on the Bridge wording card, and the Roles that fit card (PRD 6.2, 6.5).
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Message, Rec } from '../../model/types'
import { aConversation, aRecord, aSource } from '../../test/builders'
import { chatLog as log, openChat } from '../../test/screens/chat'
import type { MessageActions } from './actions'
import { BridgeCard, BridgeOfferCard, RolesCard } from './SkillCards'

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
  it('a stored card with a gap still renders under its gap; a role’s card has a title of its own', () => {
    const { rerender } = render(
      <BridgeCard msg={msg} card={{ recordId: 'a1', gap: 'Instructional design' }} a={actions(TEACHER)} />
    )
    expect(screen.getByRole('group', { name: 'In your words, for Instructional design' })).toBeTruthy()
    rerender(<BridgeCard msg={msg} card={{ recordId: 'p1' }} a={actions(TEACHER)} />)
    expect(screen.getByRole('group', { name: 'This role in your words' })).toBeTruthy()
    expect(screen.getAllByText(/English teacher at Lincoln High/).length).toBeGreaterThan(0)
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
    expect(screen.getByText('Supply chain manager')).toBeTruthy()
  })
  it('a role only one fact points at says so: "Based on one fact" (#441)', () => {
    render(<RolesCard msg={msg} card={{}} a={actions([ok('t1', 'Built rubrics for year 9')])} />)
    const row = screen.getByText('Curriculum developer').closest('li') as HTMLElement
    expect(within(row).getByText('Based on one fact')).toBeTruthy()
  })
})

// #296: the Bridge offer after Facts found, for changing fields, leaving the military and coming back after a break.
const fromCv = (r: Rec): Rec => ({ ...r, prov: { ...r.prov, sourceId: 'src_cv' } })
const ROLES = [
  aRecord('position', { id: 'p_new', organization: 'Lincoln High', title: 'English teacher', start: '2019-09' }),
  aRecord('position', { id: 'p_mid', organization: 'Oak School', title: 'Teaching assistant', start: '2016-09' }),
  aRecord('position', { id: 'p_old', organization: 'Library', title: 'Library aide', start: '2014-01' }),
  aRecord('position', { id: 'p_first', organization: 'Camp Pine', title: 'Counsellor', start: '2012-06' })
].map(fromCv)

describe('the Bridge offer', () => {
  it('lists up to three of the source’s roles, newest first, leaving out one with a plain-words title or your words', () => {
    const plain = { ...ROLES[1], plainTitle: 'Classroom support' } as Rec
    const worded = aRecord('achievement', { id: 'b1', text: 'Ran the library', bridgeOf: 'p_old', review: 'confirmed' })
    const a = actions([ROLES[0], plain, ...ROLES.slice(2), worded])
    render(<BridgeOfferCard msg={msg} card={{ sourceId: 'src_cv' }} a={a} />)
    const list = screen.getByRole('list', { name: 'Roles to describe in your own words' })
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual([
      expect.stringContaining('English teacher at Lincoln High'),
      expect.stringContaining('Counsellor at Camp Pine')
    ])
    expect(within(list).getAllByRole('button', { name: /^Say .* in your new field’s words$/ })).toHaveLength(2)
    expect(within(list).getAllByText('Say this in your new field’s words?')).toHaveLength(2)
  })
  it('names the role the person wants when they saved one, and shows three roles at most', () => {
    const a = actions(ROLES, { direction: { wants: 'Instructional designer', limits: '', skipped: false } })
    render(<BridgeOfferCard msg={msg} card={{ sourceId: 'src_cv' }} a={a} />)
    expect(screen.getAllByText('Say this in Instructional designer words?')).toHaveLength(3)
    expect(screen.queryByText(/Counsellor/)).toBeNull()
  })
  it('Not now folds it to one line', () => {
    const a = actions(ROLES, { onDismissBridgeOffer: vi.fn() })
    const { rerender } = render(<BridgeOfferCard msg={msg} card={{ sourceId: 'src_cv' }} a={a} />)
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }))
    expect(a.onDismissBridgeOffer).toHaveBeenCalledWith('m1')
    rerender(<BridgeOfferCard msg={msg} card={{ sourceId: 'src_cv', dismissed: true }} a={a} />)
    expect(screen.getByText(/^Not now\. You can describe any fact in your own words/)).toBeTruthy()
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('a role’s Your words card saves through the same check, and refuses a figure the role doesn’t have', async () => {
    const conv = aConversation({ id: 'conv_b' })
    conv.messages.push({
      id: 'm_offer',
      at: conv.createdAt,
      from: 'coach',
      coach: 'career',
      blocks: [{ kind: 'card', card: { type: 'bridge-offer', sourceId: 'src_cv' } }]
    })
    const { repo } = await openChat({
      id: 'conv_b',
      data: {
        records: [ROLES[0]],
        sources: [aSource({ id: 'src_cv', name: 'cv.pdf' })],
        conversations: [conv]
      }
    })
    fireEvent.click(
      await within(log()).findByRole('button', {
        name: 'Say English teacher at Lincoln High in your new field’s words'
      })
    )
    const card = (await within(log()).findByRole('group', { name: 'This role in your words' })) as HTMLElement
    const box = within(card).getByRole('textbox', { name: 'In your words' })
    // A figure the role doesn't have is refused by the profile's check, and nothing is saved.
    fireEvent.change(box, { target: { value: 'Trained 300 staff a year' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Save as my words' }))
    expect(await within(card).findByRole('alert')).toBeTruthy()
    expect((await repo.records.all()).some((r) => r.kind === 'achievement' && r.bridgeOf)).toBe(false)

    fireEvent.change(box, { target: { value: 'Designed and delivered lessons for learners' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Save as my words' }))
    await within(log()).findByText('Saved as your words. A resume tailored for these roles can use them.')
    expect((await repo.records.all()).find((r) => r.kind === 'achievement' && r.bridgeOf === 'p_new')).toMatchObject({
      text: 'Designed and delivered lessons for learners',
      positionId: 'p_new',
      prov: { review: 'confirmed' }
    })
    // Drawn live: the role now has your words, so the offer no longer lists it.
    expect(
      await within(log()).findByText('Every role from this resume has a plain-words title or your words now.')
    ).toBeTruthy()
  })
})
