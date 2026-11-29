import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import readResumeJordan from '../../../fixtures/ai/readResume.jordan.json'
import { AiError } from '../../runtime/types'
import { aConversation, aRecord, aSource } from '../../test/builders'
import { chatLog as log, openChat } from '../../test/screens/chat'
import {
  CONFIRM_LATER,
  CRISIS_REPLY,
  DIRECTION_INTRO,
  GOT_A_JOB,
  HOW_ARE_YOU,
  JUST_ASK,
  MOOD_ACK,
  NOT_YET,
  PASTE_A_JOB,
  PLAN_INTRO,
  RESUME_OFFER,
  SAMPLE_WHILE,
  WELLBEING_DISMISSED
} from './copy'
import { START_ID } from './engine'

const resume = readFileSync(join(__dirname, '../../../fixtures/jordan/resume.txt'), 'utf8')
const ai = () => ({ readResume: JSON.parse(JSON.stringify(readResumeJordan)) })

afterEach(cleanup)
beforeEach(() => {
  location.hash = '#/start'
})

const start = (o: Parameters<typeof openChat>[0] = {}) => openChat({ start: true, ai: ai(), ...o })
// Reply groups are named after the question they answer, so the helper takes the newest group on the page.
const replies = () =>
  screen
    .getAllByRole('group')
    .filter((g) => g.classList.contains('ui-replies'))
    .at(-1)!
const pick = (name: string) => fireEvent.click(within(replies()).getByRole('button', { name }))
const attach = (text = resume, name = 'resume.txt') =>
  fireEvent.change(screen.getByLabelText('Resume file'), {
    target: { files: [new File([text], name, { type: 'text/plain' })] }
  })
const factsCard = async () => {
  const kicker = await screen.findByText('Facts found', {}, { timeout: 3000 })
  // A message that shows what Claude read says so in its footer.
  expect(kicker.closest('.ui-coach-msg')!.querySelector('.ui-msg-source')!.textContent).toBe(
    'Claude read this, then code checked it'
  )
  return kicker.closest('.ui-card') as HTMLElement
}
const announcer = () => screen.getByTestId('announcer')

describe('Getting started: how are you', () => {
  it('opens on the Career coach asking how things are, with four replies, before anything is saved', async () => {
    const { repo } = await start()
    expect(screen.getByRole('heading', { level: 1, name: 'Getting started' })).toBeTruthy()
    expect(within(log()).getByText(HOW_ARE_YOU)).toBeTruthy()
    expect(
      within(replies())
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['Just laid off', 'Been searching a while', 'Changing fields', 'Not now'])
    // Every coach message says who wrote it: these words are CareerOS's own, filled in from the person's facts.
    expect(within(log()).getAllByText('Written by CareerOS from your facts').length).toBeGreaterThan(0)
    // No starter prompts: the welcome's replies are the way in.
    expect(screen.queryByRole('group', { name: 'Suggestions' })).toBeNull()
    expect(await repo.chats.list()).toEqual([])
  })

  it.each([
    ['Just laid off', 'mood-laid-off'],
    ['Been searching a while', 'mood-searching'],
    ['Changing fields', 'mood-changing'],
    ['Not now', 'mood-skip']
  ] as const)('"%s" gets a short fixed acknowledgement, then the three ways to begin', async (label, id) => {
    const { repo } = await start()
    pick(label)
    expect(await within(log()).findByText(MOOD_ACK[id])).toBeTruthy()
    expect(within(log()).getByText(RESUME_OFFER)).toBeTruthy()
    expect(
      within(replies())
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['Add my resume', 'See a sample first', 'Just ask a question'])
    // Saved under its one id, with the pick locked, and the address names it.
    const conv = await repo.chats.get(START_ID)
    expect(conv?.title).toBe('Getting started')
    expect(conv?.messages[0].blocks).toContainEqual(expect.objectContaining({ kind: 'replies', picked: id }))
    expect(location.hash).toBe(`#/c/${START_ID}`)
  })

  it('opens the saved conversation when there is one, at its own address', async () => {
    const conv = aConversation({ id: START_ID, title: 'Getting started' })
    conv.messages.push({
      id: 'm1',
      at: conv.createdAt,
      from: 'coach',
      coach: 'career',
      blocks: [{ kind: 'sentences', items: [{ text: 'Saved before.', facts: [] }], leftOut: [], checkedAgainst: [] }]
    })
    await start({ data: { conversations: [conv] } })
    expect(await within(log()).findByText('Saved before.')).toBeTruthy()
    await waitFor(() => expect(location.hash).toBe(`#/c/${START_ID}`))
  })
})

