import { z } from 'zod'
import { storiesFor } from '../../honesty/stories'
import { tool, type CardRef } from './types'

/**
 * Prep for one saved job's interview (#356, docs/specs/interviews.md): the question areas from its requirements and the
 * saved stories that fit each, matched by code. Shows a Prep card drawn live by code.
 */
export const interviewPrep = tool({
  name: 'interviewPrep',
  kind: 'read',
  description:
    'Interview prep for one saved job: each requirement as a question area, with the ids of the person’s saved stories that fit it (matched by code), and whether the role has a system-design round. Shows a Prep card.',
  input: z.object({ targetId: z.string() }),
  output: z.union([
    z.object({
      card: z.literal('interview-prep'),
      targetId: z.string(),
      areas: z.array(z.object({ requirementId: z.string(), storyIds: z.array(z.string()) })),
      systemDesign: z.boolean()
    }),
    z.object({ card: z.literal('none'), refused: z.literal('no-job') })
  ]),
  checks: ['matching by code', 'posting words are the job’s'],
  run: (ctx, { targetId }): CardRef => {
    const t = ctx.targets.find((x) => x.id === targetId)
    if (!t) return { card: 'none', refused: 'no-job' }
    const fit = ctx.fits.get(t.id) ?? null
    const areas = t.requirements
      .filter((q) => q.tier !== 'gate')
      .map((q) => ({
        requirementId: q.id,
        storyIds: storiesFor(q.id, t, fit, ctx.stories ?? [], ctx.records).map((s) => s.id)
      }))
    return { card: 'interview-prep', targetId: t.id, areas, systemDesign: hasSystemDesign(t.role, t.requirements) }
  }
})

/** True when the role or a requirement names a system-design or architecture round. */
export const hasSystemDesign = (role: string, requirements: { text: string }[]) =>
  /\bsystems? design\b|\barchitect(?:ure|ing)\b/i.test([role, ...requirements.map((q) => q.text)].join(' '))
