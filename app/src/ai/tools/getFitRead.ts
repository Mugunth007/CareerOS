import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

export const getFitRead = tool({
  name: 'getFitRead',
  kind: 'read',
  description: 'The latest fit read for one job: verdict, reason, and each requirement with the facts behind it.',
  input: z.object({ targetId: z.string() }),
  output: C.getFitRead.output,
  checks: ['no rejected facts', 'no deal-breaker answers', 'posting text fenced'],
  fence: 'fit read',
  run: (ctx, i) => C.getFitRead.run({ targetId: i.targetId, targets: ctx.targets, fits: ctx.fits, records: live(ctx) })
})
