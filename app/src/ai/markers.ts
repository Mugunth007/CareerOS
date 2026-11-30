import type { Id } from '../model/types'

/** A sentence with its `[f:<id>]` markers read out, or the `marker` rule when one of them is malformed. */
export type MarkedSentence = { ok: true; text: string; facts: Id[] } | { ok: false; rule: 'marker' }

const MARKER = /\s*\[f:([\w-]+)\]/g
/** What is left of a marker once the well-formed ones are gone: `[f:]`, `[f rec_1]`, `[F:x]`, an unclosed `[f:x`. */
const BROKEN = /\[\s*f(?=[\s:\]]|$)/i

/**
 * Reads the record markers of one finished sentence (PRD 9.2), for example `You led the migration [f:rec_8x2k].`,
 * into the ids it rests on, in order and once each, and returns the sentence without them. A marker that is not
 * exactly `[f:<id>]` fails the sentence: it is never read as plain text.
 */
export function readMarkers(sentence: string): MarkedSentence {
  const facts = [...new Set([...sentence.matchAll(MARKER)].map((m) => m[1]))]
  const rest = sentence.replace(MARKER, '')
  if (BROKEN.test(rest)) return { ok: false, rule: 'marker' }
  const text = rest
    .replace(/\s+([.!?,;:])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
  return { ok: true, text, facts }
}
