import { Fragment, useRef, useState, type ReactNode } from 'react'
import { Copy } from 'lucide-react'
import {
  Button,
  Card,
  CheckedLine,
  ConfirmFirst,
  Field,
  Fill,
  Letter,
  Row,
  Rows,
  RuleList,
  Select,
  Tag,
  TextArea,
  announce,
  focusSoon
} from '../../ui'
import { HOW_KNOWN, isSearchContact } from '../../domain/contacts'
import { NEVER_TO_CLAUDE, PRIVATE_NOTE } from '../messages'
import { appliedOn } from '../../domain/followUp'
import { labelOf } from '../../domain/labels'
import { titleOf } from '../../domain/targets'
import type { Id, MessageKind, Message, Offer, Rec, Target } from '../../model/types'
import type { ContactFields, MessageActions } from './actions'
import { Chip, needsOk } from './Chip'
import { explainOf } from './glossary'
import {
  ADD_BREAK,
  ADD_CONTACT,
  ADD_IT,
  ASK_COUNTER,
  COUNTER_HINT,
  COUNTER_LABEL,
  OFFER_DRAFT_GONE,
  acceptTitle,
  counterTitle,
  offerQuestionsTitle,
  APPLIED_LABEL,
  ASK_APPLIED,
  ASK_NEW_THING,
  CANCEL,
  COMPANY_LABEL,
  CONFIRM_THE_FACT,
  CONFIRM_THIS_FIRST,
  CONTACT_DISMISSED,
  CONTACT_FIELDS,
  CONTACT_GONE,
  CONTACT_GONE_DRAFT,
  CONTACT_KIND,
  CONTACT_SAVED_KIND,
  COPIED,
  COPY,
  COPY_WAITS,
  DISMISS,
  DONE,
  DRAFT_CHECKS,
  DRAFT_GONE,
  DRAFT_KINDS,
  EDIT,
  EDIT_HINT,
  EXPLAIN,
  EXPLAIN_HINT,
  EXPLAIN_LABEL,
  FLAGS_HOW,
  FLAGS_KIND,
  FLAGS_LABEL,
  FLAG_KINDS,
  HOW_LABEL,
  LEAVE_IT_OUT,
  NAME_LABEL,
  NEW_THING_HINT,
  NEW_THING_LABEL,
  NO_FLAGS,
  NO_FLAGS_TITLE,
  NO_ROLES_FOR_FLAGS,
  ONLY_YOURS,
  REMOVE,
  ROLE_LABEL,
  SAVE,
  SAVE_CONTACT,
  SCHOOL_TITLE,
  SEARCH_TITLE,
  SELECTED,
  SUMMARY_LEAD,
  UNDO,
  UNDO_EDIT,
  USE_THIS_DAY,
  WHO_TITLE,
  YOUR_EDIT,
  addBreakFor,
  checkedAgainst,
  confirmTheFact,
  contactRemoved,
  contactTitle,
  draftForContact,
  draftLabel,
  editContact,
  editNote,
  explainFlag,
  flagBreak,
  FLAG_BREAK_LABELS,
  flagGap,
  flagOverlap,
  flagShort,
  flagSince,
  flagsTitle,
  followTitle,
  infoTitle,
  leaveItOut,
  quoted,
  referralTitle,
  removeContact,
  restsOnUnconfirmed,
  roleAt,
  undoContact,
  yourWordsOn,
  FLAGS_REASSURE,
  DRAFT_WORDED
} from './copy'
import {
  buildDraft,
  checkEdit,
  draftRules,
  firstName,
  isOfferReply,
  resolveDraft,
  sameCompany,
  spellingsOf,
  type DraftCard as DraftCardData,
  type FactPart,
  type Part,
  type Recipient
} from './drafts'
import { hasDatedRoles, recruiterFlags, type Flag } from '../../domain/flags'

/** A control inside this card, found again after the screen is drawn. Keys are made from ids and fixed words. */
const inCard = (root: HTMLElement | null, key: string) => () =>
  [...(root?.querySelectorAll<HTMLElement>('[data-focus]') ?? [])].find((el) => el.dataset.focus === key)
/** The first control of a kind left in this card. */
const firstIn = (root: HTMLElement | null, selector: string) => () =>
  root?.querySelector<HTMLElement>(selector) ?? undefined

