import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'
import { live } from './data'

export const draftMessage = tool({
  name: 'draftMessage',
  kind: 'propose',
  description:
    'Offers a draft message for one job (who-do-you-know, referral, informational, follow-up or school note) as a card. Built by code from fixed templates.',
  input: z.object({
    kind: z.enum(['who', 'referral', 'informational', 'follow-up', 'school']),
    targetId: z.string(),
    contactId: z.string().optional()
  }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['built by code', 'confirmed facts only', 'no contact names'],
  run: (ctx, i): CardRef => ({ card: 'draft', ...C.draftMessage.run({ ...i, records: live(ctx) }) })
})
