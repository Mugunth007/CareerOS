import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

export const explainLine = tool({
  name: 'explainLine',
  kind: 'read',
  description: 'Why a resume line was kept, marked or left out, and the rule it failed.',
  input: z.object({
    line: z.object({
      section: z.enum(['summary', 'experience', 'skills', 'education', 'credentials']),
      positionId: z.string().optional(),
      text: z.string(),
      restsOn: z.array(z.string())
    })
  }),
  output: C.explainLine.output,
  checks: ['line rules'],
  run: (ctx, i) => C.explainLine.run({ line: i.line, records: live(ctx) })
})
