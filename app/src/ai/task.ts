import type { z } from 'zod'
import { report } from './diagnostics'
import { AiError } from './errors'
import { byteLength } from './size'
import type { DiagnosticCode, Generated } from '../model/types'
import type { AiReason, Runtime, Tier } from '../runtime/types'

export interface Task<I, O> {
  name: string
  /** Raise it on any change to the prompt or the schema; `ai/tasks/versions.test.ts` fails if it is not raised. */
  version: number
  tier: Tier
  prompt(input: I): string
  schema: z.ZodType<O>
  check?(out: O, input: I): O
}

/**
 * What code keeps of one answer: it must match the task's schema, then the task's check decides what stands.
 * Returns null for an answer of the wrong shape. Every answer goes through here, a real one from `runTask` and the
 * sample's answers written ahead of time alike.
 */
export function checkAnswer<I, O>(task: Task<I, O>, raw: unknown, input: I): O | null {
  const parsed = task.schema.safeParse(raw)
  if (!parsed.success) return null
  return task.check ? task.check(parsed.data, input) : parsed.data
}

/** An answer's size as JSON, in UTF-8 bytes; 0 when it has none. */
function sizeOf(raw: unknown): number {
  try {
    const json = JSON.stringify(raw)
    return json === undefined ? 0 : byteLength(json)
  } catch {
    return 0
  }
}

/**
 * Asks Claude for the task's answer, once more after an answer of the wrong shape. Each try reports one diagnostics
 * entry (ai/diagnostics.ts): sizes, time and how it ended, never the prompt or the answer.
 */
export async function runTask<I, O>(rt: Runtime, task: Task<I, O>, input: I, signal?: AbortSignal): Promise<O> {
  const prompt = task.prompt(input)
  const promptBytes = byteLength(prompt)
  for (let attempt = 1; attempt <= 2; attempt++) {
    const started = Date.now()
    let answerBytes = 0
    const done = (code: DiagnosticCode, reason?: AiReason) =>
      report({
        at: new Date(started).toISOString(),
        task: task.name,
        version: task.version,
        tier: task.tier,
        attempt,
        promptBytes,
        answerBytes,
        ms: Math.max(0, Date.now() - started),
        code,
        ...(reason ? { reason } : {})
      })
    let out: O | null
    try {
      const raw = await rt.ai.json(task.name, prompt, { tier: task.tier, signal })
      answerBytes = sizeOf(raw)
      out = checkAnswer(task, raw, input)
    } catch (e) {
      if (e instanceof AiError) done(e.code, e.reason)
      else done('failed')
      throw e
    }
    done(out === null ? 'schema' : 'ok')
    if (out !== null) return out
  }
  throw new AiError('failed', `${task.name}: answer did not match the expected shape`)
}

/** What a caller stores on what this task made: its name, version and tier, and now. */
export function stamp(task: Pick<Task<unknown, unknown>, 'name' | 'version' | 'tier'>, at = new Date()): Generated {
  return { task: task.name, version: task.version, tier: task.tier, at: at.toISOString() }
}
