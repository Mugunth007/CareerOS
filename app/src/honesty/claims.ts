import type { Id, Rec } from '../model/types'
import { checkLine } from './checks'
import type { LineProblem } from './rules'

export type { LineProblem }

/** A sentence a coach wants to say, and the records it rests on (none for a general sentence). */
export interface Claim {
  text: string
  facts: Id[]
}

/** What may be shown: the sentences that passed, the rule each dropped one failed, and the records the kept ones cite. */
export interface CheckedClaims {
  items: Claim[]
  leftOut: { rule: LineProblem }[]
  checkedAgainst: Id[]
}

/**
 * The chat claim check (docs/specs/chat.md), before a coach message is stored. Every sentence that cites facts runs
 * through the line rules (checkLine) against those records, with the person's skills and name as the context. A
 * failing sentence is dropped, and only the rule it failed is kept, never its words. A sentence that cites no facts
 * is general: it is kept as it is and says nothing about the person.
 */
export function checkClaims(claims: Claim[], records: Rec[]): CheckedClaims {
  const byId = new Map(records.map((r) => [r.id, r]))
  const live = records.filter((r) => r.prov.review !== 'rejected')
  const person = live.find((r) => r.kind === 'person')
  const context = {
    skills: live.flatMap((r) => (r.kind === 'skill' ? [r.name] : [])),
    ...(person?.kind === 'person' ? { personName: person.name } : {})
  }
  const items: Claim[] = []
  const leftOut: { rule: LineProblem }[] = []
  for (const c of claims) {
    const text = c.text.trim()
    if (!text) continue
    const facts = [...new Set(c.facts)]
    if (facts.length === 0) {
      items.push({ text, facts })
      continue
    }
    const r = checkLine({ text, restsOn: facts }, byId, context)
    if (r.ok) items.push({ text, facts })
    else leftOut.push({ rule: r.problem })
  }
  return { items, leftOut, checkedAgainst: [...new Set(items.flatMap((i) => i.facts))] }
}
