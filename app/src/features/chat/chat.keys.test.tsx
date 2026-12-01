// Design 27 (#215): Ctrl+Enter to send, the keyboard map and its shortcuts, and deleting one message.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Repo } from '../../model/repo'
import type { Block, Message } from '../../model/types'
import { AT, aConversation, aDraft, aLearningPlan, aTarget } from '../../test/builders'
import { chatLog as log, openChat } from '../../test/screens/chat'
import { TodayScreen } from '../today'

afterEach(cleanup)
beforeEach(() => {
  location.hash = ''
})

function conv() {
  const c = aConversation({ id: 'conv_k', title: 'Keys' })
  c.messages.push(
    { id: 'm1', at: c.createdAt, from: 'person', blocks: [{ kind: 'words', text: 'Hello there' }] },
    {
      id: 'm2',
      at: c.createdAt,
      from: 'coach',
      coach: 'career',
      blocks: [{ kind: 'sentences', items: [{ text: 'Saved before.', facts: [] }], leftOut: [], checkedAgainst: [] }]
    }
  )
  return c
}

describe('the keyboard map', () => {
  it('opens with Ctrl+/, lists the shortcuts, and closes with Escape', async () => {
    await openChat({ id: 'conv_k', data: { conversations: [conv()] } })
    await within(log()).findByText('Saved before.')
    fireEvent.keyDown(window, { key: '/', ctrlKey: true })
    const map = await screen.findByRole('dialog', { name: 'Keyboard shortcuts' })
    expect(within(map).getByText('Go to the latest message')).toBeTruthy()
    expect(within(map).getByText('Hear the latest message again')).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Keyboard shortcuts' })).toBeNull())
  })

  it('Alt+M goes to the message box and Alt+L to the latest message', async () => {
    const { box } = await openChat({ id: 'conv_k', data: { conversations: [conv()] } })
    await within(log()).findByText('Saved before.')
    fireEvent.keyDown(window, { key: 'µ', code: 'KeyM', altKey: true })
    expect(document.activeElement).toBe(box())
    fireEvent.keyDown(window, { key: '¬', code: 'KeyL', altKey: true })
    expect(document.activeElement?.closest('.ui-coach-msg')).toBeTruthy()
    // #463: the message itself, never a heading inside it.
    expect(document.activeElement?.matches('h2, h3, h4')).toBe(false)
  })

  it('Alt+R says the latest reply in words, sentence by sentence, without its tags (#463)', async () => {
    const c = conv()
    c.messages.push({
      id: 'm3',
      at: c.createdAt,
      from: 'coach',
      coach: 'career',
      blocks: [
        {
          kind: 'sentences',
          items: [
            { text: 'You know **SQL**.', facts: ['rec_sql'] },
            { text: 'Lead with it.', facts: [] }
          ],
          leftOut: [],
          checkedAgainst: ['rec_sql'],
          by: 'claude'
        }
      ]
    })
    await openChat({ id: 'conv_k', data: { conversations: [c] } })
    await within(log()).findByText('Lead with it.')
    fireEvent.keyDown(window, { key: '®', code: 'KeyR', altKey: true })
    await waitFor(() => expect(screen.getByTestId('announcer').textContent).toBe('You know SQL. Lead with it.'))
  })
})

describe('deleting one message', () => {
  it('says what survives, deletes only that message, and Undo puts it back where it was', async () => {
    const { repo } = await openChat({ id: 'conv_k', data: { conversations: [conv()] } })
    await within(log()).findByText('Saved before.')
    fireEvent.click(screen.getByRole('button', { name: 'Conversation options' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete a message…' }))
    expect(
      screen.getByText(/removes only its words from this conversation\. Your facts, .* and career breaks are kept\./)
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Delete this message, from your message' }))
    await waitFor(async () => expect((await repo.chats.get('conv_k'))!.messages.map((m) => m.id)).toEqual(['m2']))
    fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect((await repo.chats.get('conv_k'))!.messages.map((m) => m.id)).toEqual(['m1', 'm2']))
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('button', { name: /^Delete this message/ })).toBeNull()
  })
})

// #311: a plan or a draft is its own document; its card only points at it, so deleting the message keeps it.
describe('deleting a message that holds a plan or a draft', () => {
  const madeIn = { id: 'conv_k', title: 'Keys' }
  const card = (id: string, c: Extract<Block, { kind: 'card' }>['card']): Message => ({
    id,
    at: AT,
    from: 'coach',
    coach: 'career',
    blocks: [{ kind: 'card', card: c }]
  })
  const data = () => {
    const c = aConversation({ id: 'conv_k', title: 'Keys' })
    c.messages.push(
      card('msg_plan', { type: 'plan', planId: 'plan_sql' }),
      card('msg_draft', { type: 'draft', draftId: 'draft_1' })
    )
    return {
      conversations: [c],
      targets: [aTarget({ id: 'tgt_1', company: 'Acme' })],
      plans: [aLearningPlan({ id: 'plan_sql', gap: 'SQL', madeIn })],
      drafts: [aDraft({ madeIn })]
    }
  }
  const ids = async (repo: Repo) => (await repo.chats.get('conv_k'))!.messages.map((m) => m.id)
  const deleteAt = (i: number) => {
    fireEvent.click(screen.getByRole('button', { name: 'Conversation options' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete a message…' }))
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete this message, from Career coach' })[i])
  }
  const KEPT =
    'Your facts, jobs, fit reads, resumes, plans, drafts, contacts, credentials, other spellings and career breaks are kept.'

  it('keeps the learning plan on Today, and Undo puts back one card pointing at the one plan', async () => {
    const { repo } = await openChat({ id: 'conv_k', data: data() })
    await within(log()).findAllByText('Three weeks toward SQL')
    deleteAt(0)
    await waitFor(async () => expect(await ids(repo)).toEqual(['msg_draft']))
    expect(await screen.findByText(`Deleted the message. ${KEPT}`)).toBeTruthy()
    expect((await repo.plans.all()).map((p) => p.id)).toEqual(['plan_sql'])
    const today = render(<TodayScreen repo={repo} />)
    expect(await within(today.container).findByRole('list', { name: 'Three weeks toward SQL' })).toBeTruthy()
    today.unmount()
    fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect(await ids(repo)).toEqual(['msg_plan', 'msg_draft']))
    expect((await repo.plans.all()).map((p) => p.id)).toEqual(['plan_sql'])
    const cards = (await repo.chats.get('conv_k'))!.messages.flatMap((m) => m.blocks)
    expect(cards.filter((b) => b.kind === 'card' && b.card.type === 'plan')).toHaveLength(1)
  })

  it('keeps the draft, and Undo puts back one card pointing at the one draft', async () => {
    const { repo } = await openChat({ id: 'conv_k', data: data() })
    await within(log()).findByRole('heading', { name: 'A note to a few people you know' })
    deleteAt(1)
    await waitFor(async () => expect(await ids(repo)).toEqual(['msg_plan']))
    expect(within(log()).queryByRole('heading', { name: 'A note to a few people you know' })).toBeNull()
    expect((await repo.drafts.all()).map((d) => d.id)).toEqual(['draft_1'])
    fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect(await ids(repo)).toEqual(['msg_plan', 'msg_draft']))
    expect((await repo.drafts.all()).map((d) => d.id)).toEqual(['draft_1'])
    expect(within(log()).getAllByRole('heading', { name: 'A note to a few people you know' })).toHaveLength(1)
  })
})
