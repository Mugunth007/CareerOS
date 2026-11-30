import { useId, type ReactNode, type Ref } from 'react'
import { Check, Minus } from 'lucide-react'
import './coach.css'
import './Card.css'

type Heading = 'h2' | 'h3' | 'h4'

/**
 * The one card shape: a kicker naming the kind, a Fraunces title, the body, an optional reassurance line, an optional
 * "What does this mean?" and an actions row. Every card has a heading: the title, or the kind when there is no title,
 * and the card is a group named by that heading, so a screen reader reaches each card by its heading (#199).
 * Inside a coach other than the default (data-coach on the card or an ancestor) it gets a top rule in that colour.
 */
export function Card({
  kind,
  title,
  titleAs: H = 'h3',
  coach,
  actions,
  reassure,
  explain,
  explainLabel,
  className = '',
  children
}: {
  kind?: ReactNode
  title?: ReactNode
  titleAs?: Heading
  coach?: string
  actions?: ReactNode
  /** A fixed line that describes the posting or the record, never the person, such as "A gap is about…". */
  reassure?: ReactNode
  /** What the card's terms mean, behind a disclosure named by `explainLabel` ("What does this mean?"). */
  explain?: ReactNode
  explainLabel?: string
  className?: string
  children?: ReactNode
}) {
  const headId = useId()
  const named = !!(title || kind)
  return (
    <div
      className={`ui-card ${className}`.trim()}
      data-coach={coach}
      role={named ? 'group' : undefined}
      aria-labelledby={named ? headId : undefined}
    >
      {kind &&
        (title ? (
          <div className="ui-card-kind">{kind}</div>
        ) : (
          <H id={headId} className="ui-card-kind">
            {kind}
          </H>
        ))}
      {title && (
        <H id={headId} className="ui-card-title type-display">
          {title}
        </H>
      )}
      {children}
      {reassure && <p className="ui-card-reassure">{reassure}</p>}
      {explain && explainLabel && (
        <details className="ui-card-explain">
          <summary>{explainLabel}</summary>
          <div className="ui-card-explain-body">{explain}</div>
        </details>
      )}
      {actions && <div className="ui-actions">{actions}</div>}
    </div>
  )
}

/** A row of buttons, wrapping on a narrow screen. */
export function Actions({ children }: { children: ReactNode }) {
  return <div className="ui-actions">{children}</div>
}

/** Rows of a label and something trailing (a tag, an outcome, a meta line), divided by rules. */
export function Rows({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="ui-rows" role="list" aria-label={label}>
      {children}
    </div>
  )
}

export function Row({ label, trailing, children }: { label: ReactNode; trailing?: ReactNode; children?: ReactNode }) {
  return (
    <div className="ui-row" role="listitem">
      <div className="ui-row-main">
        <div>{label}</div>
        {children && <div className="ui-row-sub">{children}</div>}
      </div>
      {trailing && <div className="ui-row-trailing">{trailing}</div>}
    </div>
  )
}

/** A verdict pill: always words. Positive is the accent wash; neutral (a skip) is never red. */
export function Verdict({ tone, children }: { tone: 'positive' | 'neutral'; children: ReactNode }) {
  return <span className={`ui-verdict ${tone}`}>{children}</span>
}

/** Met or Not met, with an icon and the caller's words. */
export function Outcome({ met, children }: { met: boolean; children: ReactNode }) {
  const Icon = met ? Check : Minus
  return (
    <span className={`ui-outcome ${met ? 'met' : 'not-met'}`}>
      <Icon size={14} aria-hidden />
      {children}
    </span>
  )
}

/** The next step: a wash panel with a bold lead, the advice and its actions. */
export function NextStep({ lead, actions, children }: { lead: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="ui-next">
      <p>
        <b>{lead}</b> {children}
      </p>
      {actions && <div className="ui-actions">{actions}</div>}
    </div>
  )
}

/** A quiet line set off by a rule, such as the fixed skip line under a Skip verdict. */
export function Aside({ children }: { children: ReactNode }) {
  return <p className="ui-aside">{children}</p>
}

interface ChecklistItem {
  id: string
  label: ReactNode
  /** Controlled state. Leave it out to let the checkbox keep its own. */
  checked?: boolean
  /** A trailing action or a short note on the right, such as a button or "Acme +3". */
  action?: ReactNode
  /** A line under the label, such as "Meanwhile: apply to Globex." */
  meanwhile?: ReactNode
  /** The box can't be changed, such as a step already done from what is stored; the line under it says why. */
  disabled?: boolean
}

/** A checklist of real checkboxes with labels. */
export function Checklist({
  items,
  onChange,
  label
}: {
  items: ChecklistItem[]
  onChange?: (id: string, checked: boolean) => void
  label?: string
}) {
  const base = useId()
  return (
    <ul className="ui-checklist" aria-label={label}>
      {items.map((it) => {
        const id = `${base}-${it.id}`
        return (
          <li key={it.id}>
            <input
              type="checkbox"
              id={id}
              checked={it.checked}
              disabled={it.disabled}
              defaultChecked={it.checked === undefined ? false : undefined}
              onChange={(e) => onChange?.(it.id, e.target.checked)}
            />
            <label htmlFor={id}>
              {it.label}
              {it.meanwhile && <span className="ui-checklist-meanwhile">{it.meanwhile}</span>}
            </label>
            <span className="ui-checklist-action">{it.action}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** A draft message. When editable, the person can change it in place (contenteditable). */
export function Letter({
  editable,
  label,
  onInput,
  ref,
  children
}: {
  editable?: boolean
  /** The accessible name of the draft when it is editable, such as "Referral note to Priya". */
  label?: string
  onInput?: (text: string) => void
  ref?: Ref<HTMLDivElement>
  children: ReactNode
}) {
  return (
    <div
      ref={ref}
      className="ui-letter"
      contentEditable={editable || undefined}
      suppressContentEditableWarning
      role={editable ? 'textbox' : undefined}
      aria-multiline={editable || undefined}
      aria-label={editable ? label : undefined}
      onInput={onInput ? (e) => onInput(e.currentTarget.innerText) : undefined}
    >
      {children}
    </div>
  )
}

/** A blank the person fills in, inside a letter. */
export function Fill({ children }: { children: ReactNode }) {
  return <span className="ui-fill">{children}</span>
}

/** The rules a draft meets: ok (a check) or waiting on the person (a dash, in attention ink). */
export function RuleList({ items, label }: { items: { state: 'ok' | 'waiting'; text: ReactNode }[]; label?: string }) {
  return (
    <ul className="ui-rules" aria-label={label}>
      {items.map((r, i) => {
        const Icon = r.state === 'ok' ? Check : Minus
        return (
          <li key={i} className={r.state}>
            <Icon size={14} aria-hidden />
            <span>{r.text}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** "Confirm this first": stands in for a draft sentence that waits on an unconfirmed fact. */
export function ConfirmFirst({
  title,
  actions,
  children
}: {
  title: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="ui-confirm-first">
      <b className="ui-confirm-first-title">{title}</b>
      <span className="ui-confirm-first-text">{children}</span>
      {actions && <div className="ui-actions">{actions}</div>}
    </div>
  )
}
