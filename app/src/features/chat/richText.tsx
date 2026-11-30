import type { ReactNode } from 'react'

// A Claude-written sentence as text (#335): bold and list items only, drawn as React text nodes, never as HTML. Any
// other markup is shown as the characters it is.

const LIST = /^\s*(?:[-*•]|\d{1,2}[.)])\s+/

/** True for a sentence written as a list item ("- ", "* " or "1. "). */
export const isListItem = (text: string) => LIST.test(text)

/** The sentence with `**bold**` as strong text and its list marker taken off. */
export function richText(text: string): ReactNode {
  const body = text.replace(LIST, '')
  const parts = body.split(/\*\*(.+?)\*\*/g)
  if (parts.length === 1) return body
  return parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : p))
}
