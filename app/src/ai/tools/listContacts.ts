import { z } from 'zod'
import { tool } from './types'
import { HOW_KNOWN, coachSees } from '../../domain/contacts'

export const listContacts = tool({
  name: 'listContacts',
  kind: 'read',
  description: 'The contacts the person added: id, company and how they know them. Never a name or a note.',
  input: z.object({}),
  output: z.array(z.object({ id: z.string(), company: z.string(), how: z.string().optional() })),
  checks: ['no contact names', 'no private notes'],
  run: (ctx) =>
    ctx.contacts.map((c) => ({
      ...coachSees(c),
      // Only a value from the fixed list: an older contact's own words could hold more than how they know them.
      ...(c.how && (HOW_KNOWN as readonly string[]).includes(c.how) ? { how: c.how } : {})
    }))
})
