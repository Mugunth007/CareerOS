import { z } from 'zod'
import type { Rec } from '../../model/types'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { runTask } from '../task'
import { wordDraft } from '../tasks/wordDraft'
import { tool, type CardRef, type ToolContext } from './types'
import { live, targetOf } from './data'

/**
 * Claude's checked wording of a referral ask's or follow-up's sentences about the person's work (#344), by key; empty
 * without Claude, or for any other kind. Only the confirmed achievements the draft rests on, and the job's role and
 * company, are sent: never a contact's name or note.
 */
export async function wordingFor(
  ctx: ToolContext,
  plan: { kind: string; targetId: string; facts: string[] }
): Promise<Record<string, string>> {
  if (!ctx.rt || (plan.kind !== 'referral' && plan.kind !== 'follow-up')) return {}
  const records = live(ctx)
  const slots = plan.facts
    .map((id) => records.find((r) => r.id === id))
    .filter((r): r is Rec & { kind: 'achievement' } => r?.kind === 'achievement' && r.prov.review === 'confirmed')
    .map((r) => ({ key: r.id, fact: r as Rec, template: r.text }))
  if (!slots.length) return {}
  const t = targetOf(ctx, plan.targetId)
  try {
    const out = await runTask(
      ctx.rt,
      wordDraft,
      { kind: plan.kind, job: { role: t.role, company: t.company }, slots, records },
      ctx.signal
    )
    return Object.fromEntries(out.slots.map((s) => [s.key, s.text]))
  } catch {
    // Each slot falls back to the template's sentence.
    return {}
  }
}

export const draftMessage = tool({
  name: 'draftMessage',
  kind: 'generate',
  description:
    'Offers a draft message for one job (who-do-you-know, referral, informational, follow-up or school note) as a card. Built from fixed templates; Claude words only the sentences about the person’s work, each checked.',
  input: z.object({
    kind: z.enum(['who', 'referral', 'informational', 'follow-up', 'school']),
    targetId: z.string(),
    contactId: z.string().optional()
  }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['built by code', 'confirmed facts only', 'no contact names', 'Claude’s slots checked, else the template'],
  run: async (ctx, i): Promise<CardRef> => {
    const plan = C.draftMessage.run({ ...i, records: live(ctx) })
    const worded = await wordingFor(ctx, plan)
    const any = Object.keys(worded).length > 0
    return { card: 'draft', ...plan, ...(any ? { worded, by: 'claude' } : {}) }
  }
})
