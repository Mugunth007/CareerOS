import { useRef, useState } from 'react'
import { Button, Card, Checklist, Row, Rows, Tag, TextArea, focusSoon } from '../../ui'
import { labelOf } from '../../domain/labels'
import type { Id, Message } from '../../model/types'
import type { MessageActions } from './actions'
import { Chip } from './Chip'
import { coachOf } from './coaches'
import {
  BRIDGE_DISMISSED,
  BRIDGE_GONE,
  BRIDGE_HINT,
  BRIDGE_KIND,
  DESCRIBE_IT,
  DISMISS,
  EDIT,
  GAPS_KIND,
  GAPS_LABEL,
  GAP_KINDS,
  HANDOVER_KIND,
  HANDOVER_NOTE,
  HANDOVER_TITLE,
  IN_YOUR_WORDS,
  MAKE_PLAN,
  MEANWHILE,
  NEEDS_JOBS,
  NO_GAPS,
  NO_GAPS_TITLE,
  NO_JOBS_TITLE,
  NO_READS,
  NO_READS_TITLE,
  OPEN,
  OPEN_PLAN,
  PLAN_KIND,
  PLAN_LABEL,
  PLAN_REMOVED,
  REMOVE,
  REPLY_WORDS,
  RETHINK,
  SAVED_WORDS,
  SAVE_AS_MINE,
  STAY,
  SWITCH,
  UNDO,
  YOUR_FACT,
  bridgeTitle,
  editWords,
  forGap,
  gapCount,
  gapsTitle,
  moreGaps,
  planFor,
  planTitle,
  removePlan,
  savedJobs,
  stayWith,
  switchTo,
  undoPlan,
  unreadJobs,
  week
} from './copy'
import { gapsAcross, listOf, meanwhileSteps, planSteps, type Gap } from './skill'

/** A control inside this card, found again after the screen is drawn. Keys are fixed words. */
const inCard = (root: HTMLElement | null, key: string) => () =>
  [...(root?.querySelectorAll<HTMLElement>('[data-focus]') ?? [])].find((el) => el.dataset.focus === key)

/** The most gaps the card lists; the rest are counted. */
const SHOWN = 5

/**
 * Hand-over (PRD 6.6): the only way a coach suggests a switch. Switch brings the other coach in to answer the waiting
 * question; Stay gets a short answer from this one. The pick is saved, and both stay readable and focusable after it.
 */
export function HandoverCard({
  msg,
  card,
  a
}: {
  msg: Message & { from: 'coach' }
  card: { to: 'career' | 'skill'; choice?: 'switch' | 'stay' }
  a: MessageActions
}) {
  const to = coachOf(card.to)
  const from = coachOf(msg.coach)
  const locked = !!card.choice || a.busy
  const pick = (choice: 'switch' | 'stay') => {
    if (!locked) a.onHandover(msg.id, choice)
  }
  return (
    <Card
      kind={HANDOVER_KIND}
      title={HANDOVER_TITLE}
      actions={
        <>
          <span data-coach={to.id} className="chat-scope">
            <Button
              variant={card.choice ? undefined : 'primary'}
              aria-label={switchTo(to.name)}
              aria-pressed={card.choice ? card.choice === 'switch' : undefined}
              aria-disabled={locked || undefined}
              onClick={() => pick('switch')}
            >
              {SWITCH}
            </Button>
          </span>
          <Button
            aria-label={stayWith(from.name)}
            aria-pressed={card.choice ? card.choice === 'stay' : undefined}
            aria-disabled={locked || undefined}
            onClick={() => pick('stay')}
          >
            {STAY}
          </Button>
        </>
      }
    >
      <p className="chat-meta">{HANDOVER_NOTE}</p>
    </Card>
  )
}

