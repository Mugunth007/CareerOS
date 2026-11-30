import { useRef, useState } from 'react'
import { Button, Card, Check, Field, Row, Rows, Select, TextArea, focusSoon } from '../../ui'
import type { BreakFields } from '../../domain/breaks'
import { BREAK_LABELS, type CareerBreak, type Id, type Message } from '../../model/types'
import type { MessageActions } from './actions'
import { explainOf } from './glossary'
import {
  ADD_BREAK_KIND,
  REPLY_WORDS,
  BREAK_DISMISSED,
  BREAK_END,
  BREAK_FIELDS,
  BREAK_GONE,
  BREAK_KIND,
  BREAK_LABEL,
  BREAK_NOTE,
  BREAK_NOTE_HINT,
  BREAK_ONGOING,
  BREAK_START,
  CANCEL,
  EDIT,
  FLAG_BREAK_LABELS,
  PRIVATE_NOTE,
  REMOVE,
  SAVE_BREAK,
  UNDO,
  breakRemoved,
  breakWhen,
  editBreak,
  removeBreak,
  undoBreak
} from './copy'

/** A control inside this card, found again after the screen is drawn. */
const inCard = (root: HTMLElement | null, key: string) => () =>
  [...(root?.querySelectorAll<HTMLElement>('[data-focus]') ?? [])].find((el) => el.dataset.focus === key)

const LABEL_OPTIONS = BREAK_LABELS.map((l) => FLAG_BREAK_LABELS[l])
const labelOf = (words: string) => BREAK_LABELS.find((l) => FLAG_BREAK_LABELS[l] === words) ?? 'personal'
/** The break's label and dates, for the buttons' names and the Undo line. Never its note. */
const words = (b: CareerBreak) => `${FLAG_BREAK_LABELS[b.label]}, ${breakWhen(b.start, b.end)}`

const EMPTY: BreakFields = { start: '', end: '', label: 'personal', reason: '' }

/** The career break form: start, end or "still on it", a label ("Personal reasons" by default) and a private note. */
function BreakForm({
  busy,
  start,
  onSave,
  onCancel
}: {
  busy: boolean
  start: BreakFields
  onSave: (f: BreakFields) => Promise<string | null>
  onCancel: () => void
}) {
  const [f, setF] = useState({ ...start, end: start.end === 'present' ? '' : start.end })
  const [ongoing, setOngoing] = useState(start.end === 'present')
  const [problem, setProblem] = useState<string | null>(null)
  const set = (k: keyof BreakFields) => (v: string) => setF((x) => ({ ...x, [k]: v }))
  return (
    <form
      className="chat-contact-form"
      aria-label={BREAK_FIELDS}
      onSubmit={async (e) => {
        e.preventDefault()
        setProblem(await onSave({ ...f, end: ongoing ? 'present' : f.end }))
      }}
    >
      <Field label={BREAK_START} value={f.start} onChange={set('start')} placeholder="2021-03" />
      {!ongoing && <Field label={BREAK_END} value={f.end} onChange={set('end')} placeholder="2023-09" />}
      <Check label={BREAK_ONGOING} checked={ongoing} onChange={setOngoing} />
      <Select
        label={BREAK_LABEL}
        value={FLAG_BREAK_LABELS[f.label]}
        options={LABEL_OPTIONS}
        onChange={(w) => setF((x) => ({ ...x, label: labelOf(w) }))}
      />
      <TextArea label={BREAK_NOTE} hint={BREAK_NOTE_HINT} minRows={2} value={f.reason} onChange={set('reason')} />
      {problem && (
        <p className="chat-meta" role="alert">
          {problem}
        </p>
      )}
      <div className="ui-actions">
        <Button type="submit" variant="primary" disabled={busy}>
          {SAVE_BREAK}
        </Button>
        <Button onClick={onCancel}>{CANCEL}</Button>
      </div>
    </form>
  )
}

/**
 * The Career break card (PRD 6.5), drawn live from the break: its dates and label, with Edit (in place) and Remove,
 * with Undo. The private note shows only here, to the person. With no break yet it is the "Add a career break" form.
 */
export function BreakCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { breakId?: Id; dismissed?: boolean }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [editing, setEditing] = useState(false)
  if (card.dismissed)
    return (
      <div ref={ref}>
        <Card
          kind={ADD_BREAK_KIND}
          actions={
            // Cancelling a break never closes the way back in (#464).
            <Button onClick={() => a.onAsk('see-routes')}>{REPLY_WORDS['see-routes']}</Button>
          }
        >
          <p>{BREAK_DISMISSED}</p>
        </Card>
      </div>
    )
  if (!card.breakId)
    return (
      <div ref={ref}>
        <Card kind={ADD_BREAK_KIND} {...explainOf('career-break')}>
          <BreakForm
            busy={a.busy}
            start={EMPTY}
            onCancel={() => a.onDismissBreak(msg.id)}
            onSave={async (f) => {
              const why = await a.onAddBreak(msg.id, f)
              if (!why) focusSoon(inCard(ref.current, 'edit'))
              return why
            }}
          />
        </Card>
      </div>
    )
  const b = a.breaks.find((x) => x.id === card.breakId)
  if (!b) {
    const removed = a.removedBreaks.get(card.breakId)
    return (
      <div ref={ref}>
        <Card
          kind={BREAK_KIND}
          actions={
            removed ? (
              <Button
                aria-label={undoBreak(words(removed))}
                onClick={() => {
                  a.onUndoBreak(removed.id)
                  focusSoon(inCard(ref.current, 'edit'))
                }}
              >
                {UNDO}
              </Button>
            ) : undefined
          }
        >
          <p data-focus="removed">{removed ? breakRemoved(words(removed)) : BREAK_GONE}</p>
        </Card>
      </div>
    )
  }
  const title = FLAG_BREAK_LABELS[b.label]
  return (
    <div ref={ref}>
      <Card
        kind={BREAK_KIND}
        title={title}
        {...explainOf('career-break')}
        actions={
          editing ? undefined : (
            <>
              <Button data-focus="edit" aria-label={editBreak(words(b))} onClick={() => setEditing(true)}>
                {EDIT}
              </Button>
              <Button
                variant="ghost"
                disabled={a.busy}
                aria-label={removeBreak(words(b))}
                onClick={() => {
                  a.onRemoveBreak(b.id)
                  focusSoon(inCard(ref.current, 'removed'))
                }}
              >
                {REMOVE}
              </Button>
            </>
          )
        }
      >
        {editing ? (
          <BreakForm
            busy={a.busy}
            start={{ start: b.start, end: b.end ?? '', label: b.label, reason: b.reason ?? '' }}
            onCancel={() => {
              setEditing(false)
              focusSoon(inCard(ref.current, 'edit'))
            }}
            onSave={async (f) => {
              const why = await a.onUpdateBreak(b.id, f)
              if (!why) {
                setEditing(false)
                focusSoon(inCard(ref.current, 'edit'))
              }
              return why
            }}
          />
        ) : (
          <Rows label={title}>
            <Row label={breakWhen(b.start, b.end)}>
              {b.reason && (
                <span>
                  {PRIVATE_NOTE}: {b.reason}
                </span>
              )}
            </Row>
          </Rows>
        )}
      </Card>
    </div>
  )
}
