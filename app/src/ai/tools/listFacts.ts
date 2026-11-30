import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

/** The most facts one call returns (#326). */
const MAX_FACTS = 40

export const listFacts = tool({
  name: 'listFacts',
  kind: 'read',
  description:
    'The person’s facts, at most 40, each with its id, kind, words, quote and whether they confirmed it. Filter by kind or words.',
  input: z.object({
    kind: z.enum(['person', 'position', 'education', 'credential', 'skill', 'link', 'achievement']).optional(),
    words: z.string().optional()
  }),
  output: C.listFacts.output,
  checks: ['no rejected facts', 'at most 40', 'confirmed state given'],
  run: (ctx, i) => C.listFacts.run({ records: live(ctx), ...i }).slice(0, MAX_FACTS)
})
