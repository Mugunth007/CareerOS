import { useId, type ReactNode } from 'react'
import { FileText, Info } from 'lucide-react'
import { Avatar } from './Avatar'
import './coach.css'
import './Message.css'

/** A message from a coach: avatar, name, an optional info button, and the content (bubbles, cards, replies). */
export function CoachMessage({
  coach,
  name,
  initial,
  onInfo,
  infoLabel,
  source,
  children
}: {
  /** The coach id, which sets the colour scope (coach.css). Career is the default. */
  coach?: string
  name: string
  initial: string
  onInfo?: () => void
  /** Required with onInfo: the info button has no visible text. */
  infoLabel?: string
  /** Who wrote this message, in a quiet footer: "Written by CareerOS from your facts", or "Claude read this…". */
  source?: ReactNode
  children: ReactNode
}) {
  const whoId = useId()
  return (
    // Each coach message is an article named by its coach, so a screen reader can move from one to the next.
    <article className="ui-coach-msg" data-coach={coach} aria-labelledby={whoId}>
      <Avatar initial={initial} />
      <div className="ui-msg-body">
        <div className="ui-msg-who">
          <span id={whoId}>{name}</span>
          {onInfo && (
            <button type="button" className="ui-msg-info" onClick={onInfo} aria-label={infoLabel}>
              <Info size={14} aria-hidden />
            </button>
          )}
        </div>
        <div className="ui-msg-content">{children}</div>
        {source && <p className="ui-msg-source">{source}</p>}
      </div>
    </article>
  )
}

/** The text container inside a coach message. */
export function Bubble({ children }: { children: ReactNode }) {
  return <div className="ui-bubble">{children}</div>
}

/** Everything one message from the person holds, as an article named by its speaker ("You"), like a coach's (#438). */
export function PersonMessage({ label, children }: { label: string; children: ReactNode }) {
  return (
    <article className="ui-person-msg" aria-label={label}>
      {children}
    </article>
  )
}

/** The person's own words: an accent bubble on the right. */
export function UserMessage({ children }: { children: ReactNode }) {
  return (
    <div className="ui-user-msg">
      <div className="ui-user-bubble">{children}</div>
    </div>
  )
}

/** Pasted text or a link: material, not the person's own words, so a grey quoted block rather than a bubble. */
export function PastedBlock({ label, mono, children }: { label: ReactNode; mono?: boolean; children: ReactNode }) {
  return (
    <div className="ui-user-msg">
      <div className="ui-pasted">
        <span className="ui-pasted-label">{label}</span>
        <span className={mono ? 'ui-pasted-text mono' : 'ui-pasted-text'}>{children}</span>
      </div>
    </div>
  )
}

/** A file the person added, as a pill. */
export function FileMessage({ name, size }: { name: string; size?: string }) {
  return (
    <div className="ui-user-msg">
      <div className="ui-file">
        <FileText size={18} aria-hidden />
        <span className="ui-file-name">{name}</span>
        {size && <span className="ui-file-size">{size}</span>}
      </div>
    </div>
  )
}

/** A labelled rule in the coach's colour, for a change in the conversation such as a coach joining. */
export function Divider({ coach, children }: { coach?: string; children: ReactNode }) {
  return (
    <p className="ui-divider" data-coach={coach}>
      <span>{children}</span>
    </p>
  )
}

/** A small centred system note. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="ui-note">{children}</p>
}
