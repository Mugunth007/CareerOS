import { WHY_CAREEROS } from '../messages'
import type { Id, Rec } from '../../model/types'
import type { CoachDef } from './coaches'
import { CHECKED_FIRST, CHECKS_EXPLAINED, UNCONFIRMED_NOTE, checkedAgainst, notAPerson } from './copy'
import { Chip } from './Chip'

/** The info panel: who the coach is, that it is Claude and not a person, and what it leads. */
export function CoachInfo({ coach }: { coach: CoachDef }) {
  return (
    <div className="chat-panel" data-coach={coach.id}>
      <p>{notAPerson(coach.name)}</p>
      <ul>
        {coach.leads.map((l) => (
          <li key={l}>{l}</li>
        ))}
        <li>{CHECKED_FIRST}</li>
      </ul>
      <p className="hint">{WHY_CAREEROS}</p>
    </div>
  )
}

/** The facts a message was checked against, each opening on its own. */
export function ChecksPanel({ ids, byId, onFact }: { ids: Id[]; byId: Map<Id, Rec>; onFact: (id: Id) => void }) {
  return (
    <div className="chat-panel">
      <h3 className="chat-panel-title type-display">{checkedAgainst(ids.length)}</h3>
      <p>{CHECKS_EXPLAINED}</p>
      <ul className="chat-panel-facts">
        {ids.map((id) => (
          <li key={id}>
            <Chip id={id} a={{ byId, onFact }} />
          </li>
        ))}
      </ul>
      <p className="chat-meta">{UNCONFIRMED_NOTE}</p>
    </div>
  )
}
