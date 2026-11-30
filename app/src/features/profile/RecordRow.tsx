import { useRef, useState } from 'react'
import type { Rec, Source } from '../../model/types'
import { Button, Entry, FactStatus, Spellings, Tag, focusSoon } from '../../ui'
import { RecordEditor, type PositionChoice } from './RecordEditor'
import { labelOf, titleOf } from '../../domain/labels'
import { hasAliases, metaOf, nameOf, valuesOf, type Kind, type Values } from './recordFields'
import { wordsNotInQuote } from './review'
import { BridgeEditor } from './BridgeEditor'
import { listedUnder } from '../messages'
import {
  CONFIRM,
  EDIT,
  REJECT,
  IN_YOUR_WORDS,
  REWORDED,
  SOURCE_SAYS,
  CONFIRMED_WORD,
  UNCONFIRMED_WORD,
  WHERE_FROM,
  YOUR_WORDS,
  ADD_SPELLING,
  DONE,
  OTHER_SPELLINGS,
  SPELLINGS_HINT,
  SPELLING_LABEL,
  STATUS_NOT_SET,
  STATUS_WORD,
  alsoWritten,
  otherSpellingsLabel,
  spellingsButtonLabel,
  removeSpellingLabel,
  describes,
  inYourWordsLabel,
  notInSource,
  plainTitleMeta,
  confirmLabel,
  editLabel,
  fromSource,
  rejectLabel,
  whereFromLabel
} from './copy'

