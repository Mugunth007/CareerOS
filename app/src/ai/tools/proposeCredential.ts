import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'

export const proposeCredential = tool({
  name: 'proposeCredential',
  kind: 'propose',
  description: 'Offers a credential, in the person’s exact words, as a card. Only the person sets its status.',
  input: z.object({ values: z.record(z.string(), z.string()) }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['no status from Claude'],
  run: (_ctx, i): CardRef => {
    // Status, type and region are the person's to set (#413): whatever Claude passes for them is dropped.
    const { status: _s, type: _t, region: _r, ...values } = i.values
    void [_s, _t, _r]
    const v = C.proposeCredential.run({ values })
    return v ? { card: 'credential', values: v } : { card: 'none', refused: 'no-name' }
  }
})
