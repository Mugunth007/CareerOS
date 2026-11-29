import { useRef, useState } from 'react'
import { Aside, Button, Card, NextStep, Outcome, Row, Rows, Sentence, Tag, Verdict, focusSoon } from '../../ui'
import { dealBreakers, type DealBreaker } from '../../domain/dealBreakers'
import { answerKey, offersSponsorship } from '../../domain/eligibility'
import { usable } from '../../domain/profile'
import { titleOf } from '../../domain/targets'
import type { GateAnswer, Id, Message, Target } from '../../model/types'
import { VERDICT_WORDS } from '../messages'
import type { MessageActions } from './actions'
import { Chip, gutterId } from './Chip'
import {
  ANSWER_KEPT,
  ANSWER_WORDS,
  BATCH_KIND,
  CAN_YOU_MEET,
  CAN_YOU_WORK_THERE,
  CHANGE_ANSWER,
  CHECK_NAMES,
  DEAL_BREAKERS,
  FIT_KIND,
  GAPS,
  GENERAL,
  HAVE_YEARS,
  JOBS_READ,
  JOB_GONE,
  JOB_KIND,
  MET,
  MUST_HAVES,
  MUST_HAVE_TAG,
  NEXT_STEP_LEAD,
  NICE_TAG,
  NICE_TO_HAVES,
  NOT_ANSWERED,
  NOT_MET,
  NO_REQUIREMENTS_YET,
  OPEN,
  PAY_OK,
  QUESTION_GONE,
  QUESTION_KIND,
  READ_MY_FIT,
  RELATED_WORK,
  REMOVE,
  REPLY_WORDS,
  SKIP_LINE,
  TAILOR,
  TALK_ABOUT,
  UNDO,
  YEARS_UNCOUNTED,
  answerTo,
  batchLeft,
  batchNotRead,
  batchTitle,
  failedReason,
  jobRemoved,
  openFit,
  openJob,
  payQuestion,
  placeQuestion,
  removeJob,
  tailorFor,
  talkAbout,
  undoRemove,
  youSaid
} from './copy'
import { dealBreakerFacts, dealBreakerNote, failedWhat, nextStepOf, readRestsOn, verdictOf } from './job'

/** A control inside this card, found again after the screen is drawn. Keys are made from ids and fixed words. */
const inCard = (root: HTMLElement | null, key: string) => () =>
  [...(root?.querySelectorAll<HTMLElement>('[data-focus]') ?? [])].find((el) => el.dataset.focus === key)

/** The deal-breakers of a job as they are now: the records, the answers and the person's lowest figure. */
const dealBreakersOf = (t: Target, a: MessageActions) =>
  dealBreakers(t, usable(a.records), a.answers, a.direction, a.today)

/** A job removed from a card: it says so, and Undo puts it back while this session holds what was removed. */
function Gone({ kind, targetId, a }: { kind: string; targetId: Id; a: MessageActions }) {
  const ref = useRef<HTMLDivElement>(null)
  const title = a.undoable.get(targetId)
  return (
    <div ref={ref}>
      <Card
        kind={kind}
        title={JOB_GONE}
        actions={
          title ? (
            <Button
              data-focus={`undo:${targetId}`}
              aria-label={undoRemove(title)}
              disabled={a.busy}
              onClick={() => {
                a.onUndoRemove(targetId)
                focusSoon(() => document.querySelector<HTMLElement>(`[data-focus="open:${targetId}"]`))
              }}
            >
              {UNDO}
            </Button>
          ) : undefined
        }
      >
        {title && <p className="chat-meta">{jobRemoved(title)}</p>}
      </Card>
    </div>
  )
}

/**
 * The Job card: company, role, where and pay, and what the posting asks for, drawn live from the saved job. In the job's
 * own conversation it offers Read my fit; anywhere else, Talk about this job.
 */
