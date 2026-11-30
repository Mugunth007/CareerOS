import { Fragment, useRef, useState } from 'react'
import { Copy } from 'lucide-react'
import { Button, Card, CheckedLine, ConfirmFirst, Letter, RuleList, Tag, announce, focusSoon } from '../../ui'
import { labelOf } from '../../domain/labels'
import { PITCH_WORDS, checkPitchEdit } from '../../honesty/pitch'
import { wordCount } from '../../honesty/draftRules'
import type { Draft, Message, Rec } from '../../model/types'
import type { MessageActions } from './actions'
import { Chip, needsOk } from './Chip'
import {
  CONFIRM_THE_FACT,
  CONFIRM_THIS_FIRST,
  COPIED,
  COPY,
  COPY_WAITS,
  DONE,
  EDIT,
  EDIT_HINT,
  OPEN,
  PITCH_CHECKS,
  PITCH_EMPTY,
  PITCH_GONE,
  PITCH_KIND,
  PITCH_TITLE,
  SELECTED,
  UNDO_EDIT,
  YOUR_EDIT,
  checkedAgainst,
  confirmTheFact,
  leaveItOut,
  LEAVE_IT_OUT,
  pitchFor,
  pitchRule,
  restsOnUnconfirmed
} from './copy'

// The Pitch card (PRD v2.1 sections 6.5 and 7 "My pitch", #337): the person's "Tell me about yourself", drawn live from
// its records. A sentence on a fact rejected or removed since is dropped; one on a fact not confirmed waits behind
// "Confirm this first" and never reaches Copy. Edit runs the pitch's rules on the person's own words.

type State = 'ok' | 'confirm' | 'gone'

