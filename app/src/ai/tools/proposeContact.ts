import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'

export const proposeContact = tool({
  name: 'proposeContact',
  kind: 'propose',
  description: 'Offers a contact from the person’s own words, as a card they save.',
  input: z.object({ words: z.string() }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['only from the person’s own words'],
  run: (_ctx, i): CardRef => {
    const c = C.proposeContact.run({ words: i.words })
    return c ? { card: 'contact', company: c.company } : { card: 'none', refused: 'no-contact' }
  }
})
