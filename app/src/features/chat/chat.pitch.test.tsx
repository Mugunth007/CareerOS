// The pitch (#337): "Tell me about yourself" from confirmed facts only, written by Claude and checked, or by code.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AiError } from '../../ai/errors'
import { checkAnswer } from '../../ai/task'
import { draftPitch } from '../../ai/tasks/draftPitch'
import { checkPitch, checkPitchEdit, templatePitch } from '../../honesty/pitch'
import type { Draft, Message, Rec } from '../../model/types'
import { aConversation, aCoachMessage, fakeRuntime, seededRepo } from '../../test/builders'
import { RESUME_RECORDS, TARGET } from '../../test/fixtures/resumeFixtures'
import type { MessageActions } from './actions'
import { createChatStore } from './chatStore'
import { CAREER_HELLO, COPY, PITCH_INTRO, PITCH_TEMPLATE_NOTE, REPLY_WORDS } from './copy'
import { MessageView } from './MessageView'

afterEach(cleanup)

// Jordan: rec_ach_conv and rec_skill_sql are confirmed; rec_ach_pricing and the roles are not, until a test says so.
const confirm = (ids: string[]) =>
  RESUME_RECORDS.map((r): Rec => (ids.includes(r.id) ? { ...r, prov: { ...r.prov, review: 'confirmed' } } : r))
const RECS = confirm(['rec_pos_growth', 'rec_ach_conv', 'rec_skill_sql'])
const ctx = { records: RECS }
const CONV = 'I raised trial-to-active conversion from 31% to 37% across 14 experiments. [f:rec_ach_conv]'

describe('the pitch’s rules', () => {
  it('keeps a sentence that rests on a confirmed fact, and takes its markers out', () => {
    expect(checkPitch([CONV], ctx)).toEqual({
      sentences: [
        { text: 'I raised trial-to-active conversion from 31% to 37% across 14 experiments.', facts: ['rec_ach_conv'] }
      ],
      dropped: []
    })
  })

  it('drops "passionate" and "spearheaded"', () => {
    const r = checkPitch(
      [
        'I am passionate about growth. [f:rec_ach_conv]',
        'I spearheaded trial-to-active conversion work across 14 experiments. [f:rec_ach_conv]'
      ],
      ctx
    )
    expect(r.sentences).toEqual([])
    expect(r.dropped).toEqual(['filler', 'filler'])
  })

  it('a pitch over 120 words keeps only what fits', () => {
    const long = Array.from({ length: 12 }, () => CONV)
    const r = checkPitch(long, ctx)
    expect(
      r.sentences
        .map((s) => s.text)
        .join(' ')
        .split(/\s+/).length
    ).toBeLessThanOrEqual(120)
    expect(r.dropped).toContain('over-limit')
  })

  it('a sentence on a fact not confirmed is dropped: the pitch rests on confirmed facts only', () => {
    expect(checkPitch(['I led the migration to usage-based pricing. [f:rec_ach_pricing]'], ctx).dropped).toEqual([
      'unsent-record'
    ])
  })

  it('a sentence that uses the target job’s title as the person’s own role is dropped', () => {
    const r = checkPitch([`I am a ${TARGET.role} at ${TARGET.company}. [f:rec_pos_growth]`], {
      ...ctx,
      job: { company: TARGET.company, role: TARGET.role }
    })
    expect(r.dropped).toHaveLength(1)
  })

  it('a team’s work, or total years the person never gave, is dropped', () => {
    expect(checkPitch(['We ran 14 experiments on conversion. [f:rec_ach_conv]'], ctx).dropped).toEqual(['not-own'])
    expect(checkPitch(['I have 12 years in product. [f:rec_pos_growth]'], ctx).dropped).toEqual(['years'])
  })

  it('the task’s check holds a scripted answer to the same rules', () => {
    const out = checkAnswer(
      draftPitch,
      { sentences: [CONV, 'I am a results-driven leader. [f:rec_pos_growth]'] },
      { records: RECS, bridgeTerms: [], wants: '' }
    )!
    expect(out.sentences).toEqual([CONV.replace('. [f:', '. [f:')])
    expect(out.dropped).toEqual(['filler'])
  })

  it('the template uses only confirmed facts, and passes its own check', () => {
    const r = templatePitch({ records: RECS, wants: 'a product role in payments' })
    expect(r.dropped).toEqual([])
    expect(
      r.sentences.flatMap((s) => s.facts).every((id) => RECS.find((x) => x.id === id)?.prov.review === 'confirmed')
    ).toBe(true)
    expect(r.sentences.at(-1)?.text).toBe('Next, I am looking for a product role in payments.')
  })

  it('a role with no end date is said neutrally, never "I work" (#465)', () => {
    const recs = RECS.map((r) => (r.id === 'rec_pos_growth' && r.kind === 'position' ? { ...r, end: '' } : r))
    const first = templatePitch({ records: recs, wants: '' }).sentences[0]?.text
    expect(first).toMatch(/^My most recent role is /)
  })

  it('an edit is held to the same rules', () => {
    const built = 'I raised trial-to-active conversion from 31% to 37% across 14 experiments.'
    expect(checkPitchEdit(`${built} I spearheaded growth.`, built, ctx)).toBe('filler')
    expect(checkPitchEdit(`${built} I love this work.`, built, ctx)).toBeUndefined()
  })
})

