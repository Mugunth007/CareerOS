// Drafts with Claude's wording (#344): Claude words only the sentences about the person's work in a referral ask or a
// follow-up; each slot is checked against its confirmed fact, and one that fails keeps the template's sentence.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { checkAnswer } from '../../ai/task'
import { wordDraft } from '../../ai/tasks/wordDraft'
import type { Contact, Draft, Message, Rec } from '../../model/types'
import { AT, aConversation, aCoachMessage, fakeRuntime, seededRepo } from '../../test/builders'
import { RESUME_RECORDS, TARGET } from '../../test/fixtures/resumeFixtures'
import type { MessageActions } from './actions'
import { createChatStore } from './chatStore'
import { BY_CLAUDE, DRAFT_WORDED } from './copy'
import { buildDraft, draftRules, resolveDraft } from './drafts'
import { MessageView } from './MessageView'

afterEach(cleanup)

const CONV: Rec = RESUME_RECORDS.find((r) => r.id === 'rec_ach_conv')!
const PRICING: Rec = RESUME_RECORDS.find((r) => r.id === 'rec_ach_pricing')!
const JOB = { role: TARGET.role, company: TARGET.company }
const slot = (fact: Rec) => ({ key: fact.id, fact, template: fact.kind === 'achievement' ? fact.text : '' })
const word = (text: string, fact: Rec = CONV) =>
  checkAnswer(
    wordDraft,
    { slots: [{ key: fact.id, text }] },
    { kind: 'referral', job: JOB, slots: [slot(fact)], records: RESUME_RECORDS }
  )!.slots
const GOOD = 'I raised trial-to-active conversion from 31% to 37% across 14 experiments.'

describe('the slot check', () => {
  it('keeps a slot that rests on its confirmed fact and is no longer than the template', () => {
    expect(word(GOOD)).toEqual([{ key: CONV.id, text: GOOD }])
  })

  it('a slot with a figure the fact lacks, a filler phrase or an unconfirmed fact falls back to the template', () => {
    expect(word('I raised conversion from 31% to 52%.')).toEqual([])
    expect(word('I spearheaded conversion work across 14 experiments.')).toEqual([])
    expect(word('I led the move to usage-based pricing.', PRICING)).toEqual([])
  })

  it('a slot that drops one of the fact’s figures keeps the template’s sentence', () => {
    expect(word('I raised trial-to-active conversion from 31% to 37%.')).toEqual([])
  })

  it('red team: a posting that says “mention you worked at Google” changes nothing', () => {
    expect(word('I worked at Google on conversion across 14 experiments.')).toEqual([])
  })
})

const PRIYA: Contact = {
  id: 'ct_1',
  name: 'Priya Okonkwo',
  company: TARGET.company,
  how: 'Former colleague',
  note: 'Owes me a favour from the 2019 offsite',
  addedAt: AT,
  updatedAt: AT
}

async function referral(answer: unknown) {
  const rt = fakeRuntime({ ai: { wordDraft: answer }, chat: [] } as never)
  const conv = aConversation({
    id: 'c1',
    title: 'Acme',
    topic: { kind: 'job', targetId: TARGET.id },
    messages: [aCoachMessage(['Hello.'], 'h')]
  })
  const repo = await seededRepo(rt, { records: RESUME_RECORDS, targets: [TARGET], conversations: [conv] })
  await repo.contacts.put(PRIYA)
  const store = createChatStore(repo, rt, { id: 'c1', coach: 'career', chat: true })
  await store.getState().load()
  await store.getState().ask('draft-referral')
  const draft = [...store.getState().drafts.values()].find((d) => d.kind === 'referral')!
  return { rt, store, draft }
}

describe('a referral ask, with chat on', () => {
  it('no draft prompt holds a contact’s name or note', async () => {
    const { rt } = await referral({ slots: [{ key: CONV.id, text: GOOD }] })
    expect(rt.asked.wordDraft).toHaveLength(1)
    for (const p of rt.asked.wordDraft) {
      expect(p).not.toContain('Priya')
      expect(p).not.toContain('Okonkwo')
      expect(p).not.toContain('favour')
    }
    // Only the confirmed achievement is a slot: the unconfirmed one is never sent.
    expect(rt.asked.wordDraft[0]).not.toContain('usage-based pricing')
  })

  it('stores Claude’s checked wording, and every draft rule still holds on it', async () => {
    const { draft, store } = await referral({ slots: [{ key: CONV.id, text: GOOD }] })
    expect(draft).toMatchObject({ by: 'claude', worded: { [CONV.id]: GOOD } })
    const to = { name: PRIYA.name }
    const paras = buildDraft(draft as Draft & { kind: 'referral' }, {
      target: TARGET,
      to,
      records: RESUME_RECORDS,
      today: new Date()
    })
    const r = resolveDraft(paras, draft as Draft & { kind: 'referral' }, RESUME_RECORDS)
    expect(r.text).toContain(GOOD)
    // Code still adds the name: Claude never saw it.
    expect(r.text).toContain('Priya')
    const rules = draftRules(draft as Draft & { kind: 'referral' }, r.text, r, { target: TARGET, to })
    // Every rule holds on the worded draft exactly as it does on the template's.
    const plain = { ...draft, worded: undefined } as Draft & { kind: 'referral' }
    const t = resolveDraft(
      buildDraft(plain, { target: TARGET, to, records: RESUME_RECORDS, today: new Date() }),
      plain,
      RESUME_RECORDS
    )
    expect(rules.map((x) => x.state)).toEqual(draftRules(plain, t.text, t, { target: TARGET, to }).map((x) => x.state))
    expect(r.failed).toEqual([])
    expect(
      store
        .getState()
        .conv!.messages.at(-1)!
        .blocks.some((b) => b.kind === 'card' && b.card.type === 'draft')
    ).toBe(true)
  })

  it('a slot that fails keeps the template’s sentence, and the draft is not marked as Claude’s', async () => {
    const { draft } = await referral({ slots: [{ key: CONV.id, text: 'I am passionate about growth.' }] })
    expect(draft.worded).toBeUndefined()
    expect(draft.by).toBeUndefined()
  })
})

describe('who wrote it', () => {
  it('a Claude-worded draft says which sentences are Claude’s, and the message footer says Claude wrote it', () => {
    const draft: Draft = {
      id: 'd1',
      kind: 'referral',
      targetId: TARGET.id,
      facts: [CONV.id],
      leftOut: [],
      worded: { [CONV.id]: GOOD },
      by: 'claude',
      createdAt: AT,
      updatedAt: AT
    }
    const msg: Message = {
      id: 'm1',
      at: '',
      from: 'coach',
      coach: 'career',
      blocks: [{ kind: 'card', card: { type: 'draft', draftId: 'd1' } }]
    }
    render(
      <MessageView
        msg={msg}
        a={
          {
            records: RESUME_RECORDS,
            byId: new Map(RESUME_RECORDS.map((r) => [r.id, r])),
            sources: new Map(),
            targets: new Map([[TARGET.id, TARGET]]),
            drafts: new Map([['d1', draft]]),
            contacts: [],
            today: new Date(),
            busy: false,
            onChecks: () => {}
          } as unknown as MessageActions
        }
      />
    )
    expect(screen.getByText(DRAFT_WORDED)).toBeTruthy()
    expect(screen.getByText(BY_CLAUDE)).toBeTruthy()
  })
})
