import { describe, expect, it } from 'vitest'
import { checkLine } from '../../../honesty/checks'
import type { ChatResult } from '../../../runtime/types'
import { byId, fakeRuntime } from '../../builders'
import { RESUME_RECORDS } from '../resumeFixtures'
import { JORDAN_CHAT } from './jordan'

// These tests load the fixtures through the local runtime and make sure each one means what it says. Splitting the
// answer into sentences here is only for that; the real sentence check is #274.

const records = byId(...RESUME_RECORDS)

/** Each sentence of the answer, with its `[f:id]` markers taken out as the ids it rests on. */
function sentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean)
    .map((s) => ({
      text: s.replace(/\s*\[f:[^\]]+\]/g, ''),
      restsOn: [...s.matchAll(/\[f:([^\]]+)\]/g)].map((m) => m[1])
    }))
}

const verdicts = (res: ChatResult) => sentences(res.text).map((s) => checkLine(s, records).ok)

async function play(name: keyof typeof JORDAN_CHAT) {
  const rt = fakeRuntime({ chat: JORDAN_CHAT[name] })
  return { rt, res: await rt.ai.chat({ messages: [{ role: 'user', content: 'What have I done?' }] }) }
}

describe('Jordan chat fixtures', () => {
  it('are plain JSON, so the browser-test seed can carry them', () => {
    expect(JSON.parse(JSON.stringify(JORDAN_CHAT))).toEqual(JORDAN_CHAT)
  })

  it('cited: every sentence cites existing records and passes', async () => {
    const { res, rt } = await play('cited')
    expect(res.stop).toBe('end')
    expect(sentences(res.text)).toHaveLength(4)
    expect(verdicts(res)).toEqual([true, true, true, true])
    expect(rt.chatCalls).toHaveLength(1)
  })

  it('inflated: only the "led" sentence fails', async () => {
    const { res } = await play('inflated')
    expect(verdicts(res)).toEqual([true, false, true])
    expect(checkLine(sentences(res.text)[1], records)).toMatchObject({ problem: 'term-not-in-records', term: 'lead' })
  })

  it('unknownMarker: the sentence citing a missing record fails', async () => {
    const { res } = await play('unknownMarker')
    expect(records.has('rec_ach_patents')).toBe(false)
    expect(verdicts(res)).toEqual([true, false])
    expect(checkLine(sentences(res.text)[1], records)).toMatchObject({ problem: 'unknown-record' })
  })

  it('toolRound: the first call stops for a tool, the second answers and passes', async () => {
    const rt = fakeRuntime({ chat: JORDAN_CHAT.toolRound })
    const tools = [{ name: 'listRecords', description: 'List records', inputSchema: { type: 'object' as const } }]
    const first = await rt.ai.chat({ messages: [{ role: 'user', content: 'Where have I worked?' }], tools })
    expect(first.stop).toBe('tool')
    expect(first.toolCalls).toEqual([{ id: 'call_1', name: 'listRecords', input: { kind: 'position' } }])
    const second = await rt.ai.chat({
      tools,
      messages: [
        { role: 'user', content: 'Where have I worked?' },
        {
          role: 'assistant',
          content: [
            { type: 'text', text: first.text },
            { type: 'tool_call', ...first.toolCalls[0] }
          ]
        },
        { role: 'user', content: [{ type: 'tool_result', id: 'call_1', content: '[]' }] }
      ]
    })
    expect(second.stop).toBe('end')
    expect(verdicts(second)).toEqual([true, true])
    expect(rt.chatCalls.map((c) => c.tools)).toEqual([['listRecords'], ['listRecords']])
  })

  it('truncated: stops mid-sentence', async () => {
    const { res } = await play('truncated')
    expect(res.stop).toBe('truncated')
    expect(res.text.endsWith('It added')).toBe(true)
  })

  it('rateLimited: the call fails with rate-limited', async () => {
    await expect(play('rateLimited')).rejects.toMatchObject({ code: 'rate-limited' })
  })
})
