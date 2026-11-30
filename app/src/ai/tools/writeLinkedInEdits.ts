import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { AiError } from '../errors'
import { tool } from './types'
import { live } from './data'

export const writeLinkedInEdits = tool({
  name: 'writeLinkedInEdits',
  kind: 'generate',
  description: 'Suggests LinkedIn headline, About and role edits from the facts, for the saved jobs.',
  input: z.object({}),
  output: C.writeLinkedInEdits.output,
  checks: ['line rules on every edit'],
  run: (ctx) => {
    if (!ctx.linkedin) throw new AiError('failed', 'writeLinkedInEdits: no LinkedIn text yet')
    return C.writeLinkedInEdits.run({ current: ctx.linkedin, targets: ctx.targets, records: live(ctx) }, ctx)
  }
})
