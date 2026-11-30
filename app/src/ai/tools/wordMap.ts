import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'

export const wordMap = tool({
  name: 'wordMap',
  kind: 'read',
  description: 'Words a new field often uses for one fact. Suggestions only, never evidence.',
  input: z.object({ factId: z.string() }),
  output: C.wordMap.output,
  checks: ['no rejected facts'],
  run: (ctx, i) => C.wordMap.run({ records: ctx.records, factId: i.factId })
})
