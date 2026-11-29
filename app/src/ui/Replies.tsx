import { useState } from 'react'
import './coach.css'
import './Replies.css'

interface ReplyOption {
  id: string
  label: string
  /** The one reply the coach recommends: filled in the coach colour. */
  primary?: boolean
}

/**
 * Quick replies under a coach message. Once one is picked the group locks: every reply stays readable and
 * focusable, the chosen one is marked aria-pressed, and none can be picked again.
 */
export function QuickReplies({
  label,
  options,
  onPick,
  picked: pickedProp,
  stale = false
}: {
  /** The group's accessible name, such as "Replies". */
  label: string
  options: ReplyOption[]
  onPick: (id: string) => void
  /** The reply already chosen, for a conversation read back later. Without it the group tracks its own pick. */
  picked?: string
  /** A newer message has come since: the group stays readable but can't be picked (#219). */
  stale?: boolean
}) {
  const [own, setOwn] = useState<string | undefined>(undefined)
  const picked = pickedProp ?? own
  const locked = picked !== undefined || stale
  return (
    <div className={`ui-replies${locked ? ' locked' : ''}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`ui-reply${o.primary ? ' primary' : ''}`}
          aria-pressed={locked ? picked === o.id : undefined}
          aria-disabled={locked ? true : undefined}
          onClick={() => {
            if (locked) return
            setOwn(o.id)
            onPick(o.id)
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Suggested next messages, as dashed pills above the composer. */
export function Suggestions({
  label,
  items,
  onPick
}: {
  label: string
  items: { id: string; label: string }[]
  onPick: (id: string) => void
}) {
  if (!items.length) return null
  return (
    <div className="ui-suggestions" role="group" aria-label={label}>
      {items.map((s) => (
        <button key={s.id} type="button" className="ui-suggestion" onClick={() => onPick(s.id)}>
          {s.label}
        </button>
      ))}
    </div>
  )
}
