import { z } from 'zod'
import { tool, type CardRef } from './types'

export const savePlan = tool({
  name: 'savePlan',
  kind: 'propose',
  description: 'Offers a learning plan for one gap across jobs, as a card the person saves.',
  input: z.object({ gap: z.string(), targetIds: z.array(z.string()) }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['jobs must be saved'],
  run: (ctx, i): CardRef => {
    const known = i.targetIds.filter((id) => ctx.targets.some((t) => t.id === id))
    const gap = i.gap.trim()
    return gap ? { card: 'plan', kind: 'learning', gap, targetIds: known } : { card: 'none', refused: 'empty' }
  }
})
