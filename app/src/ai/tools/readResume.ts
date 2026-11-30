import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { sourceOf } from './data'

export const readResume = tool({
  name: 'readResume',
  kind: 'generate',
  description:
    'Reads a saved resume or pasted text into facts for the person to confirm. Gives the checked facts, never the raw answer.',
  input: z.object({ sourceId: z.string() }),
  output: C.readResume.output,
  checks: ['draft gate', 'dates checked', 'resume text fenced'],
  fence: 'resume',
  run: (ctx, i) => C.readResume.run({ source: sourceOf(ctx, i.sourceId) }, ctx)
})
