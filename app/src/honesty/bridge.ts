import type { Id, Position, Rec } from '../model/types'
import { checkProse } from './checks'
import { lineContext } from './resumeLines'
import type { LineFailure } from './rules'
import { rolesOf } from './rules/roleWords'

// "Your words": the person may describe a real fact in a new field's words, but not add facts to it (decision 2 of the
// 2026-11-27 review). Ordinary words are free; every figure, spelled-out number, name and role or seniority word must
// already be in the fact it describes, or in that fact's position. None of this calls Claude.

/** The fact a bridge describes, and its position: what the bridge may name. */
function evidenceFor(original: Rec, byId: Map<Id, Rec>): Rec[] {
  const pos = original.kind === 'achievement' && original.positionId ? byId.get(original.positionId) : undefined
  const own =
    original.kind === 'position'
      ? [...byId.values()].filter((r) => r.kind === 'achievement' && r.positionId === original.id && !r.bridgeOf)
      : []
  return [original, ...(pos ? [pos] : []), ...own].filter((r) => r.prov.review !== 'rejected')
}

/** The first problem with describing `original` in these words, or undefined when they add nothing to it. */
export function checkBridge(text: string, original: Rec, byId: Map<Id, Rec>): LineFailure | undefined {
  return checkProse(text, evidenceFor(original, byId), lineContext(byId))
}

// What an achievement says the person did, without the people it names: "Briefed the Chief of Staff" keeps
// "Briefed". Capitalised words after the first are names or titles, and so is the word after "the", "a" or "our".
const DETERMINER = /\b(?:the|a|an|our|their|his|her|its|my|to|for|with|by)\s+[\p{L}-]+/giu
const ownAction = (text: string) =>
  text
    .replace(DETERMINER, ' ')
    .split(/\s+/)
    .filter((w, i) => i === 0 || !/^\p{Lu}/u.test(w))
    .join(' ')

/**
 * The first problem with a plain-words title for a position: it may name only what the position and its achievements
 * do, and its role and seniority words must be in the position's own title. An achievement can say who the person
 * worked with ("Briefed the Chief of Staff"), which is not their title; only what it says they did counts (#426).
 */
export function checkPlainTitle(text: string, position: Position, byId: Map<Id, Rec>): LineFailure | undefined {
  const problem = checkProse(text, evidenceFor(position, byId), lineContext(byId))
  if (problem) return problem
  const doing = [...byId.values()].flatMap((r) =>
    r.kind === 'achievement' && r.positionId === position.id && r.prov.review !== 'rejected' ? [ownAction(r.text)] : []
  )
  const own = new Set([position.title, ...doing].flatMap(rolesOf))
  const role = rolesOf(text).find((w) => !own.has(w))
  if (role) return { ok: false, problem: 'term-not-in-records', term: role }
}

/**
 * Bridge wording for one fact (PRD 10 proposeBridge): the words on one line when they describe the fact without adding
 * to it, else the first problem. A fact that is missing or rejected has no wording to propose.
 */
export function proposeBridge({
  records,
  recordId,
  text
}: {
  records: Rec[]
  recordId: Id
  text: string
}): { ok: true; recordId: Id; text: string } | { ok: false; problem: string; term?: string } {
  const byId = new Map(records.map((r) => [r.id, r]))
  const original = byId.get(recordId)
  if (!original) return { ok: false, problem: 'unknown-record' }
  if (original.prov.review === 'rejected') return { ok: false, problem: 'rejected-record' }
  const t = text.replace(/\s+/g, ' ').trim()
  if (!t) return { ok: false, problem: 'empty' }
  const bad = checkBridge(t, original, byId)
  return bad
    ? { ok: false, problem: bad.problem, ...(bad.term ? { term: bad.term } : {}) }
    : { ok: true, recordId, text: t }
}