/** A text's paragraphs (a blank line apart), each with its line breaks. */
function paragraphs(text: string): ReactNode {
  return text.split(/\n{2,}/).map((p, i) => (
    <p key={i}>
      {p.split('\n').map((line, j) => (
        <Fragment key={j}>
          {j > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </p>
  ))
}

/** Fixed words, with their line breaks. */
const words = (text: string) =>
  text.split('\n').map((line, j) => (
    <Fragment key={j}>
      {j > 0 && <br />}
      {line}
    </Fragment>
  ))

/** Who a draft is to: the contact it names (saved, or the name the person put on the job on Jobs). */
function recipientOf(
  card: DraftCardData,
  t: Target | undefined,
  a: MessageActions
): { to: Recipient | null; gone: boolean } {
  if (card.kind !== 'referral' && card.kind !== 'search') return { to: null, gone: false }
  if (card.contactId) {
    const c = a.contacts.find((x) => x.id === card.contactId)
    if (!c) return { to: null, gone: true }
    return { to: card.kind === 'search' ? { name: c.name, company: c.company } : { name: c.name }, gone: false }
  }
  const named = t?.contact?.trim()
  return { to: named ? { name: named } : null, gone: !named }
}

function draftTitle(kind: MessageKind, t: Target | undefined, to: Recipient | null, offer?: Offer): string {
  if (kind === 'search') return to?.company ? referralTitle(to.name, to.company) : SEARCH_TITLE
  if (kind === 'accept' || kind === 'counter' || kind === 'questions') {
    const company = offer?.company ?? t?.company ?? ''
    return kind === 'accept'
      ? acceptTitle(company)
      : kind === 'counter'
        ? counterTitle(company)
        : offerQuestionsTitle(company)
  }
  if (!t) return SEARCH_TITLE
  switch (kind) {
    case 'who':
      return WHO_TITLE
    case 'school':
      return SCHOOL_TITLE
    case 'referral':
      return referralTitle(to?.name ?? t.company, t.company)
    case 'informational':
      return infoTitle(t.company)
    case 'follow-up':
      return followTitle(titleOf(t))
  }
}

/** One thing a draft asks only the person: the day they applied, or one new thing in their own words. */
function AskBlock({
  ask,
  onAnswer,
  busy
}: {
  ask: 'applied' | 'new-thing' | 'counter'
  onAnswer: (v: string) => void
  busy: boolean
}) {
  const [value, setValue] = useState('')
  const applied = ask === 'applied'
  const counter = ask === 'counter'
  return (
    <ConfirmFirst
      title={applied ? ASK_APPLIED : counter ? ASK_COUNTER : ASK_NEW_THING}
      actions={
        <Button size="sm" disabled={busy || !value.trim()} onClick={() => onAnswer(value)}>
          {applied ? USE_THIS_DAY : ADD_IT}
        </Button>
      }
    >
      {applied ? (
        <Field label={APPLIED_LABEL} type="date" value={value} onChange={setValue} />
      ) : (
        <TextArea
          label={counter ? COUNTER_LABEL : NEW_THING_LABEL}
          minRows={2}
          value={value}
          onChange={setValue}
          hint={counter ? COUNTER_HINT : NEW_THING_HINT}
        />
      )}
    </ConfirmFirst>
  )
}

/**
 * The Draft message card (PRD 6.5, 9.10): a note built by code from fixed templates and the records it names, drawn
 * live, so confirming a fact anywhere changes it at once. A sentence resting on an unconfirmed fact waits in a "Confirm
 * this first" block, and Copy stays off until each is settled. The rules it is held to are listed, in words, and run
 * again on the person's own edit.
 */
export function DraftCard({ msg, card, a }: { msg: Message; card: DraftCardData; a: MessageActions }) {
  const ref = useRef<HTMLDivElement>(null)
  const letter = useRef<HTMLDivElement>(null)
  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const kind = DRAFT_KINDS[card.kind]
  const t = card.targetId ? a.targets.get(card.targetId) : undefined
  // A reply to an offer (#360) is drawn from the offer; its job, if any, may be gone.
  const offer = card.offerId ? a.offers.get(card.offerId) : undefined
  const forOffer = isOfferReply(card.kind)
  if (forOffer ? !offer : !t && card.kind !== 'search')
    return (
      <Card kind={kind}>
        <p>{forOffer ? OFFER_DRAFT_GONE : DRAFT_GONE}</p>
      </Card>
    )
  const { to, gone } = recipientOf(card, t, a)
  // A note about the search (#475) is about no one job: its wording turns on whether it goes to a search firm.
  const contact = card.contactId ? a.contacts.find((x) => x.id === card.contactId) : undefined
  const paras = buildDraft(card, {
    to,
    records: a.records,
    today: a.today,
    target: t,
    appliedOn: t ? appliedOn(t) : undefined,
    ...(a.direction?.wants ? { wants: a.direction.wants } : {}),
    ...(card.kind === 'search' && contact && isSearchContact(contact) ? { searchFirm: true } : {}),
    ...(offer ? { offer } : {})
  })
  const r = resolveDraft(paras, card, a.records)
  const rests = r.facts.map((id) => a.byId.get(id)).filter((x): x is Rec => !!x)
  const editProblem = card.edited
    ? (checkEdit(card.edited, r.text, rests, { target: t, to, records: a.records }) ?? 'none')
    : undefined
  const text = card.edited ?? r.text
  const rules = draftRules(card, text, r, { target: t, to, editProblem })
  const title = draftTitle(card.kind, t, to, offer)
  const waiting = r.pending > 0 && !card.edited
  const next = () =>
    focusSoon(firstIn(ref.current, '.ui-confirm-first button:not([disabled])'), inCard(ref.current, 'copy'))

  const confirmBlock = (p: FactPart) => {
    const un = p.facts.map((id) => a.byId.get(id)).filter((x): x is Rec => !!x && x.prov.review !== 'confirmed')
    const label = un.map(labelOf).join(', ')
    return (
      <ConfirmFirst
        key={p.key}
        title={CONFIRM_THIS_FIRST}
        actions={
          <>
            <Button
              size="sm"
              disabled={a.busy}
              aria-label={confirmTheFact(label)}
              onClick={() => {
                a.onConfirm(un.map((x) => x.id))
                next()
              }}
            >
              {CONFIRM_THE_FACT}
            </Button>
            <Button
              size="sm"
              disabled={a.busy}
              aria-label={leaveItOut(label)}
              onClick={() => {
                a.onLeaveOut(msg.id, p.key)
                next()
              }}
            >
              {LEAVE_IT_OUT}
            </Button>
          </>
        }
      >
        {restsOnUnconfirmed(un.map(labelOf))}{' '}
        {un.map((x) => (
          <Chip key={x.id} id={x.id} a={a} />
        ))}
      </ConfirmFirst>
    )
  }
  const inline = (p: Part, i: number): ReactNode => {
    switch (p.kind) {
      case 'text':
      case 'own':
        return <Fragment key={i}>{words(p.text)}</Fragment>
      case 'fill':
        return <Fill key={i}>{p.text}</Fill>
      case 'fact':
        return r.state.get(p.key) === 'ok' ? (
          <Fragment key={i}>
            {p.text}
            {p.after}
          </Fragment>
        ) : null
      case 'ask':
        return null
    }
  }
  const built = paras.map((para, i) => {
    const waits = para.parts.flatMap((p) =>
      p.kind === 'fact' && r.state.get(p.key) === 'confirm'
        ? [confirmBlock(p)]
        : p.kind === 'ask'
          ? [
              <AskBlock
                key={p.ask}
                ask={p.ask}
                busy={a.busy}
                onAnswer={(v) => {
                  a.onAnswerDraft(msg.id, p.ask === 'applied' ? 'appliedOn' : 'newThing', v)
                  next()
                }}
              />
            ]
          : []
    )
    if (para.kind === 'summary') {
      const ok = para.parts.filter((p) => r.state.get(p.key) === 'ok')
      return (
        <Fragment key={i}>
          {ok.length > 0 && (
            <p>
              {SUMMARY_LEAD}“
              {ok.map((p, j) => (
                <Fragment key={p.key}>
                  {j > 0 && ' '}
                  {p.text}
                  {p.after}
                </Fragment>
              ))}
              ”
            </p>
          )}
          {waits}
        </Fragment>
      )
    }
    const shown = para.parts.map(inline)
    const empty = para.parts.every((p) => p.kind === 'ask' || (p.kind === 'fact' && r.state.get(p.key) !== 'ok'))
    return (
      <Fragment key={i}>
        {!empty && <p>{shown}</p>}
        {waits}
      </Fragment>
    )
  })

  const copy = async () => {
    try {
      if (!navigator.clipboard) throw new Error('no clipboard')
      await navigator.clipboard.writeText(text)
      setStatus(COPIED)
      announce(COPIED)
      a.onDraftCopied(msg.id)
    } catch {
      // No clipboard here (or it was refused): the text is selected, so the person can copy it themselves.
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
    a.onEditDraft(msg.id, typed.trim() === r.text.trim() ? null : typed)
    focusSoon(inCard(ref.current, 'edit'))
  }

  return (
    <div ref={ref}>
      <Card
        kind={kind}
        title={title}
        className="chat-draft"
        {...explainOf('draft', `draft:${card.kind}`)}
        actions={
          <>
            {/* aria-disabled, not disabled: the button stays in the tab order with its reason readable (#439). */}
            <Button
              variant="primary"
              data-focus="copy"
              aria-disabled={waiting || editing}
              aria-describedby={waiting ? `${msg.id}-waits` : editing ? `${msg.id}-editing` : undefined}
              onClick={() => {
                if (!waiting && !editing) void copy()
              }}
            >
              <Copy size={16} aria-hidden />
              {COPY}
            </Button>
            <Button
              data-focus="edit"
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
            {card.edited && !editing && (
              <Button
                variant="ghost"
                disabled={a.busy}
                onClick={() => {
                  a.onEditDraft(msg.id, null)
                  focusSoon(inCard(ref.current, 'edit'))
                }}
              >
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
        {gone && <p className="chat-meta">{CONTACT_GONE_DRAFT}</p>}
        {card.edited && !editing && (
          <p>
            <Tag tone="outline">{YOUR_EDIT}</Tag>
          </p>
        )}
        {editing && (
          <p className="chat-meta" id={`${msg.id}-editing`}>
            {EDIT_HINT}
          </p>
        )}
        {/* A new letter for each mode: the person's typing changes the DOM under it, so React never reconciles that. */}
        <Letter key={editing ? 'edit' : 'view'} ref={letter} editable={editing} label={draftLabel(kind, title)}>
          {editing || card.edited ? paragraphs(text) : built}
        </Letter>
        {/* Who wrote this (#344): Claude's wording of the sentences about the person's work, checked by code. */}
        {card.worded && Object.keys(card.worded).length > 0 && !card.edited && (
          <p className="chat-meta">{DRAFT_WORDED}</p>
        )}
        <RuleList label={DRAFT_CHECKS} items={rules} />
        {r.facts.length > 0 && !card.edited && (
          <CheckedLine onOpen={() => a.onChecks(r.facts)}>
            {checkedAgainst(r.facts.length, needsOk(r.facts, a))}
          </CheckedLine>
        )}
        {/* Said once by the app's announcer, outside the log; shown here, where the person looks (#439). */}
        {status && (
          <p className="chat-meta" aria-hidden>
            {status}
          </p>
        )}
      </Card>
    </div>
  )
}

function ContactForm({
  start,
  onSave,
  onCancel,
  busy
}: {
  start: ContactFields
  onSave: (f: ContactFields) => Promise<string | null>
  onCancel: () => void
  busy: boolean
}) {
  const [f, setF] = useState(start)
  const [problem, setProblem] = useState<string | null>(null)
  const set = (k: keyof ContactFields) => (v: string) => setF((x) => ({ ...x, [k]: v }))
  return (
    <form
      className="chat-contact-form"
      aria-label={CONTACT_FIELDS}
      onSubmit={async (e) => {
        e.preventDefault()
        setProblem(await onSave(f))
      }}
    >
      <Field label={NAME_LABEL} value={f.name} onChange={set('name')} />
      <Field label={COMPANY_LABEL} value={f.company} onChange={set('company')} />
      <Field label={ROLE_LABEL} value={f.role ?? ''} onChange={set('role')} />
      <Select label={HOW_LABEL} value={f.how ?? ''} options={[...HOW_KNOWN]} onChange={set('how')} />
      <TextArea label={PRIVATE_NOTE} hint={NEVER_TO_CLAUDE} minRows={2} value={f.note ?? ''} onChange={set('note')} />
      {problem && (
        <p className="chat-meta" role="alert">
          {problem}
        </p>
      )}
      <div className="ui-actions">
        <Button type="submit" variant="primary" disabled={busy}>
          {SAVE_CONTACT}
        </Button>
        <Button onClick={onCancel}>{CANCEL}</Button>
      </div>
    </form>
  )
}

/**
 * The Contact card (PRD 6.5): someone the person named in their own typed words, which it quotes. Code read the name and
 * company from those words; nothing is saved until the person presses Add contact, and the card can be edited first.
 */
export function ContactCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: {
    quote: string
    name: string
    company: string
    role?: string
    how?: string
    contactId?: Id
    dismissed?: boolean
  }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [editing, setEditing] = useState(false)
  const saved = card.contactId ? a.contacts.find((c) => c.id === card.contactId) : undefined
  const removed = card.contactId && !saved ? a.removedContacts.get(card.contactId) : undefined
  if (card.dismissed)
    return (
      <div ref={ref}>
        <Card kind={CONTACT_KIND}>
          <p data-focus="dismissed">{CONTACT_DISMISSED}</p>
        </Card>
      </div>
    )
  if (card.contactId && !saved)
    return (
      <div ref={ref}>
        <Card
          kind={CONTACT_SAVED_KIND}
          actions={
            removed ? (
              <Button
                aria-label={undoContact(removed.name)}
                onClick={() => {
                  a.onUndoContact(removed.id)
                  focusSoon(inCard(ref.current, 'edit'))
                }}
              >
                {UNDO}
              </Button>
            ) : undefined
          }
        >
          <p data-focus="removed">{removed ? contactRemoved(removed.name) : CONTACT_GONE}</p>
        </Card>
      </div>
    )
  const shown: ContactFields = saved ?? card
  const topic = a.jobId ? a.targets.get(a.jobId) : undefined
  const here = saved && topic && sameCompany(topic.company, saved.company, spellingsOf(a.records))
  return (
    <div ref={ref}>
      <Card
        kind={saved ? CONTACT_SAVED_KIND : CONTACT_KIND}
        title={contactTitle(shown.name, shown.company)}
        {...explainOf('contact')}
        actions={
          editing ? undefined : saved ? (
            <>
              {here && (
                <Button variant="primary" disabled={a.busy} onClick={() => a.onAsk('draft-referral')}>
                  {draftForContact(firstName(saved.name))}
                </Button>
              )}
              <Button
                data-focus="edit"
                aria-label={editContact(saved.name)}
                onClick={() => {
                  setEditing(true)
                  focusSoon(firstIn(ref.current, 'input'))
                }}
              >
                {EDIT}
              </Button>
              <Button
                variant="ghost"
                disabled={a.busy}
                aria-label={removeContact(saved.name)}
                onClick={() => {
                  a.onRemoveContact(saved.id)
                  focusSoon(inCard(ref.current, 'removed'))
                }}
              >
                {REMOVE}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="primary"
                disabled={a.busy}
                onClick={async () => {
                  await a.onAddContact(msg.id, card)
                  focusSoon(inCard(ref.current, 'edit'))
                }}
              >
                {ADD_CONTACT}
              </Button>
              <Button
                data-focus="edit"
                aria-label={editContact(shown.name)}
                onClick={() => {
                  setEditing(true)
                  focusSoon(firstIn(ref.current, 'input'))
                }}
              >
                {EDIT}
              </Button>
              <Button
                variant="ghost"
                disabled={a.busy}
                onClick={() => {
                  a.onDismissContact(msg.id)
                  focusSoon(inCard(ref.current, 'dismissed'))
                }}
              >
                {DISMISS}
              </Button>
            </>
          )
        }
      >
        {editing ? (
          <ContactForm
            start={shown}
            busy={a.busy}
            onCancel={() => {
              setEditing(false)
              focusSoon(inCard(ref.current, 'edit'))
            }}
            onSave={async (f) => {
              const why = saved ? await a.onUpdateContact(saved.id, f) : await a.onAddContact(msg.id, f)
              if (!why) {
                setEditing(false)
                focusSoon(inCard(ref.current, 'edit'))
              }
              return why
            }}
          />
        ) : (
          (shown.role || shown.how) && (
            <Rows label={CONTACT_FIELDS}>
              {shown.role && <Row label={ROLE_LABEL} trailing={shown.role} />}
              {shown.how && <Row label={HOW_LABEL} trailing={shown.how} />}
            </Rows>
          )
        )}
        {card.quote && <p className="chat-quote">{quoted(card.quote)}</p>}
        <p className="chat-meta">{ONLY_YOURS}</p>
      </Card>
    </div>
  )
}

/** A flag in words, from the roles it is about as they are now. */
function flagWords(f: Flag, byId: Map<Id, Rec>): string | null {
  const roles = f.ids
    .map((id) => byId.get(id))
    .map((r) => (r?.kind === 'position' ? roleAt(r.title, r.organization) : null))
  if (roles.some((r) => !r)) return null
  const [x, y] = roles as string[]
  if (f.kind === 'break') return f.brk ? flagBreak(FLAG_BREAK_LABELS[f.brk.label], f.brk.start, f.brk.end) : null
  if (f.kind === 'short') return flagShort(x, f.months)
  if (f.kind === 'overlap') return flagOverlap(x, y, f.months)
  return y ? flagGap(x, y, f.months) : flagSince(x, f.months)
}

function FlagRow({ f, text, note, msg, a }: { f: Flag; text: string; note?: string; msg: Message; a: MessageActions }) {
  const ref = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<string | null>(null)
  // A gap the person recorded as a career break is a quiet row: the break's label and dates, and nothing to do.
  if (f.kind === 'break')
    return (
      <Row label={text} trailing={<Tag>{FLAG_KINDS[f.kind]}</Tag>}>
        <div className="chat-flag">
          <span>
            {f.ids.map((id) => (
              <Chip key={id} id={id} a={a} />
            ))}
          </span>
        </div>
      </Row>
    )
  return (
    <Row label={text} trailing={<Tag>{FLAG_KINDS[f.kind]}</Tag>}>
      <div ref={ref} className="chat-flag">
        <span>
          {f.ids.map((id) => (
            <Chip key={id} id={id} a={a} />
          ))}
        </span>
        {draft !== null ? (
          <>
            <TextArea label={EXPLAIN_LABEL} minRows={2} value={draft} onChange={setDraft} hint={EXPLAIN_HINT} />
            <div className="ui-actions">
              <Button
                size="sm"
                variant="primary"
                disabled={a.busy}
                onClick={() => {
                  a.onFlagNote(msg.id, f.key, draft)
                  setDraft(null)
                  focusSoon(inCard(ref.current, 'explain'))
                }}
              >
                {SAVE}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setDraft(null)
                  focusSoon(inCard(ref.current, 'explain'))
                }}
              >
                {CANCEL}
              </Button>
            </div>
          </>
        ) : (
          <>
            {note && <span className="chat-flag-note">{yourWordsOn(note)}</span>}
            <span className="ui-actions">
              <Button
                size="sm"
                data-focus="explain"
                aria-label={note ? editNote(text) : explainFlag(text)}
                onClick={() => {
                  setDraft(note ?? '')
                  focusSoon(firstIn(ref.current, 'textarea'))
                }}
              >
                {note ? EDIT : EXPLAIN}
              </Button>
              {f.kind === 'gap' && (
                <Button size="sm" aria-label={addBreakFor(text)} onClick={() => a.onGo('#/profile?break')}>
                  {ADD_BREAK}
                </Button>
              )}
            </span>
          </>
        )}
      </div>
    </Row>
  )
}

/**
 * Things a reader may ask about (PRD 6.5, 9.10): found by code from the dates and titles of the person's roles and their
 * career breaks, drawn live.
 * An explanation is the person's own words, saved with the conversation; the coach never writes the reason.
 */
export function FlagsCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { notes: { key: string; text: string }[] }
  a: MessageActions
}) {
  if (!hasDatedRoles(a.records, a.today))
    return (
      <Card kind={FLAGS_KIND}>
        <p>{NO_ROLES_FOR_FLAGS}</p>
      </Card>
    )
  const flags = recruiterFlags(a.records, a.breaks, a.today)
    .map((f) => ({ f, text: flagWords(f, a.byId) }))
    .filter((x): x is { f: Flag; text: string } => !!x.text)
  if (!flags.length)
    return (
      <Card kind={FLAGS_KIND} title={NO_FLAGS_TITLE}>
        <p>{NO_FLAGS}</p>
      </Card>
    )
  const notes = new Map(card.notes.map((n) => [n.key, n.text]))
  return (
    <Card
      kind={FLAGS_KIND}
      title={flagsTitle(flags.length)}
      className="chat-flags"
      reassure={FLAGS_REASSURE}
      {...explainOf('flags')}
    >
      <p className="chat-meta">{FLAGS_HOW}</p>
      <Rows label={FLAGS_LABEL}>
        {flags.map(({ f, text }) => (
          <FlagRow key={f.key} f={f} text={text} note={notes.get(f.key)} msg={msg} a={a} />
        ))}
      </Rows>
    </Card>
  )
}
