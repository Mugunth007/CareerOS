import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'
import type { DraftRec } from '../../model/types'
import { sourceOf } from './data'

export const proposeFact = tool({
  name: 'proposeFact',
  kind: 'propose',
  description:
    'Offers a fact read from a saved source, as a card the person confirms. Its quote must be in the source.',
  input: z.object({
    sourceId: z.string(),
    draft: z.object({ kind: z.string(), prov: z.object({ quote: z.string() }) }).catchall(z.unknown())
  }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['draft gate'],
  run: (ctx, i): CardRef => {
    const s = sourceOf(ctx, i.sourceId)
    const out = C.proposeFact.run({
      draft: i.draft as unknown as DraftRec,
      source: { text: s.text, ...(s.url ? { url: s.url } : {}) }
    })
    return out.draft
      ? { card: 'fact', draft: out.draft, removed: out.removed }
      : { card: 'none', refused: 'draft-gate' }
  }
})
