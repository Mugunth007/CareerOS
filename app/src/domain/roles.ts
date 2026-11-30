import type { Id, Position, Rec } from '../model/types'

/** A role title to aim for, with the facts it comes from. */
export interface SuggestedRole {
  title: string
  factIds: Id[]
  /** Where the title came from: the fixed word map, or the person's own roles. */
  from: 'word-map' | 'own'
}

/** How many titles the Roles that fit card offers. */
const MAX_ROLES = 4

/**
 * The role titles to suggest to someone with no direction yet (PRD 6.2 step 6, §10): the word map's titles the
 * person's facts point at (`rolesThatFit` in honesty/wordmap.ts, passed in because domain/ sits below honesty/). When
 * there are none, the person's own most recent role titles and the plain-words titles they typed, without repeats,
 * each citing its role. A rejected role never counts.
 */
export function suggestRoles(
  records: Rec[],
  wordMap: { title: string; factIds: Id[] }[],
  max = MAX_ROLES
): SuggestedRole[] {
  if (wordMap.length)
    return wordMap.slice(0, max).map((r) => ({ title: r.title, factIds: [...r.factIds], from: 'word-map' as const }))
  const roles = records
    .flatMap((r) => (r.kind === 'position' && r.prov.review !== 'rejected' ? [r] : []))
    .sort(newestFirst)
  const found = new Map<string, SuggestedRole>()
  for (const role of roles)
    for (const title of [role.title, role.plainTitle]) {
      const t = title?.replace(/\s+/g, ' ').trim()
      if (!t) continue
      const key = t.toLowerCase()
      const had = found.get(key)
      if (had) {
        if (!had.factIds.includes(role.id)) had.factIds.push(role.id)
      } else found.set(key, { title: t, factIds: [role.id], from: 'own' })
    }
  return [...found.values()].slice(0, max)
}

const isOpen = (r: Position) => !r.end || r.end.toLowerCase() === 'present'
/** A role held now first, then the latest end, then the latest start. */
function newestFirst(a: Position, b: Position): number {
  if (isOpen(a) !== isOpen(b)) return isOpen(a) ? -1 : 1
  const ends = isOpen(a) ? 0 : (b.end ?? '').localeCompare(a.end ?? '')
  return ends || (b.start ?? '').localeCompare(a.start ?? '')
}
