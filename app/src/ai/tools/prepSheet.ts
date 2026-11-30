import { z } from 'zod'
import { runTask } from '../task'
import { prepSheet as task } from '../tasks/prepSheet'
import { tool, type CardRef } from './types'
import { live, targetOf } from './data'

export const prepSheet = tool({
  name: 'prepSheet',
  kind: 'generate',
  description:
    'Prepares a recruiter-screen sheet for one saved job, as a card: likely questions with checked outlines. Work, sponsorship, place, notice and pay lines are filled by code.',
  input: z.object({ targetId: z.string() }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['no deal-breaker answers sent', 'no pay figures from Claude', 'chat claim check on each outline sentence'],
  run: async (ctx, i): Promise<CardRef> => {
    const t = targetOf(ctx, i.targetId)
    let questions: { question: string; outline: { text: string; facts: string[] }[] }[] = []
    let by: 'claude' | undefined
    if (ctx.rt) {
      try {
        const out = await runTask(
          ctx.rt,
          task,
          {
            job: { role: t.role, company: t.company, requirements: t.requirements.map((r) => r.text) },
            records: live(ctx)
          },
          ctx.signal
        )
        questions = out.questions.map((q, qi) => ({
          question: q.question,
          outline: q.outline.map((text, si) => ({ text, facts: out.facts?.[qi]?.[si] ?? [] }))
        }))
        by = questions.length ? 'claude' : undefined
      } catch {
        // Without Claude, the card shows the code-filled lines and the fixed general questions.
      }
    }
    return { card: 'screen-prep', targetId: t.id, questions, ...(by ? { by } : {}) }
  }
})
