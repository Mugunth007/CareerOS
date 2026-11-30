import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'
import { live } from './data'

export const proposeEdit = tool({
  name: 'proposeEdit',
  kind: 'propose',
  description: 'Offers new wording for one fact, as a card. The line rules check it against the fact.',
  input: z.object({ recordId: z.string(), text: z.string() }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['line rules'],
  run: (ctx, i): CardRef => {
    const r = C.proposeEdit.run({ records: live(ctx), recordId: i.recordId, text: i.text })
    return r.ok ? { card: 'edit', recordId: r.recordId, text: r.text } : { card: 'none', refused: r.problem }
  }
})
