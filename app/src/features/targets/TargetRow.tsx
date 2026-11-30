import { useEffect, useState } from 'react'
import { daysBetween, localDay } from '../../domain/days'
import { openQuestions, type JobVerdict } from '../../domain/dealBreakers'
import { appliedOn as appliedDay } from '../../domain/followUp'
import { titleOf } from '../../domain/targets'
import type { ReqTier, Target } from '../../model/types'
import { Actions, Aside, Banner, Button, Card, Field, Select, Tag, Verdict, focusSoon } from '../../ui'
import { jobChatHash } from '../../router'
import { SKIP_LINE, VERDICT_WORDS } from '../messages'
import { STATUSES, type TargetEdit } from './targetLogic'
import {
  CONTACT,
  CONTACT_HINT,
  DUE_HINT,
  DUE_LABEL,
  EDIT,
  KEEP,
  KNOCKOUTS,
  NEXT_STEP,
  NEXT_STEP_HINT,
  NOT_READ,
  OPEN,
  OPEN_POSTING,
  POSTED_LONG_AGO,
  REASON,
  REMOVE,
  REMOVE_ASK,
  REQUIREMENTS,
  STATUS,
  TALK_ABOUT,
  TIER,
  TIER_HEADINGS,
  TIER_LABEL,
  YES_REMOVE,
  appliedOn,
  contactIs,
  due,
  editJob,
  keep,
  nextStep,
  openJob,
  openPosting,
  posted,
  questionsFor,
  removeJob,
  statusAge,
  talkAbout,
  yesRemove
} from './copy'

const DAY = 86_400_000
const TIER_ORDER: ReqTier[] = ['gate', 'core', 'listed', 'boilerplate']
const HEADINGS = ([1, 2, 3, 4] as const).map((t) => TIER_HEADINGS[t])

/** True when the posting is more than 21 days old. */
function postedLong(postedOn: string | undefined, today: Date): boolean {
  const t = postedOn ? Date.parse(`${postedOn}T00:00:00Z`) : NaN
  const midnight = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  return !Number.isNaN(t) && midnight - t > 21 * DAY
}

/**
 * One job as a card: what it is, its verdict (deal-breakers first, from jobVerdict), where it stands and its next step,
 * with the way into its conversation. "Edit" opens the controls to change it; a change is one save.
 */
