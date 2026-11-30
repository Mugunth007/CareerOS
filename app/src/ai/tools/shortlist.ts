import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { jobsData } from './data'

export const shortlist = tool({
  name: 'shortlist',
  kind: 'read',
  description: 'This week’s shortlist of saved jobs, by id: this week, after that, answer first, skip.',
  input: z.object({}),
  output: C.shortlist.output,
  checks: ['no deal-breaker answers'],
  run: (ctx) => C.shortlist.run(jobsData(ctx))
})
