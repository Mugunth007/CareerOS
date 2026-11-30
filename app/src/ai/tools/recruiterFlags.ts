import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

export const recruiterFlags = tool({
  name: 'recruiterFlags',
  kind: 'read',
  description:
    'What a recruiter may ask about the dates: short roles, overlaps and gaps, with career breaks by label only.',
  input: z.object({}),
  output: C.recruiterFlags.output,
  checks: ['no rejected facts', 'no career-break reasons'],
  run: (ctx) => C.recruiterFlags.run({ records: live(ctx), breaks: ctx.breaks, today: ctx.today })
})