export function TargetRow({
  target: t,
  verdict: v,
  step,
  contact,
  saving,
  today,
  onEdit,
  onRemove,
  onOpen
}: {
  target: Target
  verdict: JobVerdict
  /** The job's one next step, in the words every screen uses (domain/nextStep.ts). */
  step: string
  /** The person's contact at the company, if they added one. */
  contact?: string
  saving: boolean
  today: Date
  onEdit: (edit: TargetEdit) => void
  onRemove: () => void
  onOpen: (url: string) => void
}) {
  const title = titleOf(t)
  const [open, setOpen] = useState(false)
  const [asking, setAsking] = useState(false)
  // The field holds only a step the person typed; empty, the app's step stands.
  const own = t.nextStepBy === 'person' ? t.nextStep : ''
  const [draft, setDraft] = useState({
    reason: t.reason,
    nextStep: own,
    contact: t.contact ?? '',
    dueOn: t.dueOn ?? ''
  })
  // When a save ends, show what is stored: the new value, or the old one if it failed.
  useEffect(() => {
    if (!saving) setDraft({ reason: t.reason, nextStep: own, contact: t.contact ?? '', dueOn: t.dueOn ?? '' })
  }, [saving, t.reason, own, t.contact, t.dueOn])

  const commit = (key: 'reason' | 'nextStep' | 'contact' | 'dueOn') => {
    const value = draft[key].trim()
    if (value !== (key === 'nextStep' ? own : (t[key] ?? ''))) onEdit({ [key]: value })
  }
  const requirements = TIER_ORDER.flatMap((tier) => t.requirements.filter((r) => r.tier === tier))
  const old = postedLong(t.postedOn, today)
  const age = daysBetween(t.statusSince, localDay(today))
  const dueLabel = DUE_LABEL[t.status]
  const href = `#/targets/${encodeURIComponent(t.id)}`
  const questions = openQuestions(v).length
  const applied = appliedDay(t)

  return (
    <li className="job" data-item={t.id}>
      <Card
        className="job-card"
        title={
          <a className="entry-title" href={href}>
            {title}
          </a>
        }
      >
        <div className="job-meta">
          <Tag>{t.status}</Tag>
          {t.location && <span>{t.location}</span>}
          {applied && <span>{appliedOn(applied)}</span>}
          {dueLabel && t.dueOn && <span>{due(dueLabel, t.dueOn)}</span>}
          {age !== undefined && <span className="dim">{statusAge(age)}</span>}
          {old && <span className="dim">{POSTED_LONG_AGO}</span>}
        </div>
        <div className="job-verdict">
          {v.verdict ? (
            <Verdict tone={v.verdict === 'skip' ? 'neutral' : 'positive'}>{VERDICT_WORDS[v.verdict]}</Verdict>
          ) : questions === 0 ? (
            <span className="job-unread">{NOT_READ}</span>
          ) : null}
          {questions > 0 && <Tag tone="marker">{questionsFor(questions)}</Tag>}
        </div>
        {t.reason && <p>{t.reason}</p>}
        {step && <p className="job-next">{nextStep(step)}</p>}
        {contact && <p className="job-contact">{contactIs(contact)}</p>}
        <Actions>
          <a className="btn primary" href={jobChatHash(t.id)} aria-label={talkAbout(title)}>
            {TALK_ABOUT}
          </a>
          <a className="btn" href={href} aria-label={openJob(title)}>
            {OPEN}
          </a>
          <Button variant="ghost" aria-expanded={open} aria-label={editJob(title)} onClick={() => setOpen((o) => !o)}>
            {EDIT}
          </Button>
        </Actions>
        {open && (
          <div className="job-body">
            {v.verdict === 'skip' && <Aside>{SKIP_LINE}</Aside>}
            <fieldset className="row-fields" disabled={saving}>
              <div className="grid">
                <Select
                  label={TIER}
                  value={TIER_HEADINGS[t.tier]}
                  options={HEADINGS}
                  onChange={(v) => {
                    const n = HEADINGS.indexOf(v) + 1
                    if (n && n !== t.tier) onEdit({ tier: n as Target['tier'] })
                  }}
                />
                <Select
                  label={STATUS}
                  value={t.status}
                  options={STATUSES}
                  onChange={(v) => {
                    if (v && v !== t.status) onEdit({ status: v as Target['status'] })
                  }}
                />
                {dueLabel && (
                  <div className="span2" onBlur={() => commit('dueOn')}>
                    <Field
                      label={dueLabel}
                      type="date"
                      value={draft.dueOn}
                      onChange={(v) => setDraft((d) => ({ ...d, dueOn: v }))}
                      hint={DUE_HINT[t.status]}
                    />
                  </div>
                )}
                <div className="span2" onBlur={() => commit('reason')}>
                  <Field label={REASON} value={draft.reason} onChange={(v) => setDraft((d) => ({ ...d, reason: v }))} />
                </div>
                <div className="span2" onBlur={() => commit('nextStep')}>
                  <Field
                    label={NEXT_STEP}
                    value={draft.nextStep}
                    onChange={(v) => setDraft((d) => ({ ...d, nextStep: v }))}
                    hint={NEXT_STEP_HINT}
                  />
                </div>
                <div className="span2" onBlur={() => commit('contact')}>
                  <Field
                    label={CONTACT}
                    value={draft.contact}
                    onChange={(v) => setDraft((d) => ({ ...d, contact: v }))}
                    hint={CONTACT_HINT}
                  />
                </div>
              </div>

              {(t.location || t.pay || t.postedOn) && (
                <div className="entry-meta">
                  {t.location && <span>{t.location}</span>}
                  {t.pay && <span>{t.pay}</span>}
                  {t.postedOn && <span>{posted(t.postedOn)}</span>}
                </div>
              )}

              {t.knockouts.length > 0 && (
                <div className="stack-tight">
                  <div className="flabel">{KNOCKOUTS}</div>
                  <ul className="plain-list">
                    {t.knockouts.map((k, i) => (
                      <li key={i}>{k}</li>
                    ))}
                  </ul>
                </div>
              )}
              {requirements.length > 0 && (
                <div className="stack-tight">
                  <div className="flabel">{REQUIREMENTS}</div>
                  <ul className="plain-list">
                    {requirements.map((r) => (
                      <li key={r.id}>
                        <span>{r.text}</span> <Tag>{TIER_LABEL[r.tier]}</Tag>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {asking ? (
                <Banner>
                  {REMOVE_ASK}
                  <div className="row-start">
                    <Button
                      variant="danger"
                      disabled={saving}
                      onClick={(e) => {
                        // The job leaves the list: focus goes to the next job, else the one before, else the headings.
                        const entry = e.currentTarget.closest('.job')
                        const next = entry?.nextElementSibling?.querySelector<HTMLElement>('.entry-title')
                        const prev = entry?.previousElementSibling?.querySelector<HTMLElement>('.entry-title')
                        const tier = entry?.closest('section')?.querySelector<HTMLElement>('h2')
                        const page = entry?.closest('main')?.querySelector<HTMLElement>('h1')
                        onRemove()
                        focusSoon(
                          () => next,
                          () => prev,
                          () => tier,
                          () => page
                        )
                      }}
                      aria-label={yesRemove(title)}
                    >
                      {YES_REMOVE}
                    </Button>
                    <Button disabled={saving} onClick={() => setAsking(false)} aria-label={keep(title)}>
                      {KEEP}
                    </Button>
                  </div>
                </Banner>
              ) : (
                <div className="row-start">
                  {t.url && /^https:\/\//i.test(t.url) && (
                    <Button variant="ghost" onClick={() => onOpen(t.url!)} aria-label={openPosting(title)}>
                      {OPEN_POSTING}
                    </Button>
                  )}
                  <span className="spacer" />
                  <Button
                    variant="danger"
                    disabled={saving}
                    onClick={() => setAsking(true)}
                    aria-label={removeJob(title)}
                  >
                    {REMOVE}
                  </Button>
                </div>
              )}
            </fieldset>
          </div>
        )}
      </Card>
    </li>
  )
}
