import { z } from 'zod'
import { firstNinetySteps, isAccepted, latestAccepted } from '../../domain/firstNinety'
import { checkPlanStep } from '../../honesty/planWording'
import { tool, type CardRef } from './types'
import { live } from './data'

/**
 * Offers a First 90 days plan (#361, docs/specs/plans.md) for a job the person accepted, as a card they save. Code
 * picks the steps from fixed templates, the job's requirements and its fit read; Claude may word a step by its id.
 */
export const firstNinetyDays = tool({
  name: 'firstNinetyDays',
  kind: 'propose',
  description:
    'Offers a plan for the first 90 days in a job the person accepted (status Accepted), as a card they save: steps by month from the job’s requirements. Without an id, the job accepted most recently. You may word a step by its id (manager, thanks, basics, one-to-one, people, deciders, learn, gap-who, own, strength, small, gap-do, check-in, record); never name a course, provider, link or figure.',
  input: z.object({
    targetId: z.string().optional(),
    wording: z.record(z.string(), z.string()).optional()
  }),
  output: z.union([
    z.object({
      card: z.literal('first-90'),
      targetId: z.string(),
      steps: z.array(z.object({ id: z.string(), month: z.number() })),
      wording: z.record(z.string(), z.string()).optional()
    }),
    z.object({ card: z.literal('none'), refused: z.literal('not-accepted') })
  ]),
  checks: [
    'only for an accepted job',
    'steps by code',
    'no course, provider, link or figure in a step',
    'saved only from its card'
  ],
  run: (ctx, i): CardRef => {
    const t = i.targetId ? ctx.targets.find((x) => x.id === i.targetId) : latestAccepted(ctx.targets)
    if (!isAccepted(t)) return { card: 'none', refused: 'not-accepted' }
    const steps = firstNinetySteps(t, ctx.fits.get(t.id), live(ctx))
    const ids = new Set<string>(steps.map((s) => s.id))
    const wording = Object.fromEntries(
      Object.entries(i.wording ?? {}).flatMap(([id, w]) => {
        const ok = ids.has(id) ? checkPlanStep(w, live(ctx)) : null
        return ok ? [[id, ok]] : []
      })
    )
    return {
      card: 'first-90',
      targetId: t.id,
      steps: steps.map((s) => ({ id: s.id, month: s.month })),
      ...(Object.keys(wording).length ? { wording } : {})
    }
  }
})