describe('Getting started: the ways to begin', () => {
  it('See a sample first keeps the way back, sends nothing to Claude, and opens the sample', async () => {
    const { rt } = await start()
    pick('Not now')
    await within(log()).findByText(RESUME_OFFER)
    pick('See a sample first')
    expect(await within(log()).findByText(SAMPLE_WHILE)).toBeTruthy()
    await waitFor(() => expect(location.hash).toBe('#/sample'))
    expect(
      within(replies())
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['Add my resume', 'Just ask a question'])
    expect((rt as unknown as { calls?: unknown[] }).calls ?? []).toEqual([])
  })

  it('Just ask a question puts the person in the composer, and the honest reply answers', async () => {
    const { box } = await start()
    pick('Changing fields')
    await within(log()).findByText(RESUME_OFFER)
    pick('Just ask a question')
    expect(await within(log()).findByText(JUST_ASK)).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(box()))
    fireEvent.change(box(), { target: { value: 'How do I explain a gap?' } })
    fireEvent.keyDown(box(), { key: 'Enter' })
    expect(await within(log()).findByText(NOT_YET)).toBeTruthy()
  })

  it('Add my resume reads a file through the resume path, then a layoff gets the plan and the questions', async () => {
    const { repo } = await start()
    pick('Just laid off')
    await within(log()).findByText(RESUME_OFFER)
    pick('Add my resume')
    await within(log()).findByText(/Choose your resume file/)
    attach()
    const card = await factsCard()
    expect(within(log()).getByText(CONFIRM_LATER)).toBeTruthy()
    const n = (await repo.records.all()).length
    expect(n).toBe(readResumeJordan.records.length)
    expect(within(card).getByRole('heading', { level: 3, name: `${n} facts, ${n} waiting for you` })).toBeTruthy()
    expect(within(log()).getByText(PLAN_INTRO)).toBeTruthy()
    expect(screen.getByRole('list', { name: 'First-week plan' })).toBeTruthy()
    expect(within(log()).getByText(DIRECTION_INTRO)).toBeTruthy()
    expect(within(log()).queryByText(GOT_A_JOB)).toBeNull()
  })

  it('a file dropped on the conversation is read the same way', async () => {
    await start()
    pick('Been searching a while')
    await within(log()).findByText(RESUME_OFFER)
    const file = new File([resume], 'resume.txt', { type: 'text/plain' })
    fireEvent.drop(document.querySelector('.chat')!, { dataTransfer: { files: [file], types: ['Files'] } })
    await factsCard()
    // Everyone else is asked for a job instead of the plan.
    expect(within(log()).getByText(GOT_A_JOB)).toBeTruthy()
    expect(screen.queryByRole('list', { name: 'First-week plan' })).toBeNull()
  })

  it('pasted resume text is read only when asked, and the facts follow', async () => {
    const { box } = await start()
    pick('Not now')
    await within(log()).findByText(RESUME_OFFER)
    fireEvent.paste(box(), { clipboardData: { getData: () => resume } })
    fireEvent.change(box(), { target: { value: resume } })
    fireEvent.keyDown(box(), { key: 'Enter' })
    fireEvent.click(await screen.findByRole('button', { name: 'Add this to my profile' }))
    await factsCard()
    expect(within(log()).getByText(GOT_A_JOB)).toBeTruthy()
  })

  it('a read Claude cannot do says so in the conversation and points to Profile', async () => {
    await start({ ai: { readResume: new AiError('unavailable') } })
    pick('Just laid off')
    await within(log()).findByText(RESUME_OFFER)
    attach()
    expect(await within(log()).findByText(/You can add facts by hand on Profile/, {}, { timeout: 3000 })).toBeTruthy()
    expect(within(replies()).getByRole('button', { name: 'Open Profile' })).toBeTruthy()
    expect(screen.queryByText('Facts found')).toBeNull()
  })

  it('says a finished read once: the status line and the log, never the shared announcer too', async () => {
    await start()
    pick('Not now')
    await within(log()).findByText(RESUME_OFFER)
    attach()
    expect(await within(log()).findByText('Reading resume.txt…')).toBeTruthy()
    expect(announcer().textContent).toBe('')
    await factsCard()
    expect(announcer().textContent).toBe('')
    // The log says what was found, once.
    expect(within(log()).getAllByText(CONFIRM_LATER)).toHaveLength(1)
  })
})

