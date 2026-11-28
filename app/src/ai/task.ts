import type { z } from 'zod'
import { AiError } from './errors'
import type { Runtime, Tier } from '../runtime/types'

export interface Task<I, O> {
  name: string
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

export async function runTask<I, O>(rt: Runtime, task: Task<I, O>, input: I, signal?: AbortSignal): Promise<O> {
  const prompt = task.prompt(input)
  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await rt.ai.json(task.name, prompt, { tier: task.tier, signal })
    const out = checkAnswer(task, raw, input)
    if (out !== null) return out
  }
  throw new AiError('failed', `${task.name}: answer did not match the expected shape`)
}
