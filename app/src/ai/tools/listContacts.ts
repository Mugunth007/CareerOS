import { z } from 'zod'
import { tool } from './types'
import { sameCompany } from '../../domain/contacts'

// What the coach may know about contacts (#451): that the person has them, and which saved jobs each is at, matched
// by code. Never a name, a note, a company or how the person knows them: data about a third party who didn't choose to
// be here.
export const listContacts = tool({
  name: 'listContacts',
  kind: 'read',
  description:
    'The contacts the person added, as ids only, each with the ids of saved jobs at the same company. Never a name, a note, a company or how they know them.',
  input: z.object({}),
  output: z.array(z.object({ id: z.string(), atJobs: z.array(z.string()) })),
  checks: ['no contact names', 'no private notes', 'no companies'],
  run: (ctx) =>
    ctx.contacts.map((c) => ({
      id: c.id,
      atJobs: ctx.targets.filter((t) => sameCompany(c.company, t.company, [])).map((t) => t.id)
    }))
})
