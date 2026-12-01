import { z } from 'zod'
import { tool, type CardRef } from './types'

/**
 * Offers an outreach plan (#357, docs/specs/networking.md): the way in for each saved job still to apply for, one step
 * at a time, built by code, after the people not tied to a saved job, such as a search firm (#475). Claude only offers
 * it; the person saves it, marks a step done or passes on it. Contacts are only counted here, never sent.
 */
export const saveOutreachPlan = tool({
  name: 'saveOutreachPlan',
  kind: 'propose',
  description:
    'Offer an outreach plan: first the contacts the person added who are not tied to a saved job (a search firm or recruiter, or someone at a company with no saved job), each asked for a conversation about the search; then for each saved job still to apply for (or the ones named), the way in, in order: a contact the person added there, their own network, an informational interview, then applying. One step at a time; never a quota. Shows an Outreach plan card. Works with no saved jobs when the person added contacts.',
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
    // With no job, the people the person added still give a way in (#475).
    return ids.length || ctx.contacts.length
      ? { card: 'outreach', targetIds: ids }
      : { card: 'none', refused: 'no-jobs' }
  }
})
