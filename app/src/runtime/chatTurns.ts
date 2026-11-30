import type { SampleTurn } from './platform'
import type { ChatMessage, ChatRequest } from './types'

export const bytes = (s: string) => new TextEncoder().encode(s).length

/**
 * The platform's turns are plain text, with no tool turns (sample.d.ts, contract 0.2.99): tool calls and results the
 * app keeps are written into the turn's text. This wording is our own assumption, not a platform format.
 */
function turnText(m: ChatMessage): string {
  if (typeof m.content === 'string') return m.content
  return m.content
    .map((p) => {
      if (p.type === 'text') return p.text
      if (p.type === 'tool_call') return `[Tool call ${p.id}: ${p.name} ${JSON.stringify(p.input)}]`
      return `[Tool result ${p.id}${p.isError ? ', error' : ''}]\n${p.content}`
    })
    .join('\n\n')
}

/** The request as the platform's turns; `system` becomes a leading user turn. */
export function turnsOf(req: ChatRequest): SampleTurn[] {
  const turns = req.messages.map((m) => ({ role: m.role, content: turnText(m) }))
  return req.system ? [{ role: 'user' as const, content: req.system }, ...turns] : turns
}

/** The request's size as the platform counts it: every turn's text, in UTF-8 bytes. */
export const requestBytes = (req: ChatRequest) => turnsOf(req).reduce((n, t) => n + bytes(t.content), 0)
