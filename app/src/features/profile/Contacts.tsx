import { useRef, useState } from 'react'
import type { ContactFields } from '../../domain/contacts'
import type { Contact, Id, Rec, Target } from '../../model/types'
import { Button, Card, Field, Row, Rows, Select, TextArea, focusSoon, useToast } from '../../ui'
import { HOW_KNOWN, jobForContact, spellingsOf } from '../../domain/contacts'
import { jobReferralHash } from '../../router'
import { NEVER_TO_CLAUDE, PRIVATE_NOTE } from '../messages'
import {
  CANCEL,
  CONTACTS,
  CONTACT_COMPANY,
  CONTACT_FIELDS,
  CONTACT_HOW,
  CONTACT_NAME,
  CONTACT_ROLE,
  DRAFT_A_NOTE,
  EDIT,
  NO_CONTACTS,
  ONLY_YOUR_CONTACTS,
  REMOVE,
  SAVE,
  UNDO,
  contactRemoved,
  contactTitle,
  draftNoteLabel,
  editContactLabel,
  noJobForNote,
  removeContactLabel
} from './copy'

function ContactForm({
  start,
  busy,
  onSave,
  onCancel
}: {
  start: ContactFields
  busy: boolean
  onSave: (f: ContactFields) => Promise<string | null>
  onCancel: () => void
}) {
  const [f, setF] = useState(start)
  const [problem, setProblem] = useState<string | null>(null)
  const set = (k: keyof ContactFields) => (v: string) => setF((x) => ({ ...x, [k]: v }))
  return (
    <form
      className="profile-contact-form"
      aria-label={CONTACT_FIELDS}
      onSubmit={async (e) => {
        e.preventDefault()
        setProblem(await onSave(f))
      }}
    >
      <Field label={CONTACT_NAME} value={f.name} onChange={set('name')} />
      <Field label={CONTACT_COMPANY} value={f.company} onChange={set('company')} />
      <Field label={CONTACT_ROLE} value={f.role ?? ''} onChange={set('role')} />
      <Select label={CONTACT_HOW} value={f.how ?? ''} options={[...HOW_KNOWN]} onChange={set('how')} />
      <TextArea label={PRIVATE_NOTE} hint={NEVER_TO_CLAUDE} minRows={2} value={f.note ?? ''} onChange={set('note')} />
      {problem && (
        <p className="hint" role="alert">
          {problem}
        </p>
      )}
      <div className="ui-actions">
        <Button type="submit" variant="primary" disabled={busy}>
          {SAVE}
        </Button>
        <Button onClick={onCancel}>{CANCEL}</Button>
      </div>
    </form>
  )
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name

/**
 * The contacts the person added in a conversation, from their own words: each with Draft a note, Edit and Remove (Undo
 * in the message that says so). Draft a note opens the conversation about a saved job at their company and drafts the
 * referral ask there; with no such job it is off and says why. CareerOS adds a contact only when the person does.
 */
export function Contacts({
  contacts,
  targets = [],
  records = [],
  busy,
  onUpdate,
  onRemove,
  onPutBack
}: {
  contacts: Contact[]
  /** The saved jobs, for Draft a note. */
  targets?: Target[]
  /** The person's records, for the other spellings of a company they saved. */
  records?: Rec[]
  busy: boolean
  onUpdate: (id: Id, f: ContactFields) => Promise<string | null>
  onRemove: (id: Id) => Promise<Contact | null>
  onPutBack: (c: Contact) => Promise<boolean>
}) {
  const [editing, setEditing] = useState<Id | null>(null)
  const ref = useRef<HTMLElement>(null)
  const toast = useToast()
  const find = (key: string) => () =>
    [...(ref.current?.querySelectorAll<HTMLElement>('[data-focus]') ?? [])].find((el) => el.dataset.focus === key)
  const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name))
  const spellings = spellingsOf(records)
  const close = (id: Id) => {
    setEditing(null)
    focusSoon(find(`edit:${id}`))
  }
  return (
    <section ref={ref} className="profile-section" aria-label={CONTACTS}>
      <Card title={CONTACTS} titleAs="h2">
        <p className="hint">{ONLY_YOUR_CONTACTS}</p>
        {sorted.length === 0 ? (
          <p>{NO_CONTACTS}</p>
        ) : (
          <Rows label={CONTACTS}>
            {sorted.map((c, i) => {
              const job = jobForContact(c, targets, spellings)
              return (
                <Row
                  key={c.id}
                  label={contactTitle(c.name, c.company)}
                  trailing={
                    editing === c.id ? undefined : (
                      <>
                        {job ? (
                          <a
                            className="btn sm"
                            href={jobReferralHash(job.id)}
                            aria-label={draftNoteLabel(c.name, job.role, job.company)}
                          >
                            {DRAFT_A_NOTE}
                          </a>
                        ) : (
                          <Button size="sm" disabled aria-describedby={`no-job-${c.id}`}>
                            {DRAFT_A_NOTE}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          data-focus={`edit:${c.id}`}
                          aria-label={editContactLabel(c.name)}
                          onClick={() => {
                            setEditing(c.id)
                            focusSoon(() => ref.current?.querySelector<HTMLElement>('.profile-contact-form input'))
                          }}
                        >
                          {EDIT}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          aria-label={removeContactLabel(c.name)}
                          onClick={async () => {
                            // Focus goes to the next contact, else the one before, else the section heading.
                            const next = sorted[i + 1] ?? sorted[i - 1]
                            const gone = await onRemove(c.id)
                            focusSoon(next ? find(`edit:${next.id}`) : () => ref.current?.querySelector('h2'))
                            if (gone)
                              toast.show(contactRemoved(gone.name), {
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
                  {c.role && <span className="profile-contact-line">{c.role}</span>}
                  {!job && (
                    <span className="profile-contact-line hint" id={`no-job-${c.id}`}>
                      {noJobForNote(c.company, firstName(c.name))}
                    </span>
                  )}
                  {c.how && <span className="profile-contact-line">{c.how}</span>}
                  {c.note && (
                    <span className="profile-contact-line">
                      {PRIVATE_NOTE}: {c.note}
                    </span>
                  )}
                  {editing === c.id && (
                    <ContactForm
                      start={c}
                      busy={busy}
                      onCancel={() => close(c.id)}
                      onSave={async (f) => {
                        const problem = await onUpdate(c.id, f)
                        if (!problem) close(c.id)
                        return problem
                      }}
                    />
                  )}
                </Row>
              )
            })}
          </Rows>
        )}
      </Card>
    </section>
  )
}
