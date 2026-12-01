import { z } from 'zod'
import { OFFER_TERMS, compareOffers as compare } from '../../domain/offers'
import { tool } from './types'

/**
 * The person's offers side by side (#358, docs/specs/offers.md), by code: their own figures, and only plain sums of
 * them per currency. Never a converted figure, an equity value or a market figure.
 */
export const compareOffers = tool({
  name: 'compareOffers',
  kind: 'read',
  description:
    'The person’s offers side by side: each figure they typed (base, bonus, target bonus, equity grant with its strike price and share class, sign-on, other), any severance, change-of-control and retention terms in their words, and first-year cash summed by code per currency from their own figures. Different currencies are never converted, hourly figures and a target bonus are not summed, and equity and terms are never valued. Shows the Offer comparison card.',
  input: z.object({}),
  output: z.object({
    card: z.literal('offers'),
    mixedCurrencies: z.boolean(),
    offers: z.array(
      z.object({
        id: z.string(),
        company: z.string(),
        role: z.string(),
        items: z.array(
          z.object({
            kind: z.string(),
            label: z.string().optional(),
            amount: z.number(),
            currency: z.string().optional(),
            period: z.string(),
            includes: z.string().optional(),
            vesting: z.string().optional(),
            cliff: z.string().optional(),
            strike: z.string().optional(),
            shareClass: z.string().optional()
          })
        ),
        severance: z.string().optional(),
        changeOfControl: z.string().optional(),
        retention: z.string().optional(),
        firstYear: z.record(z.string(), z.number()),
        hourly: z.boolean()
      })
    )
  }),
  checks: ['the person’s figures only', 'no conversion', 'no equity value', 'terms as typed'],
  run: (ctx) => {
    const c = compare(ctx.offers ?? [])
    return {
      card: 'offers' as const,
      mixedCurrencies: c.mixedCurrencies,
      offers: c.columns.map((col) => ({
        id: col.offer.id,
        company: col.offer.company,
        role: col.offer.role,
        items: col.offer.items,
        ...Object.fromEntries(OFFER_TERMS.flatMap((t) => (col.offer[t] ? [[t, col.offer[t]]] : []))),
        firstYear: col.firstYear,
        hourly: col.hourly
      }))
    }
  }
})