describe('Facts found', () => {
  const read = async () => {
    const v = await start()
    pick('Not now')
    await within(log()).findByText(RESUME_OFFER)
    attach()
    return { ...v, card: await factsCard() }
  }

  it('groups the facts by role, newest first, each with its quote', async () => {
    const { card } = await read()
    const groups = within(card)
      .getAllByRole('heading', { level: 4 })
      .map((h) => h.textContent)
    expect(groups[0]).toMatch(/^Senior Product Manager, Monetization · Northwind Labs/)
    expect(groups.at(-1)).toMatch(/^More from resume\.txt/)
    expect(within(card).getAllByText(/^“/).length).toBeGreaterThan(0)
  })

  it('Confirm confirms one fact and every chip follows; Edit opens it in Details', async () => {
    const { repo, card, opened } = await read()
    const role = (await repo.records.all()).find((r) => r.kind === 'position' && r.title.includes('Monetization'))!
    fireEvent.click(
      within(card).getByRole('button', { name: 'Confirm Senior Product Manager, Monetization at Northwind Labs' })
    )
    await waitFor(async () => expect((await repo.records.get(role.id))?.prov.review).toBe('confirmed'))
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Edit'))
    fireEvent.click(
      within(card).getByRole('button', {
        name: 'Edit Senior Product Manager, Monetization at Northwind Labs in Details'
      })
    )
    expect(opened).toContainEqual({ kind: 'fact', id: role.id })
  })

  it('confirming in the conversation offers Undo, which puts the fact back to need the person’s OK', async () => {
    const { repo, card } = await read()
    const role = (await repo.records.all()).find((r) => r.kind === 'position' && r.title.includes('Monetization'))!
    fireEvent.click(
      within(card).getByRole('button', { name: 'Confirm Senior Product Manager, Monetization at Northwind Labs' })
    )
    expect(await screen.findByText(/You can change this later on Profile\./)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect((await repo.records.get(role.id))?.prov.review).toBe('unreviewed'))
  })

  it('Reject collapses the fact into "Rejected (1) · Undo", and Undo brings it back unconfirmed', async () => {
    const { repo, card } = await read()
    const skill = (await repo.records.all()).find((r) => r.kind === 'skill')!
    const name = skill.kind === 'skill' ? skill.name : ''
    fireEvent.click(within(card).getByRole('button', { name: `Reject ${name}` }))
    expect(await within(card).findByText(/Rejected \(1\)/)).toBeTruthy()
    expect(within(card).queryByRole('button', { name: `Reject ${name}` })).toBeNull()
    expect((await repo.records.get(skill.id))?.prov.review).toBe('rejected')
    const undo = within(card).getByRole('button', { name: /^Undo: bring back the rejected fact in / })
    await waitFor(() => expect(document.activeElement).toBe(undo))
    fireEvent.click(undo)
    await waitFor(async () => expect((await repo.records.get(skill.id))?.prov.review).toBe('unreviewed'))
    expect(await within(card).findByRole('button', { name: `Reject ${name}` })).toBeTruthy()
  })

  it('Confirm group confirms the facts in the source’s own words, and leaves a reworded one to confirm alone', async () => {
    const { repo, card } = await read()
    const group = within(card).getAllByRole('region')[0]
    const title = within(group)
      .getByRole('heading', { level: 4 })
      .textContent!.replace(/ · \d+$/, '')
    const ids = within(group)
      .getAllByRole('listitem')
      .map((li) => li.textContent)
    expect(ids.length).toBeGreaterThan(0)
    fireEvent.click(within(group).getByRole('button', { name: `Confirm group: ${title}` }))
    await waitFor(() => expect(within(group).queryByRole('button', { name: `Confirm group: ${title}` })).toBeNull())
    const records = await repo.records.all()
    const role = records.find((r) => r.kind === 'position' && r.title.includes('Monetization'))!
    const inGroup = records.filter((r) => r.id === role.id || (r.kind === 'achievement' && r.positionId === role.id))
    for (const r of inGroup) expect(r.prov.review).toBe(r.prov.changed ? 'unreviewed' : 'confirmed')
  })

  it('reads the live records: a fact confirmed elsewhere shows confirmed here', async () => {
    const records = [
      aRecord('skill', { id: 'rec_sql', name: 'SQL', review: 'unreviewed', prov: { sourceId: 'src_r' } })
    ]
    const conv = aConversation({ id: 'conv_f' })
    conv.messages.push({
      id: 'm1',
      at: conv.createdAt,
      from: 'coach',
      coach: 'career',
      blocks: [{ kind: 'card', card: { type: 'facts', sourceId: 'src_r' } }]
    })
    const { repo, remount } = await openChat({
      id: 'conv_f',
      data: { records, sources: [aSource({ id: 'src_r', name: 'cv.pdf' })], conversations: [conv] }
    })
    expect(await screen.findByRole('heading', { level: 3, name: '1 fact, 1 waiting for you' })).toBeTruthy()
    await repo.setReview('rec_sql', 'confirmed')
    remount()
    expect(await screen.findByRole('heading', { level: 3, name: '1 fact, all confirmed' })).toBeTruthy()
  })
})

