import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'
import { BREAK_LABELS } from '../../model/types'

export const proposeCareerBreak = tool({
  name: 'proposeCareerBreak',
  kind: 'propose',
  description: 'Offers a career break by its dates and label, as a card. Its reason is the person’s to write.',
  input: z.object({ start: z.string(), end: z.string(), label: z.enum(BREAK_LABELS) }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['dates checked', 'no reason from Claude'],
  run: (_ctx, i): CardRef => {
    const r = C.proposeCareerBreak.run({ ...i, reason: '' })
    return r.ok ? { card: 'break', fields: r.fields } : { card: 'none', refused: r.bad }
  }
})
