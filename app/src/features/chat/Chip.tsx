import { FactChip } from '../../ui'
import { labelOf } from '../../domain/labels'
import type { Id, Rec } from '../../model/types'
import type { MessageActions } from './actions'
import { REJECTED, REMOVED, STATE_WORDS, UNCONFIRMED, factName } from './copy'

export const short = (s: string, n = 40) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)
/** A fact chip's short label. */
function chipLabel(r: Rec): string {
  if (r.kind === 'position') return short(`${r.organization} · ${r.title}`)
  return short(labelOf(r))
}
/** The short id shown in the check gutter. */
export const gutterId = (id: Id) => id.slice(-4).toUpperCase()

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
      onOpen={() => a.onFact(id)}
    />
  )
}
