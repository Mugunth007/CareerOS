import { z } from 'zod'
import { CAPABILITIES as C } from '../../workflows/capabilities'
import { tool } from './types'
import { live } from './data'

export const suggestRoles = tool({
  name: 'suggestRoles',
  kind: 'read',
  description: 'Role titles the facts point to, each with the facts behind it.',
  input: z.object({}),
  output: C.suggestRoles.output,
  checks: ['no rejected facts'],
  run: (ctx) => C.suggestRoles.run({ records: live(ctx) })
})