export function PitchCard({ msg, pitch, a }: { msg: Message; pitch: Draft; a: MessageActions }) {
  const ref = useRef<HTMLDivElement>(null)
  const letter = useRef<HTMLDivElement>(null)
  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const job = pitch.targetId ? a.targets.get(pitch.targetId) : undefined
  const title = job ? pitchFor(job.role, job.company) : PITCH_TITLE
  const sentences = (pitch.sentences ?? []).map((s, i) => {
    const key = `s${i}`
    const recs = s.facts.map((id) => a.byId.get(id))
    const state: State =
      pitch.leftOut.includes(key) || recs.some((r) => !r || r.prov.review === 'rejected')
        ? 'gone'
        : recs.some((r) => r!.prov.review !== 'confirmed')
          ? 'confirm'
          : 'ok'
    return { ...s, key, state, waiting: recs.filter((r): r is Rec => !!r && r.prov.review !== 'confirmed') }
  })
  const shown = sentences.filter((s) => s.state === 'ok')
  const built = shown.map((s) => s.text).join(' ')
  const waiting = sentences.some((s) => s.state === 'confirm') && !pitch.edited
  const text = pitch.edited ?? built
  const editProblem = pitch.edited
    ? checkPitchEdit(pitch.edited, built, { records: a.records, ...(job ? { job } : {}) })
    : undefined
  const facts = [...new Set(shown.flatMap((s) => s.facts))]
  const rules = [
    { state: wordCount(text) <= PITCH_WORDS ? 'ok' : 'waiting', text: pitchRule('words', wordCount(text)) },
    {
      state: editProblem ? 'waiting' : 'ok',
      text: editProblem ? pitchRule('edit', 0, editProblem) : pitchRule('facts', 0)
    }
  ] as const
  const blocked = waiting || editing || !!editProblem || !text.trim()

  if (job === undefined && pitch.targetId)
    return (
      <Card kind={PITCH_KIND}>
        <p>{PITCH_GONE}</p>
      </Card>
    )

  const copy = async () => {
    try {
      if (!navigator.clipboard) throw new Error('no clipboard')
      await navigator.clipboard.writeText(text)
      setStatus(COPIED)
      announce(COPIED)
      a.onDraftCopied(msg.id)
    } catch {
      const el = letter.current
      const sel = window.getSelection()
      if (el && sel) {
        const range = document.createRange()
        range.selectNodeContents(el)
        sel.removeAllRanges()
        sel.addRange(range)
      }
      setStatus(SELECTED)
      announce(SELECTED)
    }
  }
  const done = () => {
    const el = letter.current
    const typed = el ? (typeof el.innerText === 'string' ? el.innerText : (el.textContent ?? '')) : ''
    setEditing(false)
    a.onEditDraft(msg.id, typed.trim() === built.trim() ? null : typed)
  }

  return (
    <div ref={ref}>
      <Card
        kind={PITCH_KIND}
        title={title}
        className="chat-draft"
        actions={
          <>
            <Button
              variant="primary"
              aria-disabled={blocked}
              aria-describedby={waiting ? `${msg.id}-waits` : undefined}
              onClick={() => {
                if (!blocked) void copy()
              }}
            >
              <Copy size={16} aria-hidden />
              {COPY}
            </Button>
            <Button disabled={!text.trim()} onClick={() => a.onOpenText(title, text)}>
              {OPEN}
            </Button>
            <Button
              aria-pressed={editing}
              disabled={waiting || a.busy}
              onClick={() => {
                if (editing) return done()
                setEditing(true)
                setStatus(null)
                focusSoon(() => letter.current)
              }}
            >
              {editing ? DONE : EDIT}
            </Button>
            {pitch.edited && !editing && (
              <Button variant="ghost" disabled={a.busy} onClick={() => a.onEditDraft(msg.id, null)}>
                {UNDO_EDIT}
              </Button>
            )}
            {waiting && (
              <span className="chat-meta" id={`${msg.id}-waits`}>
                {COPY_WAITS}
              </span>
            )}
          </>
        }
      >
        {pitch.edited && !editing && (
          <p>
            <Tag tone="outline">{YOUR_EDIT}</Tag>
          </p>
        )}
        {editing && <p className="chat-meta">{EDIT_HINT}</p>}
        <Letter key={editing ? 'edit' : 'view'} ref={letter} editable={editing} label={title}>
          {text.trim() ? <p>{text}</p> : <p className="chat-meta">{PITCH_EMPTY}</p>}
        </Letter>
        {!pitch.edited &&
          sentences
            .filter((s) => s.state === 'confirm')
            .map((s) => {
              const label = s.waiting.map(labelOf).join(', ')
              return (
                <ConfirmFirst
                  key={s.key}
                  title={CONFIRM_THIS_FIRST}
                  actions={
                    <>
                      <Button
                        size="sm"
                        disabled={a.busy}
                        aria-label={confirmTheFact(label)}
                        onClick={() => a.onConfirm(s.waiting.map((r) => r.id))}
                      >
                        {CONFIRM_THE_FACT}
                      </Button>
                      <Button
                        size="sm"
                        disabled={a.busy}
                        aria-label={leaveItOut(label)}
                        onClick={() => a.onLeaveOut(msg.id, s.key)}
                      >
                        {LEAVE_IT_OUT}
                      </Button>
                    </>
                  }
                >
                  {restsOnUnconfirmed(s.waiting.map(labelOf))}{' '}
                  {s.waiting.map((r) => (
                    <Fragment key={r.id}>
                      <Chip id={r.id} a={a} />
                    </Fragment>
                  ))}
                </ConfirmFirst>
              )
            })}
        <RuleList label={PITCH_CHECKS} items={[...rules]} />
        {facts.length > 0 && !pitch.edited && (
          <CheckedLine onOpen={() => a.onChecks(facts)}>{checkedAgainst(facts.length, needsOk(facts, a))}</CheckedLine>
        )}
        {status && (
          <p className="chat-meta" aria-hidden>
            {status}
          </p>
        )}
      </Card>
    </div>
  )
}
