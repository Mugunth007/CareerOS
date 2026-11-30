// The narrower-question fallback (#330): when a Claude-written message is replaced, and what each button does.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Message } from '../../model/types'
import { aConversation } from '../../test/builders'
import { RESUME_RECORDS, FIT, TARGET } from '../../test/fixtures/resumeFixtures'
import { CUT_OFF, FALLBACK, FALLBACK_NEXT, FALLBACK_RETURNER, NARROWER, REPLY_WORDS } from './copy'
import { guidedEngine } from './engine'
import { storedBlocks } from './fallback'
import { MessageView } from './MessageView'
import type { MessageActions } from './actions'

afterEach(cleanup)

const said = (n: number) => Array.from({ length: n }, (_, i) => ({ text: `Sentence ${i}.`, facts: [] }))
const failed = (n: number) => Array.from({ length: n }, () => ({ rule: 'number-not-in-records' as const }))

describe('when a message falls back', () => {
  it('3 of 5 sentences failing gives the fallback, with the rules kept and no text of theirs', () => {
    const blocks = storedBlocks({ shown: said(2), leftOut: failed(3), truncated: false }, 'topic')
    expect(blocks[0]).toEqual({
      kind: 'sentences',
      items: [
        { text: FALLBACK, facts: [] },
        { text: FALLBACK_NEXT, facts: [] }
      ],
      leftOut: failed(3),
      checkedAgainst: [],
      quiet: true
    })
    expect(blocks[1]).toEqual({ kind: 'replies', options: NARROWER.topic })
    expect(JSON.stringify(blocks)).not.toContain('Sentence 0')
  })

  it('2 of 5 failing gives the message, with the left-out line', () => {
    const blocks = storedBlocks({ shown: said(3), leftOut: failed(2), truncated: false }, 'job')
    expect(blocks).toHaveLength(1)
    expect(blocks[0]).toMatchObject({ kind: 'sentences', leftOut: failed(2) })
    expect(blocks[0]).not.toHaveProperty('quiet')
  })

  it('a truncated answer falls back even when every sentence passed, and says it ended early (#455)', () => {
    const blocks = storedBlocks({ shown: said(4), leftOut: [], truncated: true }, 'job')
    expect(blocks[1]).toEqual({ kind: 'replies', options: NARROWER.job })
    expect(JSON.stringify(blocks[0])).toContain(CUT_OFF)
    expect(JSON.stringify(blocks[0])).not.toContain(FALLBACK)
  })

  it("the miss is the coach's, never the person's, and the topic buttons are not only posting tools (#455)", () => {
    for (const line of [FALLBACK, CUT_OFF, FALLBACK_RETURNER]) expect(line).toMatch(/my miss, not yours/)
    expect(FALLBACK).not.toMatch(/your facts/)
    expect(NARROWER.topic).not.toContain('look-at-job')
  })

  it('a returner gets the break help first, and no line about thin facts (#455)', () => {
    const blocks = storedBlocks({ shown: said(1), leftOut: failed(3), truncated: false }, 'topic', undefined, true)
    expect(JSON.stringify(blocks[0])).toContain(FALLBACK_RETURNER)
    expect(blocks[1]).toEqual({ kind: 'replies', options: NARROWER.returner })
    expect(NARROWER.returner[0]).toBe('explain-break')
  })

  it('a distress reply with failures shows no fallback and no left-out line', () => {
    const blocks = storedBlocks({ shown: said(1), leftOut: failed(3), truncated: true }, 'topic', 'distress')
    expect(blocks).toHaveLength(1)
    expect(blocks[0]).toMatchObject({ kind: 'sentences', items: said(1), quiet: true })
    const msg: Message = { id: 'm1', at: '', from: 'coach', coach: 'career', blocks }
    render(<MessageView msg={msg} a={{ records: [], sources: new Map() } as unknown as MessageActions} />)
    expect(screen.queryByText(/I kept this|I left out/)).toBeNull()
    expect(screen.getByText('Sentence 0.')).toBeTruthy()
  })
})

describe('each narrower question runs a real action', () => {
  const jobConv = aConversation({ id: 'conv_job', title: 'Acme', topic: { kind: 'job', targetId: TARGET.id } })
  const ctx = {
    coach: 'career' as const,
    records: RESUME_RECORDS,
    targets: new Map([[TARGET.id, TARGET]]),
    fits: new Map([[TARGET.id, FIT]]),
    answers: [],
    contacts: [],
    drafts: new Map(),
    direction: null
  }
  for (const [type, ids] of Object.entries(NARROWER))
    for (const id of ids)
      it(`${type}: "${REPLY_WORDS[id]}" is answered by the guided engine`, () => {
        const conv = type === 'job' ? jobConv : aConversation({ id: 'conv_topic' })
        const turn = guidedEngine.pick(id, undefined, { ...ctx, conv })
        // Every one is a real turn: what the engine says, or where it goes.
        expect(turn.kind).toBe('say')
        if (turn.kind === 'say') expect(turn.blocks.length).toBeGreaterThan(0)
      })
})
