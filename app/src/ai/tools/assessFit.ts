import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live, targetOf } from './data'

export const assessFit = tool({
  name: 'assessFit',
  kind: 'generate',
  description:
    'Reads the fit of the person’s facts against one saved job. Deal-breakers are decided by code, not here.',
  input: z.object({ targetId: z.string() }),
  output: C.assessFit.output,
  checks: ['fit checks', 'no deal-breaker answers', 'posting text fenced'],
  fence: 'fit read',
  run: (ctx, i) =>
    C.assessFit.run(
      { target: targetOf(ctx, i.targetId), records: live(ctx), direction: ctx.direction, answers: ctx.answers },
      ctx
    )
})
