import type { Id, Rec } from '../model/types'

/**
 * The fact to describe in new words for a requirement a fit read found partly or in another setting: the first
 * achievement it rests on that is not itself "your words", else its first position. A rejected fact is never offered.
 * The fit read's "Describe this in your own words" link and the Skill coach's related work both use it.
 */
export function relatedFact(recordIds: Id[], records: Rec[]): Rec | undefined {
  const byId = new Map(records.map((r) => [r.id, r]))
  const mine = recordIds.map((id) => byId.get(id)).filter((r): r is Rec => !!r && r.prov.review !== 'rejected')
  return mine.find((r) => r.kind === 'achievement' && !r.bridgeOf) ?? mine.find((r) => r.kind === 'position')
}
