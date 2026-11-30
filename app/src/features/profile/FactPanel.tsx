import { useEffect, useRef, useState } from 'react'
import { useStore } from 'zustand'
import { Button, Tag, focusSoon } from '../../ui'
import { labelOf, titleOf } from '../../domain/labels'
import type { Repo } from '../../model/repo'
import type { Id } from '../../model/types'
import type { Runtime } from '../../runtime/types'
import { REVIEW_TONE, REVIEW_WORDS, listedUnder } from '../messages'
import { SaveError } from '../SaveError'
import {
  BRING_BACK,
  UNCONFIRM,
  CONFIRM,
  EDIT,
  FACT_GONE,
  FACT_REJECTED,
  REJECT,
  SOURCE_SAYS,
  confirmLabel,
  editLabel,
  fromSource,
  rejectLabel
} from './copy'
import { RecordEditor } from './RecordEditor'
import { createProfileStore } from './profileStore'
import { metaOf, valuesOf } from './recordFields'
import './profile.css'

/**
 * One fact, for the shell's side panel: what it says, its state, the words it was read from and their source, and
 * Confirm, Reject (or Bring back) and Edit, saved the same way as on Profile.
 */
export function FactPanel({ repo, rt, id }: { repo: Repo; rt: Runtime; id: Id }) {
  const [store] = useState(() => createProfileStore(repo, rt))
  const s = useStore(store)
  const [editing, setEditing] = useState(false)
  const editRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    void store.getState().load()
  }, [store])

  if (!s.loaded) return null
  const rec = s.records.find((r) => r.id === id)
  if (!rec) return <p>{FACT_GONE}</p>
  const source = s.sources.find((x) => x.id === rec.prov.sourceId)
  const review = rec.prov.review
  const who = labelOf(rec)
  const positions = s.records.flatMap((r) =>
    r.kind === 'position' && r.prov.review !== 'rejected' ? [{ id: r.id, label: `${r.title}, ${r.organization}` }] : []
  )
  const done = () => {
    setEditing(false)
    focusSoon(() => editRef.current)
  }

  return (
    <div className="fact-panel">
      <h3 className="fact-panel-title type-display">{titleOf(rec)}</h3>
      <div className="fact-panel-tags">
        <Tag tone={REVIEW_TONE[review]}>{REVIEW_WORDS[review]}</Tag>
      </div>
      {metaOf(rec).length > 0 && <p className="hint">{metaOf(rec).join(' · ')}</p>}
      {review === 'rejected' && <p>{FACT_REJECTED}</p>}
      <div className="where">
        <div className="hint">
          <span>{SOURCE_SAYS}</span> · <span>{fromSource(source?.name)}</span>
        </div>
        <blockquote>{rec.prov.quote}</blockquote>
        {rec.prov.anchor && <div className="hint">{listedUnder(rec.prov.anchor)}</div>}
      </div>
      <SaveError message={s.saveError} onDismiss={s.dismissSaveError} />
      {editing ? (
        <RecordEditor
          kind={rec.kind}
          initial={valuesOf(rec)}
          positions={positions}
          onCancel={done}
          onSave={async (k, v) => {
            if (await s.save(k, v, rec.id)) done()
          }}
        />
      ) : (
        <div className="row-start">
          {review === 'unreviewed' && (
            <Button
              variant="primary"
              disabled={s.busy}
              aria-label={confirmLabel(who)}
              onClick={() => {
                void s.confirm([rec.id])
                focusSoon(() => editRef.current)
              }}
            >
              {CONFIRM}
            </Button>
          )}
          {review !== 'rejected' && (
            <Button ref={editRef} disabled={s.busy} aria-label={editLabel(who)} onClick={() => setEditing(true)}>
              {EDIT}
            </Button>
          )}
          {review === 'confirmed' && (
            <Button disabled={s.busy} onClick={() => void s.restore([{ id: rec.id, review: 'unreviewed' }])}>
              {UNCONFIRM}
            </Button>
          )}
          {review === 'rejected' ? (
            <Button disabled={s.busy} onClick={() => void s.restore([{ id: rec.id, review: 'unreviewed' }])}>
              {BRING_BACK}
            </Button>
          ) : (
            <Button
              variant="ghost"
              disabled={s.busy}
              aria-label={rejectLabel(who)}
              onClick={() => void s.reject(rec.id)}
            >
              {REJECT}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
