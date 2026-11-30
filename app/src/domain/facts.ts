import type { Id, Rec } from '../model/types'
import { labelOf } from './labels'

// The person's facts as a coach may read them (PRD 10 listFacts): by kind or by words, never a rejected one.

/** The most facts one call returns. */
const MAX_FACTS = 40

export interface FactItem {
  id: Id
  kind: Rec['kind']
  text: string
  quote: string
  confirmed: boolean
}

const fold = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\p{M}\p{Cf}]/gu, '')
    .toLowerCase()

/**
 * Facts that aren't rejected, in the order they are saved: of one kind when `kind` is given, and holding every one of
 * `words` (ignoring case and accents) in their text or quote when words are given. At most MAX_FACTS.
 */
export function listFacts({
  records,
  kind,
  words
}: {
  records: Rec[]
  kind?: Rec['kind']
  words?: string
}): FactItem[] {
  const want = fold(words ?? '')
    .split(/[^\p{L}\p{N}+#]+/u)
    .filter(Boolean)
  return records
    .filter((r) => r.prov.review !== 'rejected' && (!kind || r.kind === kind))
    .map((r) => ({
      id: r.id,
      kind: r.kind,
      text: labelOf(r),
      quote: r.prov.anchor ? `${r.prov.anchor}\n${r.prov.quote}` : r.prov.quote,
      confirmed: r.prov.review === 'confirmed'
    }))
    .filter((f) => {
      const hay = fold(`${f.text} ${f.quote}`)
      return want.every((w) => hay.includes(w))
    })
    .slice(0, MAX_FACTS)
}