function GapRow({ g, of, a }: { g: Gap; of: number; a: MessageActions }) {
  const action =
    g.kind === 'related'
      ? { words: DESCRIBE_IT, run: () => a.onGap('describe', g.key), primary: true }
      : g.kind === 'learnable'
        ? { words: MAKE_PLAN, run: () => a.onGap('plan', g.key), primary: false }
        : g.kind === 'role'
          ? { words: RETHINK, run: () => a.onAsk('rethink-targets'), primary: false }
          : null
  return (
    <Row label={g.text} trailing={<Tag tone={g.kind === 'related' ? 'coach' : 'neutral'}>{GAP_KINDS[g.kind]}</Tag>}>
      <span>{gapCount(g.must, g.nice, of)}</span>
      {action && (
        <span className="chat-gap-action">
          <Button
            size="sm"
            variant={action.primary ? 'primary' : undefined}
            disabled={a.busy}
            aria-label={forGap(action.words, g.text)}
            onClick={action.run}
          >
            {action.words}
          </Button>
        </span>
      )}
    </Row>
  )
}

/**
 * Gaps across jobs: the requirements no fact meets, across every saved job's latest fit read, drawn live. Must-haves
 * first, each with how many jobs ask for it and its kind in words, and the one action that kind allows.
 */
export function GapsCard({ a }: { a: MessageActions }) {
  const view = gapsAcross([...a.targets.values()], a.fits, a.records, a.answers)
  const kind = (
    <>
      {GAPS_KIND} {view.jobs > 0 && <span className="chat-kind-from">{savedJobs(view.jobs)}</span>}
    </>
  )
  if (!view.jobs)
    return (
      <Card kind={kind} title={NO_JOBS_TITLE}>
        <p>{NEEDS_JOBS}</p>
      </Card>
    )
  const unread = view.jobs - view.read
  if (!view.read || !view.gaps.length)
    return (
      <Card
        kind={kind}
        title={view.read ? NO_GAPS_TITLE : NO_READS_TITLE}
        actions={<Button onClick={() => a.onGo('#/targets')}>{REPLY_WORDS['open-jobs']}</Button>}
      >
        <p>{view.read ? NO_GAPS : NO_READS}</p>
        {view.read > 0 && unread > 0 && <p className="chat-meta">{unreadJobs(unread)}</p>}
      </Card>
    )
  const shown = view.gaps.slice(0, SHOWN)
  return (
    <Card kind={kind} title={gapsTitle(shown.length)} className="chat-gaps">
      <Rows label={GAPS_LABEL}>
        {shown.map((g) => (
          <GapRow key={g.key} g={g} of={view.read} a={a} />
        ))}
      </Rows>
      {view.gaps.length > SHOWN && <p className="chat-meta">{moreGaps(view.gaps.length - SHOWN)}</p>}
      {unread > 0 && <p className="chat-meta">{unreadJobs(unread)}</p>}
    </Card>
  )
}

/**
 * Bridge wording (PRD decision 2): the person's fact beside their own wording of it for a new field. It saves through
 * the profile's own path, so the same check runs: ordinary and job words are free, a new figure, name or title is not.
 */
