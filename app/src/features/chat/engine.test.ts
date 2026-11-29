import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Block, Message } from '../../model/types'
import { aPersonMessage, aRecord, AT } from '../../test/builders'
import {
  CAREER_HELLO,
  FOR_NOW,
  JOBS_LATER,
  NOT_YET,
  SAW_LINK,
  SAW_POSTING,
  SAW_RESUME,
  SAW_TEXT,
  SKILL_HELLO,
  yourRole
} from './copy'
import { guidedEngine as engine } from './engine'

const posting = readFileSync(join(__dirname, '../../../fixtures/postings/acme-senior-pm.txt'), 'utf8')
const resume = readFileSync(join(__dirname, '../../../fixtures/jordan/resume.txt'), 'utf8')
const ctx = { coach: 'career' as const, records: [] }
const texts = (blocks: Block[]) => blocks.flatMap((b) => (b.kind === 'sentences' ? b.items.map((i) => i.text) : []))
const repliesOf = (blocks: Block[]) => blocks.find((b) => b.kind === 'replies')
const pasted = (as: 'link' | 'text', text: string, id = 'm_paste'): Message => ({
  id,
  at: AT,
  from: 'person',
  blocks: [{ kind: 'pasted', as, text }]
})
const said = (turn: ReturnType<typeof engine.answer>) => {
  if (turn.kind !== 'say') throw new Error(`expected say, got ${turn.kind}`)
  return turn.blocks
}

describe('guided engine', () => {
  it('welcomes with the coach and what it can do now, citing no facts when there is no profile', () => {
    const blocks = engine.welcome(ctx)
    expect(texts(blocks)).toEqual([CAREER_HELLO, FOR_NOW])
    expect(blocks.every((b) => b.kind !== 'sentences' || b.items.every((i) => i.facts.length === 0))).toBe(true)
    expect(texts(engine.welcome({ ...ctx, coach: 'skill' }))[0]).toBe(SKILL_HELLO)
  })

  it('names the current role from the records, citing that record', () => {
    const old = aRecord('position', {
      id: 'p_old',
      organization: 'Globex',
      title: 'Analyst',
      start: '2015',
      end: '2019'
    })
    const now = aRecord('position', {
      id: 'p_now',
      organization: 'Northwind',
      title: 'Lead',
      start: '2019',
      end: 'present'
    })
    const gone = aRecord('position', { id: 'p_gone', organization: 'Initech', title: 'Boss', review: 'rejected' })
    const [b] = engine.welcome({ ...ctx, records: [old, gone, now] })
    expect(b.kind === 'sentences' && b.items[1]).toEqual({ text: yourRole('Lead', 'Northwind'), facts: ['p_now'] })
  })

  it('answers an open question honestly, with the guided actions', () => {
    const blocks = said(engine.answer(aPersonMessage('Should I take the Acme offer?'), ctx))
    expect(texts(blocks)).toEqual([NOT_YET, FOR_NOW])
    expect(repliesOf(blocks)).toEqual({ kind: 'replies', options: ['add-resume', 'look-at-job', 'what-can-you-do'] })
  })

  it.each([
    ['a link', pasted('link', 'https://acme.example/jobs/1'), SAW_LINK, ['read-job', 'read-page', 'just-talk']],
    ['a posting', pasted('text', posting), SAW_POSTING, ['read-as-job', 'just-talk']],
    ['a resume', pasted('text', resume), SAW_RESUME, ['add-to-profile', 'just-talk']]
  ])('offers replies for %s, about that message, and reads nothing yet', (_, msg, line, options) => {
    const blocks = said(engine.answer(msg, ctx))
    expect(texts(blocks)).toEqual([line])
    expect(repliesOf(blocks)).toEqual({ kind: 'replies', options, about: 'm_paste' })
  })

  it('keeps other pasted text as material', () => {
    const blocks = said(engine.answer(pasted('text', 'Hi Sam, as Director of Platform you will know.'), ctx))
    expect(texts(blocks)[0]).toBe(SAW_TEXT)
    expect(repliesOf(blocks)).toEqual({ kind: 'replies', options: ['what-can-you-do'] })
  })

  it('reads only after the person picks, through the profile path', () => {
    const link = pasted('link', 'https://jordan.example/about')
    expect(engine.pick('read-page', link, ctx)).toEqual({
      kind: 'read',
      read: { kind: 'link', url: 'https://jordan.example/about' }
    })
    const text = pasted('text', resume)
    expect(engine.pick('add-to-profile', text, ctx)).toEqual({ kind: 'read', read: { kind: 'text', text: resume } })
    expect(
      said(engine.pick('read-job', link, ctx)).some((b) => b.kind === 'sentences' && b.items[0].text === JOBS_LATER)
    ).toBe(true)
    expect(engine.pick('open-jobs', undefined, ctx)).toEqual({ kind: 'go', hash: '#/targets' })
    expect(engine.pick('open-profile', undefined, ctx)).toEqual({ kind: 'go', hash: '#/profile' })
  })

  it('adds a divider when a coach joins, then the coach says hello', () => {
    const blocks = engine.joined('skill', { ...ctx, coach: 'skill' })
    expect(blocks[0]).toEqual({ kind: 'divider', coach: 'skill' })
    expect(texts(blocks)).toEqual([SKILL_HELLO])
  })

  it('after a read, says what the profile said and shows the source as a card', () => {
    expect(engine.afterRead({ text: 'Found 9 facts.', sourceId: 'src_9' }, ctx)).toEqual([
      expect.objectContaining({ kind: 'sentences', items: [{ text: 'Found 9 facts.', facts: [] }] }),
      { kind: 'card', card: { type: 'source', sourceId: 'src_9' } }
    ])
    expect(texts(engine.afterRead({ text: null, stopped: true }, ctx))).toHaveLength(1)
  })

  it('suggests adding a resume only when there is no profile', () => {
    expect(engine.suggestions(ctx)).toContain('add-resume')
    expect(engine.suggestions({ ...ctx, records: [aRecord('skill', { id: 'k', name: 'SQL' })] })).not.toContain(
      'add-resume'
    )
  })
})
