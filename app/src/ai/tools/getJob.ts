import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { jobsData } from './data'

export const getJob = tool({
  name: 'getJob',
  kind: 'read',
  description: 'One saved job by its id.',
  input: z.object({ id: z.string() }),
  output: C.getJob.output,
  checks: ['no deal-breaker answers', 'posting text fenced'],
  fence: 'job posting',
  run: (ctx, i) => C.getJob.run({ ...jobsData(ctx), id: i.id })
})
