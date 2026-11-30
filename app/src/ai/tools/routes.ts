import { z } from 'zod'
import { tool, type CardRef } from './types'

/** The routes the Routes card shows, by id; their words are fixed per country in the chat feature's copy. */
const ROUTES = ['returnship', 'refresher', 'contract', 'part-time'] as const
/** Where the routes' words are written for; elsewhere they are general and the card says help is limited. */
const WRITTEN_FOR = ['us', 'uk', 'canada']

export const routes = tool({
  name: 'routes',
  kind: 'read',
  description:
    'The routes back in after a career break (returnship, a refresher or credential update, contract and part-time work), for where the person is searching, as a Routes card. Fixed words; names no programme or employer.',
  input: z.object({}),
  output: z.object({ card: z.literal('routes'), routes: z.array(z.string()), limited: z.boolean() }),
  checks: ['fixed copy', 'no programme, employer or figure'],
  run: (ctx): CardRef & { card: 'routes'; routes: string[]; limited: boolean } => ({
    card: 'routes',
    routes: [...ROUTES],
    limited: !WRITTEN_FOR.includes(ctx.where.searching ?? 'elsewhere')
  })
})
