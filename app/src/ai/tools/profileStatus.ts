import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

export const profileStatus = tool({
  name: 'profileStatus',
  kind: 'read',
  description: 'How far the person has got: confirmed and waiting facts, sources, jobs, and what is missing.',
  input: z.object({}),
  output: C.profileStatus.output,
  checks: ['no rejected facts'],
  run: (ctx) =>
    C.profileStatus.run({ records: live(ctx), sources: ctx.sources, targets: ctx.targets, direction: ctx.direction })
})
