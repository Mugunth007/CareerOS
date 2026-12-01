import { z } from 'zod'
import { tool } from './types'

/** The person's saved stories (#354): ids, titles, themes and the records they rest on. Never the words they wrote. */
export const listStories = tool({
  name: 'listStories',
  kind: 'read',
  description:
    'The person’s saved interview stories: each one’s id, title, theme and the ids of the facts it rests on. Not the words they wrote themselves.',
  input: z.object({}),
  output: z.array(z.object({ id: z.string(), title: z.string(), theme: z.string(), recordIds: z.array(z.string()) })),
  checks: ['no person-written words'],
  run: (ctx) => (ctx.stories ?? []).map((s) => ({ id: s.id, title: s.title, theme: s.theme, recordIds: s.recordIds }))
})
