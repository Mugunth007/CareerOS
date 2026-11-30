import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'
import { live } from './data'

export const proposeBridge = tool({
  name: 'proposeBridge',
  kind: 'propose',
  description:
    'Offers the person’s own words for a role in a new field, as a card. Numbers, names and dates must be in the fact.',
  input: z.object({ recordId: z.string(), text: z.string() }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['line rules'],
  run: (ctx, i): CardRef => {
    const r = C.proposeBridge.run({ records: live(ctx), recordId: i.recordId, text: i.text })
    return r.ok ? { card: 'bridge', recordId: r.recordId, text: r.text } : { card: 'none', refused: r.problem }
  }
})