export function RecordRow({
  rec,
  source,
  positions,
  busy,
  onConfirm,
  onReject,
  onSave,
  original,
  startBridge,
  onBridge = async () => null,
  onPlainTitle = async () => null,
  onAliases = async () => null
}: {
  rec: Rec
  source?: Source
  positions: PositionChoice[]
  busy: boolean
  onConfirm: () => void
  onReject: () => void
  onSave: (kind: Kind, values: Values) => Promise<boolean>
  /** For "your words": the fact they describe. */
  original?: Rec
  /** Open "Describe in your own words" at once; a string is the job requirement it is for. */
  startBridge?: string | true
  onBridge?: (text: string) => Promise<string | null>
  onPlainTitle?: (text: string) => Promise<string | null>
  /** Saves the other spellings of the name: null when saved, otherwise why not. */
  onAliases?: (aliases: string[]) => Promise<string | null>
}) {
  const [editing, setEditing] = useState(false)
  const editButton = useRef<HTMLButtonElement>(null)
  // Closing the editor puts focus back on the Edit button it came from (after it is drawn again).
  const close = () => {
    setEditing(false)
    requestAnimationFrame(() => editButton.current?.focus())
  }
  const [showWhere, setShowWhere] = useState(false)
  const [bridging, setBridging] = useState(!!startBridge)
  const [spelling, setSpelling] = useState(false)
  const spellButton = useRef<HTMLButtonElement>(null)
  const aliases = hasAliases(rec) ? (rec.aliases ?? []) : []
  const isBridge = rec.kind === 'achievement' && !!rec.bridgeOf
  const canBridge = (rec.kind === 'achievement' || rec.kind === 'position') && !isBridge
  const unreviewed = rec.prov.review === 'unreviewed'
  const changed = unreviewed && !!rec.prov.changed
  const meta = [
    ...metaOf(rec),
    ...(isBridge && original ? [describes(titleOf(original))] : []),
    ...(rec.kind === 'position' && rec.plainTitle ? [plainTitleMeta(rec.plainTitle)] : []),
    ...(aliases.length ? [alsoWritten(aliases)] : [])
  ]
  // A credential's status is the person's to set; until then it says so, so "in progress" is never read as held.
  const status =
    rec.kind === 'credential' ? (
      rec.status ? (
        <Tag
          tone={
            rec.status === 'active' ? 'new' : rec.status === 'lapsed' || rec.status === 'expired' ? 'del' : 'neutral'
          }
        >
          {STATUS_WORD[rec.status]}
        </Tag>
      ) : (
        <Tag tone="outline">{STATUS_NOT_SET}</Tag>
      )
    ) : null
  const who = labelOf(rec)
  const extra = changed ? wordsNotInQuote(rec) : []
  return (
    <Entry
      itemId={rec.id}
      defaultOpen={!!startBridge}
      title={titleOf(rec)}
      marked={unreviewed}
      tags={
        unreviewed ? (
          <>
            {status}
            {changed && <Tag tone="marker">{REWORDED}</Tag>}
            <FactStatus state="unconfirmed">{UNCONFIRMED_WORD}</FactStatus>
          </>
        ) : (
          <>
            {status}
            {isBridge && <Tag>{YOUR_WORDS}</Tag>}
            <FactStatus state="confirmed">{CONFIRMED_WORD}</FactStatus>
          </>
        )
      }
      meta={meta.length ? meta.map((m, i) => <span key={i}>{m}</span>) : undefined}
      aside={
        unreviewed ? (
          // A fact that is not confirmed shows its source words right away, so it can be checked without opening it.
          <div className="where" data-testid="source-words">
            <div className="hint">
              <span>{SOURCE_SAYS}</span> · <span>{fromSource(source?.name)}</span>
            </div>
            <blockquote>{rec.prov.quote}</blockquote>
            {rec.prov.anchor && <div className="hint">{listedUnder(rec.prov.anchor)}</div>}
            {extra.length > 0 && <div className="hint">{notInSource(extra.join(', '))}</div>}
          </div>
        ) : undefined
      }
    >
      {bridging ? (
        <BridgeEditor
          rec={rec}
          forRequirement={typeof startBridge === 'string' ? startBridge : undefined}
          busy={busy}
          onBridge={onBridge}
          onPlainTitle={onPlainTitle}
          onClose={() => setBridging(false)}
        />
      ) : spelling && hasAliases(rec) ? (
        <Spellings
          title={otherSpellingsLabel(nameOf(rec))}
          items={aliases}
          hint={SPELLINGS_HINT}
          fieldLabel={SPELLING_LABEL}
          addLabel={ADD_SPELLING}
          removeLabel={(x) => removeSpellingLabel(x)}
          onAdd={(x) => onAliases([...aliases, x])}
          onRemove={(x) => void onAliases(aliases.filter((a) => a !== x))}
        >
          <div className="row-start">
            <Button
              onClick={() => {
                setSpelling(false)
                focusSoon(() => spellButton.current)
              }}
            >
              {DONE}
            </Button>
          </div>
        </Spellings>
      ) : editing ? (
        <RecordEditor
          kind={rec.kind}
          initial={valuesOf(rec)}
          positions={positions}
          onCancel={close}
          onSave={async (k, v) => {
            if (await onSave(k, v)) close()
          }}
        />
      ) : (
        <>
          <div className="row-start">
            {unreviewed && (
              <Button
                variant="primary"
                disabled={busy}
                onClick={() => {
                  onConfirm()
                  // Confirm goes away once the fact is confirmed: Edit, beside it, keeps the place.
                  focusSoon(() => editButton.current)
                }}
                aria-label={confirmLabel(who)}
              >
                {CONFIRM}
              </Button>
            )}
            <Button ref={editButton} onClick={() => setEditing(true)} aria-label={editLabel(who)}>
              {EDIT}
            </Button>
            {canBridge && !unreviewed && (
              <Button variant="ghost" onClick={() => setBridging(true)} aria-label={inYourWordsLabel(who)}>
                {IN_YOUR_WORDS}
              </Button>
            )}
            {hasAliases(rec) && (
              <Button
                ref={spellButton}
                variant="ghost"
                onClick={() => setSpelling(true)}
                aria-label={spellingsButtonLabel(nameOf(rec), who)}
              >
                {OTHER_SPELLINGS}
              </Button>
            )}
            {!unreviewed && (
              <Button
                variant="ghost"
                onClick={() => setShowWhere((s) => !s)}
                aria-expanded={showWhere}
                aria-label={whereFromLabel(who)}
              >
                {WHERE_FROM}
              </Button>
            )}
            <span className="spacer" />
            <Button
              variant="danger"
              disabled={busy}
              onClick={(e) => {
                // A rejected fact leaves the list: focus goes to the next fact, else the one before, else the heading.
                const entry = e.currentTarget.closest('.entry')
                const next = entry?.nextElementSibling?.querySelector<HTMLElement>('button')
                const prev = entry?.previousElementSibling?.querySelector<HTMLElement>('button')
                const heading = entry?.closest('section')?.querySelector<HTMLElement>('h2')
                onReject()
                focusSoon(
                  () => next,
                  () => prev,
                  () => heading
                )
              }}
              aria-label={rejectLabel(who)}
            >
              {REJECT}
            </Button>
          </div>
          {showWhere && !unreviewed && (
            <div className="where" data-testid="where">
              <div className="hint">{fromSource(source?.name)}</div>
              <blockquote>{rec.prov.quote}</blockquote>
            </div>
          )}
        </>
      )}
    </Entry>
  )
}
