import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

export const gapsAcrossJobs = tool({
  name: 'gapsAcrossJobs',
  kind: 'read',
  description: 'Requirements the saved jobs ask for that the facts do not show, counted across jobs.',
  input: z.object({}),
  output: C.gapsAcrossJobs.output,
  checks: ['no rejected facts', 'no deal-breaker answers', 'posting text fenced'],
  fence: 'job postings',
  run: (ctx) =>
    C.gapsAcrossJobs.run({
      targets: ctx.targets,
      fits: ctx.fits,
      records: live(ctx),
      answers: ctx.answers,
      direction: ctx.direction
    })
})
