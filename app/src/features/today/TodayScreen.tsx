import { useEffect, useState, type ReactNode } from 'react'
import { localDay } from '../../domain/days'
import { jobVerdict, openQuestions, type DealBreaker } from '../../domain/dealBreakers'
import { titleOf } from '../../domain/targets'
import type { Repo } from '../../model/repo'
import type { Conversation, KeptPlans, Status, Target } from '../../model/types'
import { chatHash, jobFollowUpHash } from '../../router'
import { Card, Checklist, Empty, PageHeader, Row, Rows } from '../../ui'
import { tickPlan, weekPlans, type WeekPlan } from '../chat'
import { LoadFailed } from '../LoadFailed'
import { CHECK_NAMES, SAVE_FAILED } from '../messages'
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
  openConversation
} from './copy'
import './today.css'

const jobHref = (id: string | undefined) => `#/targets/${encodeURIComponent(id ?? '')}`
const hrefOf = (a: Action) => (a.kind === 'review-facts' ? '#/profile' : jobHref(a.targetId))
/** The steps a job's status and dates give: due now, whatever the tier. */
const DUE_KINDS: Action['kind'][] = ['follow-up', 'prepare', 'decide', 'after-no']
/** A job that is over asks nothing more. */
const OVER: Status[] = ['Accepted', 'Declined', 'Withdrawn', 'Skipped', 'Rejected']

interface Loaded {
  targets: Target[]
  actions: Action[]
  questions: { target: Target; asks: DealBreaker[] }[]
  convs: Conversation[]
  /** The plans of deleted conversations, listed with the rest. */
  kept: KeptPlans[]
  plans: WeekPlan[]
  unconfirmed: number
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
  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const [targets, recs, resumes, reads, answers, direction, heads, kept] = await Promise.all([
          repo.targets.all(),
          repo.records.all(),
          repo.resumes.all(),
          repo.fitReads.all(),
          repo.answers(),
          repo.direction(),
          repo.chats.list(),
          repo.keptPlans.all()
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
        if (alive) {
          setFailed(false)
          setState({
            targets,
            actions: nextActions(targets, recs, resumes, localDay(now), fits),
            questions,
            convs,
            kept,
            plans: weekPlans([...convs, ...kept], recs, targets),
            unconfirmed: recs.filter((r) => r.prov.review === 'unreviewed').length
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
      await (kept ? repo.keptPlans.put(next) : repo.chats.save(next))
    } catch {
      setState(before)
      setSaveError(SAVE_FAILED)
    }
  }

  const byId = new Map(state?.targets.map((t) => [t.id, t]))
  const deleted = new Set(state?.kept.map((k) => k.id))
  const due = state?.actions.filter((a) => DUE_KINDS.includes(a.kind)) ?? []
  const facts = state?.actions.filter((a) => a.kind === 'review-facts') ?? []
  const steps = state?.actions.filter((a) => !DUE_KINDS.includes(a.kind) && a.kind !== 'review-facts') ?? []
  const link = (a: Action) => (
    <a className="today-item" href={hrefOf(a)}>
      {a.text}
    </a>
  )
  const empty =
    state && !due.length && !state.questions.length && !state.plans.length && !state.unconfirmed && !steps.length

  return (
    <main className="page today">
      <PageHeader title={TODAY} lede={LEDE} />
      {failed && <LoadFailed onRetry={() => setAttempt((n) => n + 1)} />}
      <SaveError message={saveError} onDismiss={() => setSaveError(null)} />

      {due.length > 0 && (
        <Section title={DUE}>
          <Rows label={DUE}>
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

      {steps.length > 0 && (
        <Section title={NEXT_STEPS}>
          <Rows label={NEXT_STEPS}>
            {steps.map((a, i) => (
              <Row key={`${a.kind}-${a.targetId}-${i}`} label={link(a)} />
            ))}
          </Rows>
        </Section>
      )}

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
