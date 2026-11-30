import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'

export const setDirection = tool({
  name: 'setDirection',
  kind: 'propose',
  description: 'Offers the role the person wants next, as a card they save.',
  input: z.object({ wants: z.string() }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: [],
  run: (ctx, i): CardRef => {
    const d = C.setDirection.run({ wants: i.wants, had: ctx.direction })
    return d ? { card: 'direction', wants: d.wants } : { card: 'none', refused: 'empty' }
  }
})
