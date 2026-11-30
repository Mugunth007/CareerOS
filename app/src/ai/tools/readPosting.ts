import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { sourceOf } from './data'

export const readPosting = tool({
  name: 'readPosting',
  kind: 'generate',
  description: 'Reads a saved posting into its company, role, place, pay and requirements, each with its quote.',
  input: z.object({ sourceId: z.string() }),
  output: C.readPosting.output,
  checks: ['quotes in the posting', 'no negation dropped', 'no drift from the quote', 'posting text fenced'],
  fence: 'job posting',
  run: (ctx, i) => C.readPosting.run({ source: sourceOf(ctx, i.sourceId) }, ctx)
})
