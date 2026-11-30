import { FactChip, FactNumber, type FactState } from '../../ui'
import { labelOf } from '../../domain/labels'
import type { Id, Rec } from '../../model/types'
import type { MessageActions } from './actions'
import { REJECTED, REMOVED, STATE_WORDS, UNCONFIRMED, factName } from './copy'

/** The one element, drawn by the chat screen, that says what pressing a fact tag does (#461). */
export const CHIP_HELP_ID = 'chat-chip-help'

export const short = (s: string, n = 40) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)
/** A fact chip's short label. */
function chipLabel(r: Rec): string {
  if (r.kind === 'position') return short(`${r.organization} · ${r.title}`)
  return short(labelOf(r))
}
/** A short id for a fact that is no longer in the profile. */
const gutterId = (id: Id) => id.slice(-4).toUpperCase()

/** A fact's state as it is now: confirmed, needs your OK, or rejected (also used for a fact that was removed). */
export function stateOf(id: Id, a: Pick<MessageActions, 'byId'>): FactState {
  const r = a.byId.get(id)
  if (!r || r.prov.review === 'rejected') return 'rejected'
  return r.prov.review === 'confirmed' ? 'confirmed' : 'unconfirmed'
}

/** How many of these facts still need the person's OK, for the checked line. */
export const needsOk = (ids: readonly Id[], a: Pick<MessageActions, 'byId'>) =>
  ids.filter((id) => stateOf(id, a) === 'unconfirmed').length

/**
 * The gutter for one sentence: a numbered button per fact, numbered within the message (see `numberer`),
 * drawn in the fact's real state.
 */
export function Gutter({
  ids,
  num,
  a
}: {
  ids: readonly Id[]
  num: (id: Id) => number
  a: Pick<MessageActions, 'byId' | 'onFact'>
}) {
  return (
    <>
      {ids.map((id) => {
        const r = a.byId.get(id)
        const state = stateOf(id, a)
        const label = r ? labelOf(r) : gutterId(id)
        const word = r ? STATE_WORDS[state] : STATE_WORDS.removed
        return (
          <FactNumber
            key={id}
            n={num(id)}
            state={state}
            name={factName(`${num(id)}, ${label}`, word)}
            onOpen={() => a.onFact(id)}
          />
        )
      })}
    </>
  )
}

/** Numbers facts 1, 2, 3 in the order they are first cited, within one message. */
export function numberer() {
  const seen = new Map<Id, number>()
  return (id: Id) => {
    if (!seen.has(id)) seen.set(id, seen.size + 1)
    return seen.get(id) as number
  }
}

/** A chip for a fact, drawn from the record as it is now, so confirming it changes every chip that cites it. */
export function Chip({ id, a }: { id: Id; a: Pick<MessageActions, 'byId' | 'onFact'> }) {
  const r = a.byId.get(id)
  if (!r)
    return (
      <FactChip
        state="rejected"
        label={gutterId(id)}
        word={REMOVED}
        name={factName(gutterId(id), STATE_WORDS.removed)}
        describedBy={CHIP_HELP_ID}
        onOpen={() => a.onFact(id)}
      />
    )
  const state = r.prov.review === 'confirmed' ? 'confirmed' : r.prov.review === 'rejected' ? 'rejected' : 'unconfirmed'
  return (
    <FactChip
      state={state}
      label={chipLabel(r)}
      word={state === 'rejected' ? REJECTED : UNCONFIRMED}
      name={factName(labelOf(r), STATE_WORDS[state])}
      describedBy={CHIP_HELP_ID}
      onOpen={() => a.onFact(id)}
    />
  )
}