export function JobCard({ targetId, a }: { targetId: Id; a: MessageActions }) {
  const t = a.targets.get(targetId)
  if (!t) return <Gone kind={JOB_KIND} targetId={targetId} a={a} />
  const title = titleOf(t)
  const must = t.requirements.filter((r) => r.tier === 'gate' || r.tier === 'core')
  const nice = t.requirements.filter((r) => r.tier === 'listed')
  const where = [t.location, t.pay].filter(Boolean).join(' · ')
  return (
    <Card
      kind={JOB_KIND}
      title={title}
      className="chat-job"
      actions={
        <>
          {a.jobId === targetId ? (
            <Button variant="primary" disabled={a.busy} onClick={() => a.onReadFit(targetId)}>
              {READ_MY_FIT}
            </Button>
          ) : (
            <Button variant="primary" aria-label={talkAbout(title)} onClick={() => a.onTalk(targetId)}>
              {TALK_ABOUT}
            </Button>
          )}
          <Button data-focus={`open:${targetId}`} aria-label={openJob(title)} onClick={() => a.onOpenJob(targetId)}>
            {OPEN}
          </Button>
          <Button
            variant="ghost"
            disabled={a.busy}
            aria-label={removeJob(title)}
            onClick={() => {
              a.onRemoveJob(targetId)
              focusSoon(() => document.querySelector<HTMLElement>(`[data-focus="undo:${targetId}"]`))
            }}
          >
            {REMOVE}
          </Button>
        </>
      }
    >
      {where && <p className="chat-meta">{where}</p>}
      {must.length + nice.length === 0 && <p>{NO_REQUIREMENTS_YET}</p>}
      {must.length > 0 && (
        <Rows label={MUST_HAVES}>
          {must.map((r) => (
            <Row key={r.id} label={r.text} trailing={<Tag tone="outline">{MUST_HAVE_TAG}</Tag>} />
          ))}
        </Rows>
      )}
      {nice.length > 0 && (
        <Rows label={NICE_TO_HAVES}>
          {nice.map((r) => (
            <Row key={r.id} label={r.text} trailing={<Tag>{NICE_TAG}</Tag>} />
          ))}
        </Rows>
      )}
    </Card>
  )
}

/** What a question asks, and whether "With sponsorship" is a fair answer, from the job as it is now. */
function questionOf(
  t: Target,
  check: 'work' | 'place' | 'years' | 'pay' | 'must',
  key: string,
  a: MessageActions
): { title: string; sub?: string; ask: string; sponsor: boolean } | null {
  if (check === 'must') {
    const req = t.requirements.find((r) => answerKey(r) === key)
    return req ? { title: req.text, ask: CAN_YOU_MEET, sponsor: offersSponsorship(req) } : null
  }
  const d = dealBreakersOf(t, a).find((x) => x.key === key)
  if (!d) return null
  switch (d.check) {
    case 'work':
      return { title: d.asked, ask: CAN_YOU_MEET, sponsor: true }
    case 'place':
      return { title: placeQuestion(t.company, d.asked), ask: CAN_YOU_WORK_THERE, sponsor: false }
    case 'years':
      return { title: d.asked, sub: YEARS_UNCOUNTED, ask: HAVE_YEARS, sponsor: false }
    case 'pay':
      return { title: payQuestion(t.company, d.asked), ask: PAY_OK, sponsor: false }
  }
}

/**
 * Question for you: a deal-breaker or must-have the profile doesn't show (PRD 9.9). The answer is kept for every job
 * that asks the same, drawn live, and can be changed.
 */
