import { z } from 'zod'
import { tool, type CardRef } from './types'

/**
 * Offers an outreach plan (#357, docs/specs/networking.md): the way in for each saved job still to apply for, one step
 * at a time, built by code. Claude only offers it; the person saves it, marks a step done or passes on it.
 */
export const saveOutreachPlan = tool({
  name: 'saveOutreachPlan',
  kind: 'propose',
  description:
    'Offer an outreach plan: for each saved job still to apply for (or the ones named), the way in, in order: a contact the person added there, their own network, an informational interview, then applying. One step at a time; never a quota. Shows an Outreach plan card.',
  input: z.object({ targetIds: z.array(z.string()).max(20).optional() }),
  output: z.union([
    z.object({ card: z.literal('outreach'), targetIds: z.array(z.string()) }),
    z.object({ card: z.literal('none'), refused: z.literal('no-jobs') })
  ]),
  checks: ['steps by code', 'one step at a time', 'contacts by id only'],
  run: (ctx, { targetIds }): CardRef => {
    const open = ctx.targets
      .filter((t) => t.status === 'To apply')
      .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
      .map((t) => t.id)
    const ids = targetIds?.length ? targetIds.filter((id) => open.includes(id)) : open
    return ids.length ? { card: 'outreach', targetIds: ids } : { card: 'none', refused: 'no-jobs' }
  }
})
