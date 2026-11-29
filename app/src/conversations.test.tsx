// Conversation management across the app (PRD 6.7, #168): delete one from its header or the rail, with Undo; delete
// all in Settings; Show checks and the theme, kept in step between Settings and the conversation.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { createRepo, type Repo } from './model/repo'
import type { Message } from './model/types'
import { localRuntime, type LocalRuntime } from './runtime/local'
import { AT, aCoachMessage, aConversation, aRecord, aSource, aTarget } from './test/builders'

const width = window.innerWidth
afterEach(() => {
  cleanup()
  window.innerWidth = width
  document.documentElement.removeAttribute('data-theme')
})
beforeEach(() => {
  location.hash = ''
  window.innerWidth = 1280
})

const planMessage: Message = {
  id: 'msg_plan',
  at: AT,
  from: 'coach',
  coach: 'career',
  blocks: [
    { kind: 'sentences', items: [{ text: 'Here is a plan.', facts: [] }], leftOut: [], checkedAgainst: [] },
    { kind: 'card', card: { type: 'first-week', done: ['tell'] } }
  ]
}
const at = (d: string) => `2026-11-${d}T00:00:00.000Z`

async function fill(repo: Repo) {
  await repo.sources.put(aSource({ id: 'src_1', name: 'resume.pdf', text: 'Analyst, Northwind' }))
  await repo.records.put(aRecord('skill', { id: 'rec_sql', name: 'SQL' }))
  await repo.targets.put(aTarget({ id: 'tgt_1', company: 'Acme', role: 'PM' }))
  await repo.setDirection({ wants: '', limits: '', skipped: true })
  await repo.chats.save(aConversation({ id: 'c_plan', title: 'My plan', messages: [planMessage], updatedAt: at('05') }))
  await repo.chats.save(
    aConversation({ id: 'c_old', title: 'Old topic', messages: [aCoachMessage(['Hello.'])], updatedAt: at('01') })
  )
}

async function boot(hash: string, rt: LocalRuntime = localRuntime()) {
  const repo = createRepo(rt.store)
  if (!(await repo.records.all()).length) await fill(repo)
  location.hash = hash
  render(<App boot={() => Promise.resolve(rt)} />)
  await screen.findByRole('navigation', { name: 'Main' })
  return { rt, repo }
}
const rail = () => screen.getByRole('navigation', { name: 'Conversations' })
const railTitles = () =>
  within(rail())
    .queryAllByRole('link')
    .map((l) => l.textContent)
const toast = () => document.querySelector('.toast-host') as HTMLElement

