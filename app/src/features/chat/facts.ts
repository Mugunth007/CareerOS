import type { Id, Rec } from '../../model/types'

/** One group of the Facts found card: a role with what was done in it, or everything else from the source. */
export interface FactGroup {
  key: Id
  /** The role ("Analyst · Northwind"), or null for the rest of the source. */
  role: string | null
  recs: Rec[]
}

/**
 * The records read from one source, grouped by role (newest role first, each followed by its achievements), then the
 * rest of the source in the order it was read. Rejected records stay in their group, so they can be brought back.
 */
export function groupFacts(recs: Rec[]): FactGroup[] {
  const roles = recs
    .flatMap((r) => (r.kind === 'position' ? [r] : []))
    .sort((a, b) => (b.start ?? '').localeCompare(a.start ?? ''))
  const ids = new Set(roles.map((r) => r.id))
  const groups: FactGroup[] = roles.map((p) => ({
    key: p.id,
    role: `${p.title} · ${p.organization}`,
    recs: [p, ...recs.filter((r) => r.kind === 'achievement' && r.positionId === p.id)]
  }))
  const rest = recs.filter(
    (r) => r.kind !== 'position' && !(r.kind === 'achievement' && r.positionId && ids.has(r.positionId))
  )
  if (rest.length) groups.push({ key: 'rest', role: null, recs: rest })
  return groups
}
