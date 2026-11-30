import { z } from 'zod'
import { templatePitch } from '../../honesty/pitch'
import { runTask } from '../task'
import { draftPitch as task, pitchSentences } from '../tasks/draftPitch'
import { tool, type CardRef } from './types'
import { live } from './data'

/** The person's own words for their roles, saved through Bridge wording. */
const bridgeTerms = (records: ReturnType<typeof live>) =>
  records.flatMap((r) => (r.kind === 'achievement' && r.bridgeOf ? [r.text] : []))

export const draftPitch = tool({
  name: 'draftPitch',
  kind: 'generate',
  description:
    'Writes the person’s “Tell me about yourself” pitch from their confirmed facts, checked sentence by sentence, as a Pitch card. Optionally for one saved job.',
  input: z.object({ targetId: z.string().optional() }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['confirmed facts only', 'line rules', 'no filler', 'own work', 'no total years', '120 words'],
  run: async (ctx, i): Promise<CardRef> => {
    const records = live(ctx)
    const t = i.targetId ? ctx.targets.find((x) => x.id === i.targetId) : undefined
    const job = t ? { company: t.company, role: t.role } : undefined
    const terms = bridgeTerms(records)
    const wants = ctx.direction?.wants ?? ''
    let sentences: { text: string; facts: string[] }[] | null = null
    if (ctx.rt) {
      try {
        const out = await runTask(
          ctx.rt,
          task,
          { records, bridgeTerms: terms, wants, ...(job ? { job } : {}) },
          ctx.signal
        )
        sentences = pitchSentences(out)
      } catch {
        // Claude couldn't write it: the template from the same records.
      }
    }
    const by = sentences?.length ? 'claude' : undefined
    if (!sentences?.length)
      sentences = templatePitch({ records, bridgeTerms: terms, wants, ...(job ? { job } : {}) }).sentences
    return { card: 'pitch', sentences, targetId: t?.id ?? '', ...(by ? { by } : {}) }
  }
})
