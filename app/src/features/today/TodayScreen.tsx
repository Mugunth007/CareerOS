import { useEffect, useState, type ReactNode } from 'react'
import { localDay } from '../../domain/days'
import { jobVerdict, openQuestions, type DealBreaker, type JobVerdict } from '../../domain/dealBreakers'
import { titleOf } from '../../domain/targets'
import { ConflictError } from '../../model/errors'
import type { Repo } from '../../model/repo'
import type { Conversation, KeptPlans, Prefs, Status, Target } from '../../model/types'
import { chatHash, jobFollowUpHash } from '../../router'
import { Button, Card, Checklist, Empty, Field, PageHeader, Row, Rows, Tag } from '../../ui'
import { tickPlan, weekPlans, type WeekPlan } from '../chat'
import { LoadFailed } from '../LoadFailed'
import { CHANGED_ELSEWHERE, CHECK_NAMES, SAVE_FAILED, VERDICT_WORDS } from '../messages'
import { SaveError } from '../SaveError'
import { nextActions, type Action } from './nextActions'
import {
  ADD_A_JOB,
  ANSWER,
  DRAFT_FOLLOW_UP,
  DUE,
  FACTS,
  LEDE,
  NEXT_STEPS,
  NOTHING_NEEDED,
  NO_JOBS,
  NO_JOBS_HINT,
  OPEN_CONVERSATION,
  OPEN_PROFILE,
  PLANS,
  QUESTIONS,
  QUESTIONS_HINT,
  TODAY,
  answerFor,
  draftFollowUpFor,
  factsWaiting,
  fromDeleted,
  inConversation,
  openConversation,
  DONE_HINT,
  DONE_SO_FAR,
  HIDE_DONE,
  JOBS_LIST,
  NOT_READ,
  RUNWAY,
  RUNWAY_BAD,
  RUNWAY_HINT,
  SAVE_RUNWAY,
  SHOW_DONE,
  copiedFollowUp,
  doneCount,
  runwayTo
} from './copy'
import './today.css'

const jobHref = (id: string | undefined) => `#/targets/${encodeURIComponent(id ?? '')}`
const hrefOf = (a: Action) => (a.kind === 'review-facts' ? '#/profile' : jobHref(a.targetId))
/** The steps a job's status and dates give: due now, whatever the tier. */
const DUE_KINDS: Action['kind'][] = ['follow-up', 'prepare', 'decide']
/** Statuses that mean the person applied, and those that mean the employer replied, for Done so far. */
const APPLIED: Status[] = ['Applied', 'Recruiter screen', 'Interviewing', 'Offer', 'Accepted', 'Declined', 'Rejected']
const REPLIED: Status[] = ['Recruiter screen', 'Interviewing', 'Offer', 'Accepted', 'Declined', 'Rejected']
const SCREENED: Status[] = ['Recruiter screen', 'Interviewing', 'Offer', 'Accepted', 'Declined']
/** A copied note is followed up only after this many days with no change to the job. */
const COPIED_FOLLOW_UP_DAYS = 5
const RUNWAY_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/

/** Notes the person copied for a job still to apply for, long enough ago to follow up (#210). */
function copiedNotes(convs: Conversation[], targets: Target[], today: Date) {
  const byId = new Map(targets.map((t) => [t.id, t]))
  const out: CopiedNote[] = []
  for (const c of convs)
    for (const m of c.messages)
      for (const b of m.blocks) {
        if (b.kind !== 'card' || b.card.type !== 'draft' || !b.card.copiedOn || b.card.kind === 'follow-up') continue
        const t = byId.get(b.card.targetId)
        const days = (today.getTime() - new Date(`${b.card.copiedOn}T12:00:00`).getTime()) / 86_400_000
        if (t && t.status === 'To apply' && days >= COPIED_FOLLOW_UP_DAYS && !out.some((o) => o.target.id === t.id))
          out.push({ convId: c.id, target: t })
      }
  return out
}
/** A job that is over asks nothing more. */
const OVER: Status[] = ['Accepted', 'Declined', 'Withdrawn', 'Skipped', 'Rejected']

/** One verdict for each job, by its id. */
type Verdicts = Map<string, JobVerdict>
/** A note the person copied for a job, and the conversation it is in. */
type CopiedNote = { convId: string; target: Target }
/** One of the Done so far counts. */
type DoneCount = { key: keyof typeof doneCount; n: number }

