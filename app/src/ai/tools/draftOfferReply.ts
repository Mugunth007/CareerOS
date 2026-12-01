import { z } from 'zod'
import { draftFacts } from '../../domain/drafts'
import { tool, type CardRef } from './types'
import { live } from './data'

/**
 * Offers a reply to one of the person's offers (#360, docs/specs/offers.md): saying yes as it is, questions first, or
 * one ask (a counter). Built by code from fixed words, the offer's company and role, and, for a counter, the person's
 * own ask and one confirmed fact. Claude writes none of it, and the person sends it: CareerOS never does.
 */
export const draftOfferReply = tool({
  name: 'draftOfferReply',
  kind: 'propose',
  description:
    'Offers a draft reply to one of the person’s offers, by its id from compareOffers, as a card: "accept" says yes as it is, "questions" asks the employer what the offer leaves out (chosen by code), "counter" makes one ask in the person’s own words, typed on the card. Built from fixed words by code; it holds no figure CareerOS chose. The person sends it.',
  input: z.object({ offerId: z.string(), kind: z.enum(['accept', 'questions', 'counter']) }),
  output: z.union([
    z.object({
      card: z.literal('draft'),
      kind: z.enum(['accept', 'questions', 'counter']),
      offerId: z.string(),
      targetId: z.string(),
      facts: z.array(z.string())
    }),
    z.object({ card: z.literal('none'), refused: z.literal('no-offer') })
  ]),
  checks: ['built by code', 'confirmed facts only', 'the person’s own ask', 'the person sends it'],
  run: (ctx, { offerId, kind }): CardRef => {
    const offer = (ctx.offers ?? []).find((o) => o.id === offerId)
    if (!offer) return { card: 'none', refused: 'no-offer' }
    return { card: 'draft', kind, offerId, targetId: offer.targetId ?? '', facts: draftFacts(kind, live(ctx)) }
  }
})
