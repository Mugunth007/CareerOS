import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'

export const batchRead = tool({
  name: 'batchRead',
  kind: 'code',
  description:
    'Starts reading up to 10 pasted job links one by one, as a run the person can stop. Outside this message’s limits.',
  input: z.object({ text: z.string() }),
  output: C.batchRead.output,
  checks: ['at most 10', 'pasted text fenced'],
  fence: 'pasted text',
  run: (_ctx, i) => C.batchRead.run({ text: i.text })
})
