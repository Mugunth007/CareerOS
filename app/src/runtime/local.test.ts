import { afterEach, describe, expect, test, vi } from 'vitest'
import { localRuntime } from './local'
import { AiError, type ChatRequest } from './types'

test('local store round-trips and lists', async () => {
  const rt = localRuntime()
  await rt.store.put('targets', 'a', { id: 'a' })
  expect(await rt.store.get('targets', 'a')).toEqual({ id: 'a' })
  expect(await rt.store.list('targets')).toHaveLength(1)
  await rt.store.remove('targets', 'a')
  expect(await rt.store.get('targets', 'a')).toBeNull()
})

test('local ai answers by task name and throws seeded errors', async () => {
  const rt = localRuntime({ ai: { readResume: { records: [] }, assessFit: new AiError('declined') } })
  expect(await rt.ai.json('readResume', 'x')).toEqual({ records: [] })
  await expect(rt.ai.json('assessFit', 'x')).rejects.toMatchObject({ code: 'declined' })
  await expect(rt.ai.json('unknown', 'x')).rejects.toMatchObject({ code: 'unavailable' })
})

test('local chat is unavailable unless seeded, and records the call anyway', async () => {
  const rt = localRuntime()
  expect(await rt.ai.chatAvailable()).toBe(false)
  await expect(rt.ai.chat({ messages: [{ role: 'user', content: 'x' }] })).rejects.toMatchObject({
    code: 'unavailable'
  })
  expect(rt.chatCalls).toHaveLength(1)
  expect(await localRuntime({ chat: [] }).ai.chatAvailable()).toBe(true)
})

const ask = (content = 'hi'): ChatRequest => ({ messages: [{ role: 'user', content }] })

