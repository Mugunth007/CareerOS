import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { jobsData } from './data'

export const listJobs = tool({
  name: 'listJobs',
  kind: 'read',
  description: 'The saved jobs: company, role, status, tier, next step and verdict.',
  input: z.object({}),
  output: C.listJobs.output,
  checks: ['no deal-breaker answers', 'posting text fenced'],
  fence: 'job postings',
  run: (ctx) => C.listJobs.run(jobsData(ctx))
})