export function BridgeCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { recordId: Id; gap: string; savedId?: Id; dismissed?: boolean }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [text, setText] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const rec = a.byId.get(card.recordId)
  const saved = card.savedId ? a.byId.get(card.savedId) : undefined
  const title = bridgeTitle(card.gap)
  if (!rec || (rec.prov.review === 'rejected' && !saved))
    return (
      <Card kind={BRIDGE_KIND} title={title}>
        <p>{BRIDGE_GONE}</p>
      </Card>
    )
  const fact = (
    <div className="chat-bridge-side">
      <span className="chat-bridge-label">{YOUR_FACT}</span>
      <div className="chat-bridge-orig">
        {labelOf(rec)} <Chip id={rec.id} a={a} />
      </div>
    </div>
  )
  if (card.savedId)
    return (
      <div ref={ref}>
        <Card
          kind={BRIDGE_KIND}
          title={title}
          actions={
            saved ? (
              <Button data-focus="edit" aria-label={editWords(labelOf(saved))} onClick={() => a.onFact(saved.id)}>
                {EDIT}
              </Button>
            ) : undefined
          }
        >
          <div className="chat-bridge">
            {fact}
            <div className="chat-bridge-side">
              <span className="chat-bridge-label">{SAVED_WORDS}</span>
              <div className="chat-bridge-orig">
                {saved ? labelOf(saved) : BRIDGE_GONE} {saved && <Chip id={saved.id} a={a} />}
              </div>
            </div>
          </div>
        </Card>
      </div>
    )
  if (card.dismissed)
    return (
      <div ref={ref}>
        <Card kind={BRIDGE_KIND} title={title}>
          <p data-focus="dismissed">{BRIDGE_DISMISSED}</p>
        </Card>
      </div>
    )
  return (
    <div ref={ref}>
      <Card
        kind={BRIDGE_KIND}
        title={title}
        actions={
          <>
            <Button
              variant="primary"
              disabled={a.busy}
              onClick={async () => {
                const why = await a.onSaveBridge(msg.id, text)
                setProblem(why)
                if (!why) focusSoon(inCard(ref.current, 'edit'))
              }}
            >
              {SAVE_AS_MINE}
            </Button>
            <Button
              variant="ghost"
              disabled={a.busy}
              onClick={() => {
                a.onDismissBridge(msg.id)
                focusSoon(inCard(ref.current, 'dismissed'))
              }}
            >
              {DISMISS}
            </Button>
          </>
        }
      >
        <div className="chat-bridge">
          {fact}
          <div className="chat-bridge-side">
            <TextArea label={IN_YOUR_WORDS} minRows={2} value={text} onChange={setText} hint={BRIDGE_HINT} />
            {problem && (
              <p className="chat-meta" role="alert">
                {problem}
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}

/** The plan's weeks, each with its search step, as the card and the side panel show them. */
function planItems(card: { gap: string; targetIds: Id[] }, a: MessageActions) {
  const companies = card.targetIds.flatMap((id) => {
    const t = a.targets.get(id)
    return t ? [t.company] : []
  })
  const meanwhile = meanwhileSteps([...a.targets.values()])
  return {
    companies,
    weeks: planSteps(card.gap, companies).map((step, i) => ({ step: week(i + 1, step), meanwhile: meanwhile[i] }))
  }
}

/**
 * A learning plan for one gap: three weeks from fixed templates, each tied to the gap and the jobs that ask for it, and
 * each with a "Meanwhile" search step from the person's own jobs, so learning never replaces the search. No course,
 * provider or link. Ticks are saved with the conversation.
 */
export function PlanCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { gap: string; targetIds: Id[]; done: number[]; removed?: boolean }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  if (card.removed)
    return (
      <div ref={ref}>
        <Card
          kind={PLAN_KIND}
          actions={
            <Button
              aria-label={undoPlan(card.gap)}
              onClick={() => {
                a.onRemovePlan(msg.id, false)
                focusSoon(inCard(ref.current, 'open'))
              }}
            >
              {UNDO}
            </Button>
          }
        >
          <p data-focus="removed">{PLAN_REMOVED}</p>
        </Card>
      </div>
    )
  const { companies, weeks } = planItems(card, a)
  const title = planTitle(card.gap)
  const meanwhile = (m: string) => (
    <>
      <b>{MEANWHILE}</b> {m}
    </>
  )
  return (
    <div ref={ref}>
      <Card
        kind={PLAN_KIND}
        title={title}
        className="chat-plan"
        actions={
          <>
            <Button
              data-focus="open"
              aria-label={OPEN_PLAN}
              onClick={() =>
                a.onPanel(
                  title,
                  <ol className="chat-plan-panel">
                    {weeks.map((w) => (
                      <li key={w.step}>
                        {w.step} <span className="chat-meta">{meanwhile(w.meanwhile)}</span>
                      </li>
                    ))}
                  </ol>
                )
              }
            >
              {OPEN}
            </Button>
            <Button
              variant="ghost"
              aria-label={removePlan(card.gap)}
              onClick={() => {
                a.onRemovePlan(msg.id, true)
                focusSoon(inCard(ref.current, 'removed'))
              }}
            >
              {REMOVE}
            </Button>
          </>
        }
      >
        {companies.length > 0 && <p className="chat-meta">{planFor(listOf(companies))}</p>}
        <Checklist
          label={PLAN_LABEL}
          onChange={(id, on) => a.onPlanStep(msg.id, Number(id), on)}
          items={weeks.map((w, i) => ({
            id: String(i),
            checked: card.done.includes(i),
            label: w.step,
            meanwhile: meanwhile(w.meanwhile)
          }))}
        />
      </Card>
    </div>
  )
}
