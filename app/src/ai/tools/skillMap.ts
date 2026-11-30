import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

export const skillMap = tool({
  name: 'skillMap',
  kind: 'read',
  description:
    'The person’s skills that the saved jobs ask for, and those no job asks for, each with its facts and jobs.',
  input: z.object({}),
  output: C.skillMap.output,
  checks: ['no rejected facts'],
  run: (ctx) => C.skillMap.run({ records: live(ctx), targets: ctx.targets, fits: ctx.fits })
})
