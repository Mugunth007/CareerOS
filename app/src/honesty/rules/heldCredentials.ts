import type { Rec } from '../../model/types'
import { wordsOf } from '../text'
import type { LineRule } from './rule'

// Words that say a credential is held now. A credential's status is set only by the person (PRD 6.5), and one in
// progress, lapsed or expired is not held, so no line may say "certified" or "licensed" on its strength.
const HELD = new Set([
  'certified',
  'licensed',
  'licenced',
  'registered',
  'accredited',
  'chartered',
  'cleared',
  'credentialed',
  'holds',
  'holder',
  'holding',
  // #453: "You hold an active clearance" on a lapsed one.
  'hold',
  'active',
  'current',
  'valid'
])

type Cred = Extract<Rec, { kind: 'credential' }>
const notHeld = (r: Rec): r is Cred => r.kind === 'credential' && !!r.status && r.status !== 'active'
const held = (r: Rec) => r.kind === 'credential' && (r.status === 'active' || !r.status)
/** True when the words of a name stand together, in order, in the line's words. */
function hasName(name: string, words: string[]): boolean {
  const n = wordsOf(name)
  return n.length > 0 && words.some((_, i) => n.every((w, j) => words[i + j] === w))
}
const named = (c: Cred, words: string[]) => [c.name, ...(c.aliases ?? [])].some((n) => hasName(n, words))

/**
 * A line that says a credential is held ("certified", "licensed", "holds") may not rest on one the person marked in
 * progress, lapsed or expired: not when it names that credential, and not when that is all it rests on.
 */
export const heldRule: LineRule = (line, recs, extra) => {
  const words = wordsOf(line.text)
  const word = words.find((w) => HELD.has(w))
  if (!word) return undefined
  const namedNotHeld = [...recs, ...extra].some((r) => notHeld(r) && named(r, words))
  const onlyNotHeld = recs.some(notHeld) && !recs.some(held)
  if (namedNotHeld || onlyNotHeld) return { problem: 'not-held', term: word }
}