async function storeWith(o: { chat: boolean; ai?: Record<string, unknown> }) {
  const rt = fakeRuntime({ ai: o.ai ?? {}, ...(o.chat ? { chat: [] } : {}) } as never)
  const repo = await seededRepo(rt, {
    records: RECS,
    conversations: [aConversation({ id: 'c1', messages: [aCoachMessage([CAREER_HELLO], 'h')] })]
  })
  const store = createChatStore(repo, rt, { id: 'c1', coach: 'career', chat: o.chat })
  await store.getState().load()
  await store.getState().ask('my-pitch')
  const last = store.getState().conv!.messages.at(-1)!
  const pitch = [...store.getState().drafts.values()].find((d) => d.kind === 'pitch')
  return { rt, store, last, pitch }
}

describe('asking for the pitch', () => {
  it('guided: the template from confirmed facts, saved in drafts, with a Pitch card', async () => {
    const { last, pitch, rt } = await storeWith({ chat: false })
    expect(REPLY_WORDS['my-pitch']).toBeTruthy()
    expect(rt.prompts).toEqual([])
    expect(pitch).toMatchObject({ kind: 'pitch', targetId: '' })
    expect(pitch?.by).toBeUndefined()
    expect(JSON.stringify(last)).toContain(PITCH_TEMPLATE_NOTE)
    expect(last.blocks.some((b) => b.kind === 'card' && b.card.type === 'pitch')).toBe(true)
  })

  it('with chat on: Claude writes it, and only checked sentences are kept', async () => {
    const { pitch, last, rt } = await storeWith({
      chat: true,
      ai: { draftPitch: { sentences: [CONV, 'I am passionate about growth. [f:rec_ach_conv]'] } }
    })
    expect(rt.asked.draftPitch).toHaveLength(1)
    // Only confirmed facts are in the prompt.
    expect(rt.asked.draftPitch[0]).not.toContain('rec_ach_pricing')
    expect(pitch).toMatchObject({ kind: 'pitch', by: 'claude', sentences: [{ facts: ['rec_ach_conv'] }] })
    expect(JSON.stringify(last)).toContain(PITCH_INTRO)
    expect(JSON.stringify(last)).not.toContain(PITCH_TEMPLATE_NOTE)
  })

  it('with Claude unavailable: the template', async () => {
    const { pitch } = await storeWith({ chat: true, ai: { draftPitch: new AiError('unavailable') } })
    expect(pitch?.kind).toBe('pitch')
    expect(pitch?.by).toBeUndefined()
    expect(pitch?.sentences?.length).toBeGreaterThan(0)
  })
})

describe('the Pitch card', () => {
  const pitch: Draft = {
    id: 'd1',
    kind: 'pitch',
    targetId: '',
    facts: ['rec_ach_conv', 'rec_ach_pricing'],
    leftOut: [],
    sentences: [
      { text: 'I raised conversion from 31% to 37%.', facts: ['rec_ach_conv'] },
      { text: 'I led the migration to usage-based pricing.', facts: ['rec_ach_pricing'] }
    ],
    createdAt: '',
    updatedAt: ''
  }
  const msg: Message = {
    id: 'm1',
    at: '',
    from: 'coach',
    coach: 'career',
    blocks: [{ kind: 'card', card: { type: 'pitch', draftId: 'd1' } }]
  }
  const view = (records: Rec[], over: Partial<Draft> = {}) =>
    render(
      <MessageView
        msg={msg}
        a={
          {
            records,
            byId: new Map(records.map((r) => [r.id, r])),
            sources: new Map(),
            targets: new Map(),
            drafts: new Map([['d1', { ...pitch, ...over }]]),
            busy: false,
            onDraftCopied: () => {},
            onEditDraft: () => {},
            onOpenText: () => {},
            onConfirm: () => {},
            onLeaveOut: () => {},
            onChecks: () => {}
          } as unknown as MessageActions
        }
      />
    )

  it('a sentence on an unconfirmed fact waits, and never reaches Copy', () => {
    const { container } = view(RECS)
    expect(container.querySelector('.ui-letter')?.textContent).toBe('I raised conversion from 31% to 37%.')
    expect(screen.getByText('Confirm this first')).toBeTruthy()
    expect(screen.getByRole('button', { name: COPY }).getAttribute('aria-disabled')).toBe('true')
  })

  it('once confirmed, it joins the pitch; a fact rejected later drops its sentence', () => {
    view(confirm(['rec_ach_conv', 'rec_ach_pricing']))
    expect(screen.getByText(/usage-based pricing/)).toBeTruthy()
    cleanup()
    const rejected = RECS.map((r) =>
      r.id === 'rec_ach_conv' ? { ...r, prov: { ...r.prov, review: 'rejected' as const } } : r
    )
    view(rejected, { sentences: [pitch.sentences![0]], facts: ['rec_ach_conv'] })
    expect(screen.queryByText(/31% to 37%/)).toBeNull()
  })

  it('an edit with a stock phrase says which rule it breaks, and Copy waits', () => {
    view(RECS, { edited: 'I spearheaded growth.', sentences: [pitch.sentences![0]] })
    expect(screen.getByText('Your edit uses a stock phrase instead of what you did.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: COPY }))
    expect(screen.getByRole('button', { name: COPY }).getAttribute('aria-disabled')).toBe('true')
  })
})
