import { z } from 'zod'
import { buildStory as build, checkStory } from '../../honesty/stories'
import { tool, type CardRef } from './types'

/**
 * A story from the person's confirmed facts (#354, docs/specs/interviews.md): built by code, never written by Claude.
 * It returns a Story card, unsaved until the person presses Save.
 */
export const buildStory = tool({
  name: 'buildStory',
  kind: 'propose',
  description:
    'Build an interview story ("tell me about a time…") for a theme, from the person’s confirmed facts: situation, task, action, result. Code builds it; a part no fact supports is a blank for the person. Shows a Story card they can save. Optionally name the fact to build it on, and the saved jobs it is for.',
  input: z.object({
    theme: z.string().min(1).max(160),
    recordId: z.string().optional(),
    targetIds: z.array(z.string()).max(5).optional()
  }),
  output: z.union([
    z.object({ card: z.literal('story'), title: z.string(), recordIds: z.array(z.string()) }),
    z.object({ card: z.literal('none'), refused: z.enum(['no-confirmed-fact', 'check']) })
  ]),
  checks: ['confirmed facts only', 'line rules on every part', 'blanks are the person’s'],
  run: (ctx, input): CardRef => {
    const targets = (input.targetIds ?? []).filter((id) => ctx.targets.some((t) => t.id === id))
    const draft = build(input.theme, ctx.records, {
      ...(input.recordId ? { recordId: input.recordId } : {}),
      targetIds: targets
    })
    if (!draft) return { card: 'none', refused: 'no-confirmed-fact' }
    if (checkStory(draft, ctx.records)) return { card: 'none', refused: 'check' }
    return { card: 'story', title: draft.title, recordIds: draft.recordIds, draft }
  }
})