describe('local chat plays scripted turns', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  test('text steps reach onText in order and end the turn', async () => {
    const rt = localRuntime({ chat: [[{ text: 'You led ' }, { text: 'the migration.' }]] })
    const deltas: string[] = []
    const res = await rt.ai.chat({ ...ask(), onText: (d) => deltas.push(d) })
    expect(deltas).toEqual(['You led ', 'the migration.'])
    expect(res).toEqual({ text: 'You led the migration.', toolCalls: [], stop: 'end' })
  })

  test('a delay waits on a real timer', async () => {
    vi.useFakeTimers()
    const rt = localRuntime({ chat: [[{ text: 'a' }, { delayMs: 500 }, { text: 'b' }]] })
    const deltas: string[] = []
    const call = rt.ai.chat({ ...ask(), onText: (d) => deltas.push(d) })
    await vi.advanceTimersByTimeAsync(499)
    expect(deltas).toEqual(['a'])
    await vi.advanceTimersByTimeAsync(1)
    expect((await call).text).toBe('ab')
  })

  test('an error step throws an AiError with its code', async () => {
    const rt = localRuntime({ chat: [[{ text: 'a' }, { error: 'rate-limited' }]] })
    const err = await rt.ai.chat(ask()).catch((e) => e)
    expect(err).toBeInstanceOf(AiError)
    expect(err.code).toBe('rate-limited')
  })

  test('a truncated step ends the turn as truncated, with the text so far', async () => {
    const rt = localRuntime({ chat: [[{ text: 'You led' }, { truncated: true }, { text: ' never sent' }]] })
    expect(await rt.ai.chat(ask())).toEqual({ text: 'You led', toolCalls: [], stop: 'truncated' })
  })

  test('calls use the turns in order, and fail once the script runs out', async () => {
    const rt = localRuntime({ chat: [[{ text: 'one' }], [{ text: 'two' }]] })
    expect((await rt.ai.chat(ask())).text).toBe('one')
    expect((await rt.ai.chat(ask())).text).toBe('two')
    await expect(rt.ai.chat(ask())).rejects.toMatchObject({ code: 'failed' })
  })

  test('a tool round takes two calls: the first stops for the tools, the second answers', async () => {
    const rt = localRuntime({
      chat: [
        [
          { text: 'Let me look.' },
          { toolCall: { name: 'listRecords', input: { kind: 'position' } } },
          { toolCall: { name: 'listRecords', input: { kind: 'skill' } } }
        ],
        [{ text: 'You have three positions.' }]
      ]
    })
    const tools = [{ name: 'listRecords', description: 'List records', inputSchema: { type: 'object' as const } }]
    const first = await rt.ai.chat({ ...ask(), tools })
    expect(first).toEqual({
      text: 'Let me look.',
      toolCalls: [
        { id: 'call_1', name: 'listRecords', input: { kind: 'position' } },
        { id: 'call_2', name: 'listRecords', input: { kind: 'skill' } }
      ],
      stop: 'tool'
    })
    const second = await rt.ai.chat({
      tools,
      messages: [
        { role: 'user', content: 'hi' },
        {
          role: 'assistant',
          content: [
            { type: 'text', text: 'Let me look.' },
            { type: 'tool_call', ...first.toolCalls[0] }
          ]
        },
        { role: 'user', content: [{ type: 'tool_result', id: 'call_1', content: '[]' }] }
      ]
    })
    expect(second).toEqual({ text: 'You have three positions.', toolCalls: [], stop: 'end' })
  })

  test('an abort between deltas resolves cancelled with the text so far', async () => {
    const ctrl = new AbortController()
    const rt = localRuntime({ chat: [[{ text: 'one ' }, { text: 'two ' }, { text: 'three' }]] })
    const res = await rt.ai.chat({
      ...ask(),
      signal: ctrl.signal,
      onText: (d) => {
        if (d === 'two ') ctrl.abort()
      }
    })
    expect(res).toEqual({ text: 'one two ', toolCalls: [], stop: 'cancelled' })
  })

  test('an abort during a delay stops the wait at once', async () => {
    vi.useFakeTimers()
    const ctrl = new AbortController()
    const rt = localRuntime({ chat: [[{ text: 'one' }, { delayMs: 60_000 }, { text: 'two' }]] })
    const call = rt.ai.chat({ ...ask(), signal: ctrl.signal })
    await vi.advanceTimersByTimeAsync(10)
    ctrl.abort()
    expect(await call).toEqual({ text: 'one', toolCalls: [], stop: 'cancelled' })
  })

  test('an already aborted signal resolves cancelled with no text', async () => {
    const ctrl = new AbortController()
    ctrl.abort()
    const rt = localRuntime({ chat: [[{ text: 'one' }]] })
    expect(await rt.ai.chat({ ...ask(), signal: ctrl.signal })).toEqual({ text: '', toolCalls: [], stop: 'cancelled' })
  })

  test('chatCalls keeps each request: messages, tools offered and bytes', async () => {
    const rt = localRuntime({ chat: [[{ toolCall: { name: 'listRecords', input: {} } }], [{ text: 'done' }]] })
    const tools = [
      { name: 'listRecords', description: 'd', inputSchema: { type: 'object' as const } },
      { name: 'readRecord', description: 'd', inputSchema: { type: 'object' as const } }
    ]
    await rt.ai.chat({ system: 'Be brief.', messages: [{ role: 'user', content: 'héllo' }], tools })
    await rt.ai.chat(ask('again'))
    expect(rt.chatCalls).toEqual([
      {
        system: 'Be brief.',
        messages: [{ role: 'user', content: 'héllo' }],
        tools: ['listRecords', 'readRecord'],
        bytes: 'Be brief.'.length + 'héllo'.length + 1
      },
      { messages: [{ role: 'user', content: 'again' }], tools: [], bytes: 5 }
    ])
  })
})

test('local ai calls function seeds with the prompt', async () => {
  const rt = localRuntime({ ai: { echo: (p: string) => ({ p }) } })
  expect(await rt.ai.json('echo', 'hi')).toEqual({ p: 'hi' })
})

test('local browser reads seeded trees and refuses unseeded urls', async () => {
  const rt = localRuntime({ trees: { 'https://a.test/': 'link [ref_1]' } })
  expect(await rt.browser.available()).toBe(true)
  expect(await rt.browser.readTree('https://a.test/')).toBe('link [ref_1]')
  await expect(rt.browser.readTree('https://b.test/')).rejects.toThrow('page-not-found')
  await expect(localRuntime().browser.readTree('https://b.test/')).rejects.toThrow('browser-unavailable')
})

test('local browser, files and openExternal are inspectable', async () => {
  const rt = localRuntime({ pages: { 'https://a.test/': 'hello' } })
  expect(await rt.browser.available()).toBe(true)
  expect(await rt.browser.readPage('https://a.test/')).toEqual({ url: 'https://a.test/', text: 'hello' })
  expect(await localRuntime().browser.available()).toBe(false)
  expect(await rt.files.save('x.txt', 'data')).toBe(true)
  rt.openExternal('https://b.test/')
  expect(rt.saved).toEqual([{ filename: 'x.txt', data: 'data' }])
  expect(rt.opened).toEqual(['https://b.test/'])
})
