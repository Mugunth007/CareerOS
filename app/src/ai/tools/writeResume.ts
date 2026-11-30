import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { AiError } from '../errors'
import { tool } from './types'
import { live, targetOf } from './data'

export const writeResume = tool({
  name: 'writeResume',
  kind: 'generate',
  description: 'Writes a resume for one job from the facts, after its fit read. Every line is checked.',
  input: z.object({ targetId: z.string() }),
  output: C.writeResume.output,
  checks: ['line rules on every line'],
  run: (ctx, i) => {
    const fit = ctx.fits.get(i.targetId)
    if (!fit) throw new AiError('failed', 'writeResume: read the fit first')
    return C.writeResume.run({ target: targetOf(ctx, i.targetId), fit, records: live(ctx) }, ctx)
  }
})
