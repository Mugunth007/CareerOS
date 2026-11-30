import { useRef, useState } from 'react'
import { Button, Card, Field, Row, Rows, Select, Tag, focusSoon } from '../../ui'
import {
  CREDENTIAL_STATUSES,
  statusesFor,
  CREDENTIAL_TYPES,
  type CredentialType,
  type Id,
  type Message,
  type Rec
} from '../../model/types'
import { STATUS_NOT_SET, STATUS_WORD, TYPE_WORD } from '../messages'
import type { MessageActions } from './actions'
import {
  ADD_CREDENTIAL_KIND,
  CANCEL,
  CONFIRM,
  CREDENTIAL_DISMISSED,
  CREDENTIAL_FIELDS,
  CREDENTIAL_GONE,
  CREDENTIAL_ISSUER,
  CREDENTIAL_KIND,
  CREDENTIAL_NAME,
  CREDENTIAL_REGION,
  CREDENTIAL_STATUS,
  CREDENTIAL_TYPE,
  EDIT,
  REMOVE,
  SAVE_CREDENTIAL,
  STATUS_YOURS,
  UNCONFIRMED_WORD,
  UNDO,
  confirmOne,
  credentialRemoved,
  editOne,
  quoted,
  removeCredential,
  undoCredential
} from './copy'

type Cred = Extract<Rec, { kind: 'credential' }>

/** A control inside this card, found again after the screen is drawn. */
const inCard = (root: HTMLElement | null, key: string) => () =>
  [...(root?.querySelectorAll<HTMLElement>('[data-focus]') ?? [])].find((el) => el.dataset.focus === key)

/** A fixed list shown by its words; the value kept is the option's key. */
const TYPE_OPTIONS = CREDENTIAL_TYPES.map((v) => TYPE_WORD[v])
/** The statuses that fit the chosen type (#442): a clearance can be "Eligible, not read in", a degree "Applied". */
const statusOptions = (type: string) => statusesFor(typeOf(type)).map((v) => STATUS_WORD[v])
const typeOf = (label: string) => CREDENTIAL_TYPES.find((v) => TYPE_WORD[v] === label) ?? ''
const statusOf = (label: string) => CREDENTIAL_STATUSES.find((v) => STATUS_WORD[v] === label) ?? ''

/** The status as the person set it, or that it isn't set: "in progress" is never drawn as held. */
function StatusTag({ rec }: { rec: Cred }) {
  if (!rec.status) return <Tag tone="outline">{STATUS_NOT_SET}</Tag>
  const tone = rec.status === 'active' ? 'new' : rec.status === 'lapsed' || rec.status === 'expired' ? 'del' : 'neutral'
  return <Tag tone={tone}>{STATUS_WORD[rec.status]}</Tag>
}

/** "Add a credential": the name in the person's exact words, the type, issuer, region and status. */
function CredentialForm({
  busy,
  start,
  onSave,
  onCancel
}: {
  busy: boolean
  /** The type the form starts at, which the person can change. */
  start?: CredentialType
  onSave: (values: Record<string, string>) => Promise<string | null>
  onCancel: () => void
}) {
  const [name, setName] = useState('')
  const [type, setType] = useState(start ? TYPE_WORD[start] : '')
  const [issuer, setIssuer] = useState('')
  const [region, setRegion] = useState('')
  const [status, setStatus] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <form
      className="chat-contact-form"
      aria-label={CREDENTIAL_FIELDS}
      onSubmit={async (e) => {
        e.preventDefault()
        setProblem(await onSave({ name, type: typeOf(type), issuer, region, status: statusOf(status) }))
      }}
    >
      <Field label={CREDENTIAL_NAME} value={name} onChange={setName} />
      <Select label={CREDENTIAL_TYPE} value={type} options={TYPE_OPTIONS} onChange={setType} />
      <Field label={CREDENTIAL_ISSUER} value={issuer} onChange={setIssuer} />
      <Field label={CREDENTIAL_REGION} value={region} onChange={setRegion} />
      <Select label={CREDENTIAL_STATUS} value={status} options={statusOptions(type)} onChange={setStatus} />
      <p className="chat-meta">{STATUS_YOURS}</p>
      {problem && (
        <p className="chat-meta" role="alert">
          {problem}
        </p>
      )}
      <div className="ui-actions">
        <Button type="submit" variant="primary" disabled={busy}>
          {SAVE_CREDENTIAL}
        </Button>
        <Button onClick={onCancel}>{CANCEL}</Button>
      </div>
    </form>
  )
}