export function QuestionCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { targetId: Id; check: 'work' | 'place' | 'years' | 'pay' | 'must'; key: string }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [changing, setChanging] = useState(false)
  const t = a.targets.get(card.targetId)
  const q = t ? questionOf(t, card.check, card.key, a) : null
  if (!t || !q)
    return (
      <Card kind={QUESTION_KIND}>
        <p>{!t ? JOB_GONE : QUESTION_GONE}</p>
      </Card>
    )
  const said = a.answers.find((x) => x.key === card.key)
  const choices: GateAnswer[] = q.sponsor ? ['yes', 'with-sponsorship', 'no'] : ['yes', 'no']
  return (
    <div ref={ref}>
      <Card kind={QUESTION_KIND} title={q.title}>
        {q.sub && <p className="chat-meta">{q.sub}</p>}
        {said && !changing ? (
          <>
            <p>{youSaid(ANSWER_WORDS[said.answer])}</p>
            <div className="ui-actions">
              <Button data-focus="change" disabled={a.busy} onClick={() => setChanging(true)}>
                {CHANGE_ANSWER}
              </Button>
            </div>
          </>
        ) : (
          <>
            <p>{q.ask}</p>
            <div className="ui-actions">
              {choices.map((c, i) => (
                <Button
                  key={c}
                  variant={i === 0 ? 'primary' : undefined}
                  disabled={a.busy}
                  aria-label={answerTo(ANSWER_WORDS[c], q.title)}
                  onClick={() => {
                    setChanging(false)
                    a.onAnswer(msg.id, card.targetId, card.check, card.key, c)
                    focusSoon(inCard(ref.current, 'change'))
                  }}
                >
                  {ANSWER_WORDS[c]}
                </Button>
              ))}
            </div>
          </>
        )}
        <p className="chat-meta">{ANSWER_KEPT}</p>
      </Card>
    </div>
  )
}

function DealBreakerRow({ d, a }: { d: DealBreaker; a: MessageActions }) {
  // The roles counted for years, newest first; three are enough to show where the count came from.
  const facts = dealBreakerFacts(d).slice(-3).reverse()
  return (
    <Row
      label={CHECK_NAMES[d.check]}
      trailing={
        d.state === 'unknown' ? (
          <Tag>{NOT_ANSWERED}</Tag>
        ) : (
          <Outcome met={d.state === 'met'}>{d.state === 'met' ? MET : NOT_MET}</Outcome>
        )
      }
    >
      {dealBreakerNote(d)}
      {facts.length > 0 && (
        <>
          {' '}
          {facts.map((id) => (
            <Chip key={id} id={id} a={a} />
          ))}
        </>
      )}
    </Row>
  )
}

/**
 * The Fit read card: deal-breakers first (PRD 9.9), then the verdict in words, the reason, up to three gaps and the next
 * step. Everything is drawn live from the job, the answers and the latest read; Skip is neutral, never red.
 */
