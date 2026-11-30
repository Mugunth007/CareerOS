import { afterEach, beforeEach, expect, it, vi } from 'vitest'

type G = { __CAREEROS_SEED__?: unknown; claude?: unknown }
const g = globalThis as G
beforeEach(() => {
  vi.resetModules()
})
afterEach(() => {
  delete g.__CAREEROS_SEED__
  delete g.claude
})

it('passes a seed defined before boot to the local runtime, with { __error } standing for an AiError', async () => {
  g.__CAREEROS_SEED__ = {
    ai: {
      readResume: { records: [] },
      assessFit: { __error: 'unavailable' },
      writeResume: { __error: 'rate-limited' }
    },
    pages: { 'https://a.test/': 'hi' }
  }
  const { getRuntime, AiError } = await import('./index')
  const rt = await getRuntime()
  expect(rt.kind).toBe('local')
  expect(await rt.ai.json('readResume', '')).toEqual({ records: [] })
  await expect(rt.ai.json('assessFit', '')).rejects.toBeInstanceOf(AiError)
  await expect(rt.ai.json('writeResume', '')).rejects.toMatchObject({ code: 'rate-limited' })
  expect(await rt.browser.available()).toBe(true)
})

it('passes a chat seed to the local runtime, with { __error } steps standing for error steps', async () => {
  g.__CAREEROS_SEED__ = JSON.parse(
    JSON.stringify({
      chat: [
        [{ text: 'Hello' }, { delayMs: 0 }, { text: '.' }],
        [{ text: 'Part' }, { __error: 'rate-limited' }]
      ]
    })
  )
  const { getRuntime } = await import('./index')
  const rt = await getRuntime()
  expect(await rt.ai.chatAvailable()).toBe(true)
  const ask = { messages: [{ role: 'user' as const, content: 'hi' }] }
  expect(await rt.ai.chat(ask)).toEqual({ text: 'Hello.', toolCalls: [], stop: 'end' })
  await expect(rt.ai.chat(ask)).rejects.toMatchObject({ name: 'AiError', code: 'rate-limited' })
})

it('is inert when the Claude host is present', async () => {
  g.__CAREEROS_SEED__ = { ai: { readResume: { records: [] } } }
  g.claude = { use: async () => null }
  const { getRuntime } = await import('./index')
  const rt = await getRuntime()
  expect(rt.kind).toBe('artifact')
})

it('tries again after a failed start instead of remembering the failure', async () => {
  g.claude = { use: async () => null }
  const artifactRuntime = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce({ kind: 'artifact' })
  vi.doMock('./artifact', () => ({ artifactRuntime }))
  const { getRuntime } = await import('./index')
  await expect(getRuntime()).rejects.toThrow('down')
  expect(await getRuntime()).toEqual({ kind: 'artifact' })
  vi.doUnmock('./artifact')
})