describe('deleting a conversation', () => {
  it('from its header: goes home, keeps facts, jobs and its plan, and Undo puts it back and opens it', async () => {
    const { repo } = await boot('#/c/c_plan')
    await screen.findByRole('heading', { level: 1, name: 'My plan' })
    fireEvent.click(screen.getByRole('button', { name: 'Conversation options' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete conversation' }))
    expect(
      await within(toast()).findByText('Deleted “My plan”. Your facts, jobs, plans and resumes are kept.')
    ).toBeTruthy()
    // Home opens Jobs, the daily surface, once there is a job (#209).
    await waitFor(() => expect(location.hash).toBe('#/targets'))
    expect(await repo.chats.get('c_plan')).toBeNull()
    expect((await repo.records.all()).map((r) => r.id)).toEqual(['rec_sql'])
    expect((await repo.targets.all()).map((t) => t.id)).toEqual(['tgt_1'])
    const [kept] = await repo.keptPlans.all()
    expect(kept.title).toBe('My plan')
    expect(kept.messages.flatMap((m) => m.blocks)).toEqual([
      { kind: 'card', card: { type: 'first-week', done: ['tell'] } }
    ])
    await waitFor(() => expect(railTitles()).toEqual(['COld topicCareer coach']))

    fireEvent.click(within(toast()).getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(location.hash).toBe('#/c/c_plan'))
    expect((await repo.chats.get('c_plan'))?.messages).toEqual([planMessage])
    expect(await repo.keptPlans.all()).toEqual([])
    await waitFor(() => expect(document.activeElement?.textContent).toBe('My plan'))
  })

  it('from the rail: stays on the page, moves focus to New conversation, and Undo focuses it in the rail', async () => {
    const { repo } = await boot('#/today')
    await screen.findByRole('heading', { level: 1, name: 'Today' })
    fireEvent.click(screen.getByRole('button', { name: 'Options for Old topic' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete conversation' }))
    expect(await within(toast()).findByText(/^Deleted “Old topic”\./)).toBeTruthy()
    expect(location.hash).toBe('#/today')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'New conversation' }))
    await waitFor(() => expect(railTitles()).toEqual(['CMy planCareer coach']))
    expect(await repo.chats.get('c_old')).toBeNull()
    // It held no plan, so nothing is kept apart.
    expect(await repo.keptPlans.all()).toEqual([])

    fireEvent.click(within(toast()).getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(railTitles()).toEqual(['CMy planCareer coach', 'COld topicCareer coach']))
    await waitFor(() => expect(document.activeElement?.getAttribute('href')).toBe('#/c/c_old'))
    expect(location.hash).toBe('#/today')
  })

  it("Today keeps a deleted conversation's plan, says where it came from, and saves its ticks", async () => {
    const { repo } = await boot('#/c/c_plan')
    await screen.findByRole('heading', { level: 1, name: 'My plan' })
    fireEvent.click(screen.getByRole('button', { name: 'Conversation options' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete conversation' }))
    await waitFor(() => expect(location.hash).toBe('#/targets'))
    location.hash = '#/today'
    const plans = await screen.findByRole('region', { name: "This week's plan" })
    expect(within(plans).getByText('From the conversation My plan, which you deleted')).toBeTruthy()
    expect(within(plans).queryByRole('link', { name: /Open the conversation/ })).toBeNull()
    expect(within(plans).getByRole('checkbox', { name: /Tell two or three people/ })).toHaveProperty('checked', true)
    fireEvent.click(within(plans).getByRole('checkbox', { name: /Look at one job/ }))
    await waitFor(async () => {
      const [kept] = await repo.keptPlans.all()
      const card = kept.messages[0].blocks[0]
      expect(card.kind === 'card' && card.card.type === 'first-week' && card.card.done).toEqual(['tell', 'job'])
    })
  })
})

describe('Settings and the conversation stay in step', () => {
  it('Show checks: a change in Settings is what the conversation shows, and the other way round', async () => {
    const { repo } = await boot('#/settings')
    const sw = await screen.findByRole('switch', { name: /Show checks/ })
    fireEvent.click(sw)
    await waitFor(async () => expect((await repo.prefs()).showChecks).toBe(true))
    location.hash = '#/c/c_old'
    await screen.findByRole('heading', { level: 1, name: 'Old topic' })
    const inChat = screen.getByRole('switch', { name: 'Show checks' }) as HTMLInputElement
    expect(inChat.checked).toBe(true)
    expect(document.querySelector('.chat')?.getAttribute('data-checks')).toBe('on')
    fireEvent.click(inChat)
    await waitFor(async () => expect((await repo.prefs()).showChecks).toBe(false))
    location.hash = '#/settings'
    expect(((await screen.findByRole('switch', { name: /Show checks/ })) as HTMLInputElement).checked).toBe(false)
  })

  it('the theme applies at once, is saved, comes back on the next visit, and the conversation switch keeps it', async () => {
    const rt = localRuntime()
    const { repo } = await boot('#/settings', rt)
    const theme = await screen.findByRole('group', { name: 'Theme' })
    expect(within(theme).getByRole('button', { name: 'System' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(within(theme).getByRole('button', { name: 'Dark' }))
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    await waitFor(async () => expect((await repo.prefs()).theme).toBe('dark'))

    // The conversation's Show checks saves only its own choice.
    location.hash = '#/c/c_old'
    fireEvent.click(await screen.findByRole('switch', { name: 'Show checks' }))
    await waitFor(async () => expect(await repo.prefs()).toMatchObject({ showChecks: true, theme: 'dark' }))

    cleanup()
    document.documentElement.removeAttribute('data-theme')
    await boot('#/settings', rt)
    await waitFor(() => expect(document.documentElement.getAttribute('data-theme')).toBe('dark'))
    const again = await screen.findByRole('group', { name: 'Theme' })
    expect(within(again).getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(within(again).getByRole('button', { name: 'System' }))
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false)
    await waitFor(async () => expect((await repo.prefs()).theme).toBe('system'))
  })
})

describe('New conversation', () => {
  const pressNew = () => fireEvent.click(screen.getByRole('button', { name: 'New conversation' }))
  const startOne = async () => {
    fireEvent.click(await screen.findByRole('button', { name: 'What can you do?' }))
    await waitFor(() => expect(location.hash).toMatch(/^#\/c\/conv_/))
    return location.hash
  }

  it('twice gives two conversations, and from inside one opens a fresh one', async () => {
    const { repo } = await boot('#/today')
    await screen.findByRole('heading', { level: 1, name: 'Today' })
    pressNew()
    expect(await screen.findByRole('heading', { level: 1, name: 'New conversation' })).toBeTruthy()
    const first = await startOne()
    pressNew()
    await waitFor(() => expect(location.hash).toBe('#/c/new'))
    expect(await screen.findByRole('heading', { level: 1, name: 'New conversation' })).toBeTruthy()
    const second = await startOne()
    expect(second).not.toBe(first)
    expect((await repo.chats.list()).filter((h) => h.title === 'What can you do?')).toHaveLength(2)
  })

  it('from a stored conversation opens a fresh one', async () => {
    await boot('#/c/c_old')
    await screen.findByRole('heading', { level: 1, name: 'Old topic' })
    pressNew()
    expect(await screen.findByRole('heading', { level: 1, name: 'New conversation' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'What can you do?' })).toBeTruthy()
  })

  it("a job's address opens or continues that job's one conversation", async () => {
    const { repo } = await boot('#/c/new?job=tgt_1')
    await waitFor(() => expect(location.hash).toMatch(/^#\/c\/conv_/))
    const job = location.hash
    location.hash = '#/c/new'
    expect(await screen.findByRole('heading', { level: 1, name: 'New conversation' })).toBeTruthy()
    location.hash = '#/c/new?job=tgt_1'
    await waitFor(() => expect(location.hash).toBe(job))
    expect((await repo.chats.list()).filter((h) => h.topic.kind === 'job')).toHaveLength(1)
  })
})