describe('the First-week plan', () => {
  async function plan() {
    const v = await start()
    pick('Just laid off')
    await within(log()).findByText(RESUME_OFFER)
    attach()
    await factsCard()
    return { ...v, list: screen.getByRole('list', { name: 'First-week plan' }) }
  }

  it('is the fixed checklist, naming the most recent employer from its record, with the fact chip', async () => {
    const { list } = await plan()
    const boxes = within(list).getAllByRole('checkbox')
    expect(boxes.map((b) => (b as HTMLInputElement).labels?.[0].textContent)).toEqual([
      'Tell two or three people you trust what happened.',
      "Look at one job you're curious about.",
      'Write down your last day and the dates your pay and benefits end.',
      "Note three pieces of work at Northwind Labs you're proud of.",
      "Do one thing each day that isn't the search."
    ])
    expect(
      within(list).getByRole('button', { name: /^Fact: Senior Product Manager, Monetization at Northwind Labs\./ })
    ).toBeTruthy()
  })

  it('keeps its ticks after the conversation is opened again', async () => {
    const { list, repo, remount } = await plan()
    fireEvent.click(within(list).getAllByRole('checkbox')[0])
    await waitFor(async () => {
      const conv = await repo.chats.get(START_ID)
      const card = conv!.messages
        .flatMap((m) => m.blocks)
        .find((b) => b.kind === 'card' && b.card.type === 'first-week')
      expect(card).toEqual({ kind: 'card', card: { type: 'first-week', done: ['tell'] } })
    })
    remount()
    const again = await screen.findByRole('list', { name: 'First-week plan' })
    expect((within(again).getAllByRole('checkbox')[0] as HTMLInputElement).checked).toBe(true)
    expect((within(again).getAllByRole('checkbox')[1] as HTMLInputElement).checked).toBe(false)
  })

  it('"Look at a job" leads to the job path', async () => {
    const { list } = await plan()
    fireEvent.click(within(list).getByRole('button', { name: 'Look at a job' }))
    expect(await within(log()).findByText(PASTE_A_JOB)).toBeTruthy()
  })
})

describe('the questions carried over from the 1.x first run', () => {
  it('saves the role wanted and what the person won’t accept as the direction, and can be changed', async () => {
    const { repo } = await start()
    pick('Changing fields')
    await within(log()).findByText(RESUME_OFFER)
    attach()
    await factsCard()
    fireEvent.change(screen.getByLabelText('What kind of role do you want next?'), {
      target: { value: 'Product lead' }
    })
    fireEvent.change(screen.getByLabelText(/Anything you won't accept/), { target: { value: 'No relocation' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save answers' }))
    expect(await screen.findByText('You want: Product lead')).toBeTruthy()
    expect(screen.getByText("You won't accept: No relocation")).toBeTruthy()
    expect(await repo.direction()).toEqual({ wants: 'Product lead', limits: 'No relocation', skipped: false })
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Change answers'))
  })

  it('Changing fields offers Roles that fit before the questions, from the facts just read (#203)', async () => {
    await start()
    pick('Changing fields')
    await within(log()).findByText(RESUME_OFFER)
    attach()
    await factsCard()
    const roles = await screen.findByRole('group', { name: 'Roles your facts point to' })
    const questions = await screen.findByRole('group', { name: 'What you want next' }, { timeout: 3000 })
    expect(roles.compareDocumentPosition(questions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('Not now records the direction as skipped, as the 1.x first run did', async () => {
    const { repo } = await start()
    pick('Been searching a while')
    await within(log()).findByText(RESUME_OFFER)
    attach()
    const card = (await screen.findByText('Questions for you', {}, { timeout: 3000 })).closest(
      '.ui-card'
    ) as HTMLElement
    fireEvent.click(within(card).getByRole('button', { name: 'Not now' }))
    expect(await within(card).findByText(/^Skipped/)).toBeTruthy()
    expect(await repo.direction()).toEqual({ wants: '', limits: '', skipped: true })
  })
})

describe('wellbeing', () => {
  it('words of crisis get the fixed reply and support lines; "I’m safe" folds them away and keeps them', async () => {
    const { box, repo } = await start()
    pick('Just laid off')
    await within(log()).findByText(RESUME_OFFER)
    fireEvent.change(box(), { target: { value: "I don't want to be alive anymore" } })
    fireEvent.keyDown(box(), { key: 'Enter' })
    expect(await within(log()).findByText(CRISIS_REPLY)).toBeTruthy()
    expect(within(log()).getByText(/call or text 988/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: "I'm safe" }))
    expect(await within(log()).findByText(WELLBEING_DISMISSED)).toBeTruthy()
    expect(within(log()).getByText('Show the support lines')).toBeTruthy()
    const conv = await repo.chats.get(START_ID)
    expect(JSON.stringify(conv)).toContain('"dismissed":true')
  })
})
