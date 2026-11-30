import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

// A career break reaches Claude only as "a break" with its dates (#451): its label ("health", "caring") is often the
// reason in one word, and the reason is the person's alone.
export const recruiterFlags = tool({
  name: 'recruiterFlags',
  kind: 'read',
  description:
    'What a recruiter may ask about the dates: short roles, overlaps and gaps, with career breaks by their dates only.',
  input: z.object({}),
  output: z.array(
    z.object({
      key: z.string(),
      kind: z.enum(['short', 'overlap', 'gap', 'break']),
      ids: z.array(z.string()),
      months: z.number(),
      brk: z.object({ start: z.string(), end: z.string().optional() }).optional()
    })
  ),
  checks: ['no rejected facts', 'no career-break reasons', 'no career-break labels'],
  run: (ctx) =>
    C.recruiterFlags
      .run({ records: live(ctx), breaks: ctx.breaks, today: ctx.today })
      .map((f) => (f.brk ? { ...f, brk: { start: f.brk.start, ...(f.brk.end ? { end: f.brk.end } : {}) } } : f))
})
