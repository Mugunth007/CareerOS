import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool, type CardRef } from './types'

export const leaveOut = tool({
  name: 'leaveOut',
  kind: 'propose',
  description: 'Offers to leave a role, school or credential, or its dates, off one resume, as a card.',
  input: z.object({ resumeId: z.string(), recordId: z.string(), what: z.enum(['record', 'dates']) }),
  output: z.object({ card: z.string() }).catchall(z.unknown()),
  checks: ['the record is not touched'],
  run: (ctx, i): CardRef => {
    const doc = ctx.resumes.find((d) => d.id === i.resumeId)
    if (!doc) return { card: 'none', refused: 'no-resume' }
    return {
      card: 'leave-out',
      resumeId: doc.id,
      leaveOut: C.leaveOut.run({ doc, recordId: i.recordId, what: i.what })
    }
  }
})
