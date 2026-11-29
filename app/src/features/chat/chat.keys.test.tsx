// Design 27 (#215): Ctrl+Enter to send, the keyboard map and its shortcuts, and deleting one message.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { aConversation } from '../../test/builders'
import { chatLog as log, openChat } from '../../test/screens/chat'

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
  })
})

describe('deleting one message', () => {
  it('says what survives, deletes only that message, and Undo puts it back where it was', async () => {
    const { repo } = await openChat({ id: 'conv_k', data: { conversations: [conv()] } })
    await within(log()).findByText('Saved before.')
    fireEvent.click(screen.getByRole('button', { name: 'Conversation options' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete a message…' }))
    expect(screen.getByText(/Your facts, jobs, contacts, plans, drafts and resumes stay/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Delete this message, from your message' }))
    await waitFor(async () => expect((await repo.chats.get('conv_k'))!.messages.map((m) => m.id)).toEqual(['m2']))
    fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect((await repo.chats.get('conv_k'))!.messages.map((m) => m.id)).toEqual(['m1', 'm2']))
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('button', { name: /^Delete this message/ })).toBeNull()
  })
})
