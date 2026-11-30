import { z } from 'zod'
import { checkPlanStep } from '../../honesty/planWording'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'
import { live } from './data'

export const savePlan = tool({
  name: 'savePlan',
  kind: 'propose',
  description:
    'Offers a learning plan for one gap across jobs (from gapsAcrossJobs), as a card the person saves: 2 to 6 weeks, each with a search step. You may word each week’s step; never name a course, provider, link or figure.',
  input: z.object({
    gap: z.string(),
    targetIds: z.array(z.string()),
    weeks: z.number().int().optional(),
    wording: z.array(z.string()).optional()
  }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: [
    'jobs must be saved',
    'a gap usually learned in a role gets no plan',
    'no course, provider, link or figure in a step',
    'every week has a search step'
  ],
  run: (ctx, i): CardRef => {
    const gap = i.gap.trim()
    if (!gap) return { card: 'none', refused: 'empty' }
    // A gap usually learned in a role never gets a plan: look at other roles instead.
    const found = C.gapsAcrossJobs
      .run({ targets: ctx.targets, fits: ctx.fits, records: live(ctx), answers: ctx.answers, direction: ctx.direction })
      .gaps.find((g) => g.text.toLowerCase() === gap.toLowerCase() || g.key === gap.toLowerCase())
    if (found?.kind === 'role') return { card: 'offer', reply: 'roles-fit', refused: 'role-gap' }
    const known = (found?.targetIds.length ? found.targetIds : i.targetIds).filter((id) =>
      ctx.targets.some((t) => t.id === id)
    )
    // Code chooses the length: what was asked, kept to 2 to 6 weeks; three when nothing was asked.
    const weeks = Math.min(6, Math.max(2, Math.round(i.weeks ?? 3)))
    const wording = (i.wording ?? []).slice(0, weeks).map((w) => checkPlanStep(w, live(ctx)))
    return {
      card: 'plan',
      kind: 'learning',
      gap: found?.text ?? gap,
      targetIds: known,
      weeks,
      ...(wording.some((w) => w !== null) ? { wording } : {})
    }
  }
})
