import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'

export const privacyFacts = tool({
  name: 'privacyFacts',
  kind: 'read',
  description: 'What CareerOS stores, what it sends to Claude, what it never sends, and where to delete it.',
  input: z.object({}),
  output: C.privacyFacts.output,
  checks: [],
  run: () => C.privacyFacts.run({})
})
