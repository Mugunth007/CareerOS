import { useRef, useState } from 'react'
import { BREAK_LABELS, type CareerBreak, type Id } from '../../model/types'
import { Button, Card, Field, Row, Rows, Select, TextArea, focusSoon, useToast } from '../../ui'
import type { BreakFields } from './profileStore'
import {
  ADD_BREAK,
  BREAKS,
  BREAKS_HINT,
  BREAK_END,
  BREAK_FIELDS,
  BREAK_KIND,
  BREAK_LABEL_WORDS,
  BREAK_REASON,
  BREAK_REASON_HINT,
  BREAK_START,
  CANCEL,
  CHOOSE_LABEL,
  EDIT,
  NO_BREAKS,
  PRIVATE_NOTE,
  REMOVE,
  SAVE,
  UNDO,
  breakDates,
  breakRemoved,
  editBreakLabel,
  removeBreakLabel
} from './copy'

const EMPTY: BreakFields = { start: '', end: '', label: 'personal', reason: '' }
const words = (b: Pick<CareerBreak, 'label' | 'start' | 'end'>) =>
  `${BREAK_LABEL_WORDS[b.label]}, ${breakDates(b.start, b.end)}`

function BreakForm({
  start,
  busy,
  onSave,
  onCancel
}: {
  start: BreakFields
  busy: boolean
  onSave: (f: BreakFields) => Promise<string | null>
  onCancel: () => void
}) {
  const [f, setF] = useState(start)
  const [problem, setProblem] = useState<string | null>(null)
  const set = (k: keyof BreakFields) => (v: string) => setF((x) => ({ ...x, [k]: v }))
  return (
    <form
      className="profile-break-form"
      aria-label={BREAK_FIELDS}
      onSubmit={async (e) => {
        e.preventDefault()
        setProblem(await onSave(f))
      }}
    >
      <Field label={BREAK_START} value={f.start} onChange={set('start')} placeholder="2021-03" />
      <Field label={BREAK_END} value={f.end} onChange={set('end')} placeholder="2023-09" />
      <Select
        label={BREAK_KIND}
        value={BREAK_LABEL_WORDS[f.label]}
        options={BREAK_LABELS.map((l) => BREAK_LABEL_WORDS[l])}
        placeholder={CHOOSE_LABEL}
        onChange={(w) =>
          setF((x) => ({ ...x, label: BREAK_LABELS.find((l) => BREAK_LABEL_WORDS[l] === w) ?? 'personal' }))
        }
      />
      <TextArea
        className="span2"
        label={BREAK_REASON}
        hint={BREAK_REASON_HINT}
        minRows={2}
        value={f.reason}
        onChange={set('reason')}
      />
      {problem && (
        <p className="hint span2" role="alert">
          {problem}
        </p>
      )}
      <div className="ui-actions span2">
        <Button type="submit" variant="primary" disabled={busy || !f.start.trim()}>
          {SAVE}
        </Button>
        <Button onClick={onCancel}>{CANCEL}</Button>
      </div>
    </form>
  )
}

/**
 * Career breaks (PRD 6.5): dates and a fixed label, "Personal reasons" by default. A note the person types is kept only
 * here, never in a resume, a draft or what Claude reads. Edit and Remove, with Undo.
 */
export function CareerBreaks({
  breaks,
  busy,
  startAdding = false,
  onSave,
  onRemove,
  onPutBack
}: {
  breaks: CareerBreak[]
  busy: boolean
  /** Open the form at once (from "Add a career break" on Things a reader may ask about). */
  startAdding?: boolean
  onSave: (f: BreakFields, id?: Id) => Promise<string | null>
  onRemove: (id: Id) => Promise<CareerBreak | null>
  onPutBack: (b: CareerBreak) => Promise<boolean>
}) {
  const [editing, setEditing] = useState<Id | 'new' | null>(startAdding ? 'new' : null)
  const ref = useRef<HTMLElement>(null)
  const toast = useToast()
  const find = (key: string) => () =>
    [...(ref.current?.querySelectorAll<HTMLElement>('[data-focus]') ?? [])].find((el) => el.dataset.focus === key)
  const sorted = [...breaks].sort((a, b) => b.start.localeCompare(a.start))
  const close = (key: string) => {
    setEditing(null)
    focusSoon(find(key))
  }
  const openForm = (id: Id | 'new') => {
    setEditing(id)
    focusSoon(() => ref.current?.querySelector<HTMLElement>('.profile-break-form input'))
  }
  return (
    <section ref={ref} className="profile-section" aria-label={BREAKS}>
      <Card
        title={BREAKS}
        titleAs="h2"
        actions={
          editing === 'new' ? undefined : (
            <Button data-focus="add" onClick={() => openForm('new')}>
              {ADD_BREAK}
            </Button>
          )
        }
      >
        <p className="hint">{BREAKS_HINT}</p>
        {editing === 'new' && (
          <BreakForm
            start={EMPTY}
            busy={busy}
            onCancel={() => close('add')}
            onSave={async (f) => {
              const problem = await onSave(f)
              if (!problem) close('add')
              return problem
            }}
          />
        )}
        {sorted.length === 0 ? (
          editing !== 'new' && <p>{NO_BREAKS}</p>
        ) : (
          <Rows label={BREAKS}>
            {sorted.map((b, i) => (
              <Row
                key={b.id}
                label={BREAK_LABEL_WORDS[b.label]}
                trailing={
                  editing === b.id ? undefined : (
                    <>
                      <Button
                        size="sm"
                        data-focus={`edit:${b.id}`}
                        aria-label={editBreakLabel(words(b))}
                        onClick={() => openForm(b.id)}
                      >
                        {EDIT}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        aria-label={removeBreakLabel(words(b))}
                        onClick={async () => {
                          const next = sorted[i + 1] ?? sorted[i - 1]
                          const gone = await onRemove(b.id)
                          focusSoon(next ? find(`edit:${next.id}`) : find('add'))
                          if (gone)
                            toast.show(breakRemoved(words(gone)), {
                              label: UNDO,
                              run: () => void onPutBack(gone),
                              focus: find(`edit:${gone.id}`)
                            })
                        }}
                      >
                        {REMOVE}
                      </Button>
                    </>
                  )
                }
              >
                <span className="profile-contact-line">{breakDates(b.start, b.end)}</span>
                {b.reason && (
                  <span className="profile-contact-line">
                    {PRIVATE_NOTE} {b.reason}
                  </span>
                )}
                {editing === b.id && (
                  <BreakForm
                    start={{ start: b.start, end: b.end ?? '', label: b.label, reason: b.reason ?? '' }}
                    busy={busy}
                    onCancel={() => close(`edit:${b.id}`)}
                    onSave={async (f) => {
                      const problem = await onSave(f, b.id)
                      if (!problem) close(`edit:${b.id}`)
                      return problem
                    }}
                  />
                )}
              </Row>
            ))}
          </Rows>
        )}
      </Card>
    </section>
  )
}