/**
 * The Credential card (PRD 6.5), drawn live from its record: Confirm while it needs the person's OK, Edit (opens
 * Details) and Remove, with Undo. With no record yet it is the "Add a credential" form.
 */
export function CredentialCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { recordId?: Id; dismissed?: boolean; credType?: CredentialType }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  if (card.dismissed)
    return (
      <div ref={ref}>
        <Card kind={ADD_CREDENTIAL_KIND}>
          <p>{CREDENTIAL_DISMISSED}</p>
        </Card>
      </div>
    )
  if (!card.recordId)
    return (
      <div ref={ref}>
        <Card kind={ADD_CREDENTIAL_KIND}>
          <CredentialForm
            busy={a.busy}
            start={card.credType}
            onCancel={() => a.onDismissCredential(msg.id)}
            onSave={async (v) => {
              const why = await a.onAddCredential(msg.id, v)
              if (!why) focusSoon(inCard(ref.current, 'edit'))
              return why
            }}
          />
        </Card>
      </div>
    )
  const found = a.byId.get(card.recordId)
  const rec = found?.kind === 'credential' ? found : undefined
  if (!rec || rec.prov.review === 'rejected') {
    const removed = rec && a.removedFacts.has(rec.id)
    return (
      <div ref={ref}>
        <Card
          kind={CREDENTIAL_KIND}
          actions={
            removed ? (
              <Button
                aria-label={undoCredential(rec.name)}
                onClick={() => {
                  a.onUndoCredential(rec.id)
                  focusSoon(inCard(ref.current, 'edit'))
                }}
              >
                {UNDO}
              </Button>
            ) : undefined
          }
        >
          <p data-focus="removed">{removed ? credentialRemoved(rec.name) : CREDENTIAL_GONE}</p>
        </Card>
      </div>
    )
  }
  const unreviewed = rec.prov.review === 'unreviewed'
  return (
    <div ref={ref}>
      <Card
        kind={CREDENTIAL_KIND}
        title={rec.name}
        actions={
          <>
            {unreviewed && (
              <Button
                variant="primary"
                disabled={a.busy}
                aria-label={confirmOne(rec.name)}
                onClick={() => {
                  a.onConfirm([rec.id])
                  focusSoon(inCard(ref.current, 'edit'))
                }}
              >
                {CONFIRM}
              </Button>
            )}
            <Button data-focus="edit" aria-label={editOne(rec.name)} onClick={() => a.onFact(rec.id)}>
              {EDIT}
            </Button>
            <Button
              variant="ghost"
              disabled={a.busy}
              aria-label={removeCredential(rec.name)}
              onClick={() => {
                a.onRemoveCredential(rec.id)
                focusSoon(inCard(ref.current, 'removed'))
              }}
            >
              {REMOVE}
            </Button>
          </>
        }
      >
        <Rows label={rec.name}>
          <Row
            label={
              [rec.type ? TYPE_WORD[rec.type] : '', rec.issuer, rec.region].filter(Boolean).join(' · ') || rec.name
            }
            trailing={
              <>
                <StatusTag rec={rec} />
                {unreviewed && <Tag tone="outline">{UNCONFIRMED_WORD}</Tag>}
              </>
            }
          >
            {rec.prov.quote && quoted(rec.prov.quote)}
          </Row>
        </Rows>
      </Card>
    </div>
  )
}
