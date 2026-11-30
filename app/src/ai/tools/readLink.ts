import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { AiError } from '../errors'
import { tool } from './types'
import { newId } from '../../model/ids'

export const readLink = tool({
  name: 'readLink',
  kind: 'generate',
  description: 'Reads a public page the person named, by its URL, into facts for them to confirm.',
  input: z.object({ url: z.string() }),
  output: C.readLink.output,
  checks: ['draft gate', 'page text fenced', 'URL only from the person’s own words'],
  fence: 'web page',
  run: async (ctx, i) => {
    if (!ctx.rt) throw new AiError('unavailable')
    const page = await ctx.rt.browser.readPage(i.url)
    const source = {
      id: newId('src'),
      kind: 'link' as const,
      name: page.url,
      url: page.url,
      text: page.text,
      addedAt: ctx.today.toISOString()
    }
    return C.readLink.run({ source }, ctx)
  }
})