export function FitCard({ targetId, a }: { targetId: Id; a: MessageActions }) {
  const t = a.targets.get(targetId)
  if (!t) return <Gone kind={FIT_KIND} targetId={targetId} a={a} />
  const title = titleOf(t)
  const dbs = dealBreakersOf(t, a)
  const failed = dbs.find((d) => d.state === 'not-met')
  const fit = a.fits.get(targetId) ?? null
  const verdict = verdictOf(dbs, fit)
  const rests = fit ? readRestsOn(fit, a.records).slice(0, 3) : []
  const items = new Map(fit?.items.map((i) => [i.requirementId, i]))
  const gaps =
    fit && !failed
      ? fit.gaps
          .map((id) => t.requirements.find((r) => r.id === id))
          .filter((r) => r !== undefined)
          .slice(0, 3)
      : []
  const live = verdict && verdict !== 'skip'
  return (
    <Card
      kind={FIT_KIND}
      title={title}
      className="chat-fit"
      actions={
        <>
          <Button aria-label={openFit(title)} onClick={() => a.onOpenJob(targetId)}>
            {OPEN}
          </Button>
          {live && (
            <Button aria-label={tailorFor(title)} onClick={() => a.onTailor(targetId)}>
              {TAILOR}
            </Button>
          )}
          {live && gaps.length > 0 && (
            <Button disabled={a.busy} onClick={() => a.onAsk('ask-skill-gap')}>
              {REPLY_WORDS['ask-skill-gap']}
            </Button>
          )}
        </>
      }
    >
      {dbs.length > 0 && (
        <section className="chat-fit-part" aria-label={DEAL_BREAKERS}>
          <h4>{DEAL_BREAKERS}</h4>
          <Rows label={DEAL_BREAKERS}>
            {dbs.map((d) => (
              <DealBreakerRow key={d.check} d={d} a={a} />
            ))}
          </Rows>
        </section>
      )}
      {verdict && (
        <p className="chat-verdict">
          <Verdict tone={verdict === 'skip' ? 'neutral' : 'positive'}>{VERDICT_WORDS[verdict]}</Verdict>
        </p>
      )}
      {verdict === 'skip' && <Aside>{SKIP_LINE}</Aside>}
      {failed ? (
        <p>{failedReason(failedWhat(failed))}</p>
      ) : fit ? (
        <p>
          <Sentence
            gutter={rests.length ? rests.map((r) => gutterId(r.id)).join(' ') : GENERAL}
            checked={rests.length > 0}
            facts={
              rests.length ? (
                <>
                  {rests.map((r) => (
                    <Chip key={r.id} id={r.id} a={a} />
                  ))}
                </>
              ) : undefined
            }
          >
            {fit.reason}
          </Sentence>
        </p>
      ) : null}
      {gaps.length > 0 && (
        <section className="chat-fit-part" aria-label={GAPS}>
          <h4>{GAPS}</h4>
          <Rows label={GAPS}>
            {gaps.map((r) => {
              const res = items.get(r.id)?.result
              return (
                <Row
                  key={r.id}
                  label={r.text}
                  trailing={
                    <>
                      {r.tier === 'listed' ? <Tag>{NICE_TAG}</Tag> : <Tag tone="outline">{MUST_HAVE_TAG}</Tag>}
                      {(res === 'partly' || res === 'transferable') && <Tag tone="coach">{RELATED_WORK}</Tag>}
                    </>
                  }
                />
              )
            })}
          </Rows>
        </section>
      )}
      <NextStep
        lead={NEXT_STEP_LEAD}
        actions={
          live ? (
            <Button variant="primary" disabled={a.busy} onClick={() => a.onAsk('draft-note')}>
              {REPLY_WORDS['draft-note']}
            </Button>
          ) : !verdict && !failed ? (
            <Button variant="primary" disabled={a.busy} onClick={() => a.onReadFit(targetId)}>
              {READ_MY_FIT}
            </Button>
          ) : undefined
        }
      >
        {nextStepOf(t, verdict, fit)}
      </NextStep>
    </Card>
  )
}

/** Several links read as jobs: how many were read, each one's own conversation, and what Stop left unread. */
export function BatchCard({
  card,
  a
}: {
  card: { total: number; tried: number; targetIds: Id[]; stopped?: boolean }
  a: MessageActions
}) {
  const notRead = card.tried - card.targetIds.length
  const left = card.total - card.tried
  return (
    <Card kind={BATCH_KIND} title={batchTitle(card.targetIds.length, card.total)}>
      {card.targetIds.length > 0 && (
        <Rows label={JOBS_READ}>
          {card.targetIds.map((id) => {
            const t = a.targets.get(id)
            const title = t ? titleOf(t) : JOB_GONE
            return (
              <Row
                key={id}
                label={title}
                trailing={
                  t ? (
                    <Button size="sm" aria-label={talkAbout(title)} onClick={() => a.onTalk(id)}>
                      {TALK_ABOUT}
                    </Button>
                  ) : undefined
                }
              />
            )
          })}
        </Rows>
      )}
      {notRead > 0 && <p className="chat-meta">{batchNotRead(notRead)}</p>}
      {card.stopped && left > 0 && <p className="chat-meta">{batchLeft(left)}</p>}
    </Card>
  )
}