interface Loaded {
  targets: Target[]
  actions: Action[]
  questions: { target: Target; asks: DealBreaker[] }[]
  convs: Conversation[]
  /** The plans of deleted conversations, listed with the rest. */
  kept: KeptPlans[]
  plans: WeekPlan[]
  unconfirmed: number
  verdicts: Verdicts
  copied: CopiedNote[]
  done: DoneCount[]
  prefs: Prefs
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="today-section" aria-label={title}>
      <Card title={title} titleAs="h2">
        {children}
      </Card>
    </section>
  )
}

/** What to do next, in sections built from what is stored: what's due, questions, plans, facts and job steps. */
export function TodayScreen({ repo, today = () => new Date() }: { repo: Repo; today?: () => Date }) {
  const [state, setState] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [runway, setRunway] = useState('')
  const [runwayProblem, setRunwayProblem] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const [targets, recs, resumes, reads, answers, direction, heads, kept, prefs] = await Promise.all([
          repo.targets.all(),
          repo.records.all(),
          repo.resumes.all(),
          repo.fitReads.all(),
          repo.answers(),
          repo.direction(),
          repo.chats.list(),
          repo.keptPlans.all(),
          repo.prefs()
        ])
        const convs = (await Promise.all(heads.map((h) => repo.chats.get(h.id)))).filter(
          (c): c is Conversation => c !== null
        )
        // One verdict for each job, as on every screen (jobVerdict): a failed deal-breaker is a Skip here too.
        const now = today()
        const verdicts = new Map(targets.map((t) => [t.id, jobVerdict(t, null, recs, answers, direction, now)]))
        const fits = reads.map((f) => (verdicts.get(f.targetId)?.failed ? { ...f, verdict: 'skip' as const } : f))
        const questions = targets
          .filter((t) => !OVER.includes(t.status))
          .map((t) => ({ target: t, asks: openQuestions(verdicts.get(t.id)!) }))
          .filter((q) => q.asks.length > 0)
        const plans = weekPlans([...convs, ...kept], recs, targets)
        const drafts = convs.flatMap((c) =>
          c.messages.flatMap((m) =>
            m.blocks.filter((b) => b.kind === 'card' && b.card.type === 'draft' && b.card.copiedOn)
          )
        )
        const done = (
          [
            ['confirmed', recs.filter((r) => r.prov.review === 'confirmed').length],
            ['read', new Set(reads.map((f) => f.targetId)).size],
            ['copied', drafts.length],
            ['steps', plans.reduce((n, p) => n + p.items.filter((i) => i.done).length, 0)],
            ['applied', targets.filter((t) => APPLIED.includes(t.status)).length],
            ['replied', targets.filter((t) => REPLIED.includes(t.status)).length],
            ['screens', targets.filter((t) => SCREENED.includes(t.status)).length]
          ] as const
        )
          .filter(([, n]) => n > 0)
          .map(([key, n]) => ({ key, n }))
        if (alive) {
          setFailed(false)
          setState({
            targets,
            actions: nextActions(targets, recs, resumes, localDay(now), fits),
            questions,
            convs,
            kept,
            plans,
            unconfirmed: recs.filter((r) => r.prov.review === 'unreviewed').length,
            verdicts,
            copied: copiedNotes(convs, targets, now),
            done,
            prefs
          })
        }
      } catch {
        if (alive) setFailed(true)
      }
    })()
    return () => {
      alive = false
    }
  }, [attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  /** A tick here is the same saved change as a tick in the conversation; it is put back if the save fails. */
  const tick = async (plan: WeekPlan, item: string, done: boolean) => {
    if (!state) return
    const kept = state.kept.some((k) => k.id === plan.conversationId)
    const conv = (kept ? state.kept : state.convs).find((c) => c.id === plan.conversationId)
    const next = conv && tickPlan(conv, plan, item, done, new Date().toISOString())
    if (!next) return
    const before = state
    const swap = <C extends Conversation>(cs: C[]) => cs.map((c) => (c.id === next.id ? next : c))
    const show = (s: Loaded | null) =>
      s && {
        ...s,
        ...(kept ? { kept: swap(s.kept) } : { convs: swap(s.convs) }),
        plans: s.plans.map((p) =>
          p.conversationId === plan.conversationId && p.messageId === plan.messageId && p.block === plan.block
            ? { ...p, items: p.items.map((it) => (it.id === item ? { ...it, done } : it)) }
            : p
        )
      }
    setState(show)
    setSaveError(null)
    try {
      const rev = await (kept ? repo.keptPlans.put(next) : repo.chats.save(next))
      // The next tick saves over this one, so it carries the rev just written.
      const saved = { ...next, rev }
      setState(
        (s) =>
          s && {
            ...s,
            ...(kept
              ? { kept: s.kept.map((c) => (c.id === next.id ? saved : c)) }
              : { convs: s.convs.map((c) => (c.id === next.id ? saved : c)) })
          }
      )
    } catch (e) {
      setState(before)
      if (e instanceof ConflictError) {
        // Changed in another window: read everything again and say so.
        setSaveError(CHANGED_ELSEWHERE)
        setAttempt((n) => n + 1)
      } else setSaveError(SAVE_FAILED)
    }
  }

  const byId = new Map(state?.targets.map((t) => [t.id, t]))
  const deleted = new Set(state?.kept.map((k) => k.id))
  const due = state?.actions.filter((a) => DUE_KINDS.includes(a.kind)) ?? []
  const facts = state?.actions.filter((a) => a.kind === 'review-facts') ?? []
  const steps =
    state?.actions.filter((a) => !DUE_KINDS.includes(a.kind) && a.kind !== 'review-facts' && a.kind !== 'after-no') ??
    []
  const closed = state?.actions.filter((a) => a.kind === 'after-no') ?? []
  const open = state?.targets.filter((t) => !OVER.includes(t.status)).sort((x, y) => x.tier - y.tier) ?? []
  const setPref = async (p: Partial<Prefs>) => {
    try {
      await repo.setPrefs(p)
      setState((s) => s && { ...s, prefs: { ...s.prefs, ...p } })
    } catch {
      setSaveError(SAVE_FAILED)
    }
  }
  const link = (a: Action) => (
    <a className="today-item" href={hrefOf(a)}>
      {a.text}
    </a>
  )
  const empty =
    state && !due.length && !state.questions.length && !state.plans.length && !state.unconfirmed && !open.length

  return (
    <main className="page today">
      <PageHeader title={TODAY} lede={LEDE} />
      {failed && <LoadFailed onRetry={() => setAttempt((n) => n + 1)} />}
      <SaveError message={saveError} onDismiss={() => setSaveError(null)} />

      {(due.length > 0 || (state?.copied.length ?? 0) > 0) && (
        <Section title={DUE}>
          <Rows label={DUE}>
            {state?.copied.map(({ convId, target: t }) => (
              <Row
                key={`copied-${t.id}`}
                label={
                  <a className="today-item" href={chatHash(convId)}>
                    {copiedFollowUp(t.company)}
                  </a>
                }
              />
            ))}
            {due.map((a, i) => {
              const t = a.targetId ? byId.get(a.targetId) : undefined
              // A follow-up on an application opens that job's conversation with the follow-up drafted.
              const draft = a.kind === 'follow-up' && t?.status === 'Applied'
              return (
                <Row
                  key={`${a.kind}-${a.targetId}-${i}`}
                  label={link(a)}
                  trailing={
                    draft &&
                    t && (
                      <a className="btn sm" href={jobFollowUpHash(t.id)} aria-label={draftFollowUpFor(titleOf(t))}>
                        {DRAFT_FOLLOW_UP}
                      </a>
                    )
                  }
                />
              )
            })}
          </Rows>
        </Section>
      )}

      {state && state.questions.length > 0 && (
        <Section title={QUESTIONS}>
          <p className="hint">{QUESTIONS_HINT}</p>
          <Rows label={QUESTIONS}>
            {state.questions.map(({ target: t, asks }) => (
              <Row
                key={t.id}
                label={
                  <a className="today-item" href={jobHref(t.id)}>
                    {titleOf(t)}
                  </a>
                }
                trailing={
                  <a className="btn sm" href={jobHref(t.id)} aria-label={answerFor(titleOf(t))}>
                    {ANSWER}
                  </a>
                }
              >
                {asks.map((d) => `${CHECK_NAMES[d.check]}: ${d.asked}`).join(' · ')}
              </Row>
            ))}
          </Rows>
        </Section>
      )}

      {state && state.plans.length > 0 && (
        <Section title={PLANS}>
          {state.plans.map((p) => (
            <div className="today-plan" key={`${p.conversationId}-${p.messageId}-${p.block}`}>
              <div className="ui-card-kind">{p.kind}</div>
              <h3 className="today-plan-title type-display">{p.title}</h3>
              <p className="hint">
                {deleted.has(p.conversationId) ? fromDeleted(p.conversationTitle) : inConversation(p.conversationTitle)}
              </p>
              <Checklist
                label={p.title}
                onChange={(id, on) => void tick(p, id, on)}
                items={p.items.map((it) => ({
                  id: it.id,
                  label: it.label,
                  checked: it.done,
                  meanwhile: it.meanwhile
                }))}
              />
              {!deleted.has(p.conversationId) && (
                <div className="ui-actions">
                  <a className="btn sm" href={chatHash(p.conversationId)} aria-label={openConversation(p.title)}>
                    {OPEN_CONVERSATION}
                  </a>
                </div>
              )}
            </div>
          ))}
        </Section>
      )}

      {state && (state.unconfirmed > 0 || facts.length > 0) && (
        <Section title={FACTS}>
          {facts.length > 0 && (
            <Rows label={FACTS}>
              {facts.map((a, i) => (
                <Row key={`${a.targetId}-${i}`} label={link(a)} />
              ))}
            </Rows>
          )}
          {state.unconfirmed > 0 && <p>{factsWaiting(state.unconfirmed)}</p>}
          <div className="ui-actions">
            <a className="btn" href="#/profile">
              {OPEN_PROFILE}
            </a>
          </div>
        </Section>
      )}

      {open.length > 0 && (
        <Section title={NEXT_STEPS}>
          <Rows label={JOBS_LIST}>
            {open.map((t) => {
              const v = state!.verdicts.get(t.id)
              const step = steps.find((a) => a.targetId === t.id)
              return (
                <Row
                  key={t.id}
                  label={
                    <a className="today-item" href={jobHref(t.id)}>
                      {titleOf(t)}
                    </a>
                  }
                  trailing={<Tag>{v?.verdict ? VERDICT_WORDS[v.verdict] : NOT_READ}</Tag>}
                >
                  {step?.text ?? t.nextStep}
                </Row>
              )
            })}
          </Rows>
          {/* A no is a quiet status, not a task (PRD 9.6). */}
          {closed.map((a) => (
            <p key={a.targetId} className="hint">
              {a.text}
            </p>
          ))}
        </Section>
      )}

      {state &&
        (state.prefs.hideDone ? (
          <div className="ui-actions">
            <Button variant="ghost" onClick={() => void setPref({ hideDone: false })}>
              {SHOW_DONE}
            </Button>
          </div>
        ) : (
          <Section title={DONE_SO_FAR}>
            {state.done.length > 0 && (
              <ul className="today-done">
                {state.done.map((d) => (
                  <li key={d.key}>{doneCount[d.key](d.n)}</li>
                ))}
              </ul>
            )}
            {state.prefs.runway && <p>{runwayTo(state.prefs.runway)}</p>}
            <form
              className="today-runway"
              onSubmit={(e) => {
                e.preventDefault()
                const m = runway.trim()
                if (m && !RUNWAY_MONTH.test(m)) return setRunwayProblem(RUNWAY_BAD)
                setRunwayProblem(null)
                void setPref({ runway: m || undefined })
              }}
            >
              <Field
                label={RUNWAY}
                value={runway}
                onChange={setRunway}
                hint={runwayProblem ?? RUNWAY_HINT}
                placeholder="2027-03"
              />
              <Button type="submit">{SAVE_RUNWAY}</Button>
            </form>
            <p className="hint">{DONE_HINT}</p>
            <div className="ui-actions">
              <Button variant="ghost" onClick={() => void setPref({ hideDone: true })}>
                {HIDE_DONE}
              </Button>
            </div>
          </Section>
        ))}

      {empty && state.targets.length > 0 && <p className="lede">{NOTHING_NEEDED}</p>}
      {state && state.targets.length === 0 && (
        <Empty
          title={NO_JOBS}
          action={
            <a className="btn primary" href="#/targets">
              {ADD_A_JOB}
            </a>
          }
        >
          {NO_JOBS_HINT}
        </Empty>
      )}
    </main>
  )
}
