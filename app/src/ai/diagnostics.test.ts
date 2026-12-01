import { afterEach, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { DiagnosticSchema, TASK_NAME } from '../model/schemas'
import { DIAGNOSTIC_CODES, type Diagnostic } from '../model/types'
import { localRuntime } from '../runtime/local'
import { AiError, type AiErrorCode } from '../runtime/types'
import { setDiagnosticsSink } from './diagnostics'
import { runTask, type Task } from './task'

// What the person typed, and what Claude answered: neither may reach the log.
const TYPED = 'Led the Zephyr migration at Acme, my secret words'
const ANSWERED = 'Claude wrote this sentence about Zephyr'

const task: Task<string, { n: number }> = {
  name: 'readResume',
  version: 3,
  tier: 'default',
  prompt: (i) => `Read this: ${i}`,
  schema: z.object({ n: z.number() })
}

const KEYS = ['at', 'task', 'version', 'tier', 'attempt', 'promptBytes', 'answerBytes', 'ms', 'code']
const LONGEST_NAME = Math.max(40, ...DIAGNOSTIC_CODES.map((c) => c.length))

/** Only the allowed keys; every string but the time is no longer than a task name or a code; it fits the schema. */
function expectContentFree(entries: Diagnostic[]) {
  expect(entries.length).toBeGreaterThan(0)
  for (const e of entries) {
    expect(
      Object.keys(e).every((k) => KEYS.includes(k)),
      JSON.stringify(e)
    ).toBe(true)
    for (const [k, v] of Object.entries(e)) {
      if (typeof v !== 'string') expect(typeof v, k).toBe('number')
      else if (k === 'at') expect(v).toBe(new Date(v).toISOString())
      else expect(v.length, k).toBeLessThanOrEqual(LONGEST_NAME)
    }
    expect(TASK_NAME.test(e.task)).toBe(true)
    expect(DiagnosticSchema.parse(e)).toEqual(e)
    const json = JSON.stringify(e)
    for (const word of ['Zephyr', 'Acme', 'secret', 'Read this', 'Claude wrote']) expect(json).not.toContain(word)
  }
}

function capture() {
  const got: Diagnostic[] = []
  setDiagnosticsSink((d) => {
    got.push(d)
  })
  return got
}

afterEach(() => setDiagnosticsSink(null))

describe('diagnostics from runTask', () => {
  it('writes one ok entry with the sizes, never the prompt or the answer', async () => {
    const got = capture()
    const rt = localRuntime({ ai: { readResume: { n: 1, note: ANSWERED } } })
    await runTask(rt, task, TYPED)
    expect(got).toHaveLength(1)
    expect(got[0]).toMatchObject({ task: 'readResume', version: 3, tier: 'default', attempt: 1, code: 'ok' })
    expect(got[0].promptBytes).toBe(new TextEncoder().encode(`Read this: ${TYPED}`).length)
    expect(got[0].answerBytes).toBe(JSON.stringify({ n: 1, note: ANSWERED }).length)
    expectContentFree(got)
  })

  it('writes schema for a wrong shape, then ok for the retry', async () => {
    const got = capture()
    let calls = 0
    const rt = localRuntime({ ai: { readResume: () => (++calls === 1 ? { n: ANSWERED } : { n: 2 }) } })
    await runTask(rt, task, TYPED)
    expect(got.map((d) => [d.attempt, d.code])).toEqual([
      [1, 'schema'],
      [2, 'ok']
    ])
    expectContentFree(got)
  })

  it('writes schema twice when both answers are the wrong shape', async () => {
    const got = capture()
    const rt = localRuntime({ ai: { readResume: ANSWERED } })
    await expect(runTask(rt, task, TYPED)).rejects.toMatchObject({ code: 'failed' })
    expect(got.map((d) => d.code)).toEqual(['schema', 'schema'])
    expectContentFree(got)
  })

  it.each<AiErrorCode>(['unavailable', 'declined', 'rate-limited', 'too-long', 'failed', 'cancelled'])(
    'writes %s when the runtime throws it',
    async (code) => {
      const got = capture()
      const rt = localRuntime({ ai: { readResume: new AiError(code, `${ANSWERED} ${TYPED}`) } })
      await expect(runTask(rt, task, TYPED)).rejects.toMatchObject({ code })
      expect(got).toHaveLength(1)
      expect(got[0]).toMatchObject({ code, answerBytes: 0 })
      expectContentFree(got)
    }
  )

  it('writes the reason Claude was unavailable, a code and never words (#486)', async () => {
    const got = capture()
    const rt = localRuntime({ ai: { readResume: new AiError('unavailable', `${ANSWERED} ${TYPED}`, 'no-sample') } })
    await expect(runTask(rt, task, TYPED)).rejects.toMatchObject({ code: 'unavailable' })
    expect(got[0]).toMatchObject({ code: 'unavailable', reason: 'no-sample' })
    expect(DiagnosticSchema.safeParse(got[0]).success).toBe(true)
    expect(DiagnosticSchema.safeParse({ ...got[0], reason: 'anything typed' }).success).toBe(false)
  })

  it('writes failed for an error that is not an AiError', async () => {
    const got = capture()
    const rt = localRuntime()
    rt.ai.json = () => Promise.reject(new Error(TYPED))
    await expect(runTask(rt, task, TYPED)).rejects.toThrow()
    expect(got.map((d) => d.code)).toEqual(['failed'])
    expectContentFree(got)
  })

  it('a failed write never affects the task', async () => {
    const rt = localRuntime({ ai: { readResume: { n: 4 } } })
    setDiagnosticsSink(() => Promise.reject(new Error('store down')))
    await expect(runTask(rt, task, TYPED)).resolves.toEqual({ n: 4 })
    setDiagnosticsSink(() => {
      throw new Error('store down')
    })
    await expect(runTask(rt, task, TYPED)).resolves.toEqual({ n: 4 })
  })

  it('the schema refuses an entry with any other key', () => {
    const e: Diagnostic = {
      at: '2026-11-29T10:00:00.000Z',
      task: 'readResume',
      tier: 'quick',
      attempt: 1,
      promptBytes: 1,
      answerBytes: 1,
      ms: 1,
      code: 'ok'
    }
    expect(DiagnosticSchema.safeParse(e).success).toBe(true)
    expect(DiagnosticSchema.safeParse({ ...e, prompt: TYPED }).success).toBe(false)
    expect(DiagnosticSchema.safeParse({ ...e, task: TYPED }).success).toBe(false)
  })
})

describe('the turn id (#349)', () => {
  it('every entry reported inside one turn carries the same turn id; outside a turn, none', async () => {
    const { inTurn, report, setDiagnosticsSink } = await import('./diagnostics')
    const got: { task: string; turn?: number }[] = []
    setDiagnosticsSink((d) => void got.push({ task: d.task, turn: d.turn }))
    const e = (task: string) => ({
      at: new Date().toISOString(),
      task,
      tier: 'quick' as const,
      attempt: 1,
      promptBytes: 1,
      answerBytes: 1,
      ms: 1,
      code: 'ok' as const
    })
    await inTurn(async () => {
      report(e('chatTurn'))
      report(e('secondOpinion'))
    })
    await inTurn(async () => report(e('chatTurn')))
    report(e('readResume'))
    setDiagnosticsSink(null)
    expect(got[0].turn).toBeTypeOf('number')
    expect(got[1].turn).toBe(got[0].turn)
    expect(got[2].turn).not.toBe(got[0].turn)
    expect(got[3].turn).toBeUndefined()
  })
})
