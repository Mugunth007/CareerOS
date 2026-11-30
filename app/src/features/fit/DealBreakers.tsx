import type { DealBreaker, JobVerdict } from '../../domain/dealBreakers'
import type { GateAnswer } from '../../model/types'
import { Button, Tag } from '../../ui'
import {
  CHOICES,
  SPONSOR_CHOICES,
  ANSWER_WORDS,
  CHECK_NAMES,
  DEAL_BREAKERS,
  DEAL_BREAKER_KEPT,
  MET,
  NOT_ANSWERED,
  NOT_MET,
  dealBreakerNote,
  dealBreakerQuestion
} from '../messages'
import { CHANGE_ANSWER, answerLabel, changeAnswerLabel } from './copy'

/** The question an unknown deal-breaker asks, in the same words as the conversation's Question for you card. */
function Ask({
  d,
  company,
  busy,
  onAnswer
}: {
  d: DealBreaker
  company: string
  busy: boolean
  onAnswer: (a: GateAnswer) => void
}) {
  const q = dealBreakerQuestion(d, company)
  // Only a place answer may be "with adjustments"; work, sponsorship and pay are Yes or No (#430).
  const choices: GateAnswer[] = d.check === 'place' ? CHOICES : SPONSOR_CHOICES
  return (
    <div className="fit-ask stack-tight" role="group" aria-label={q.ask !== q.title ? `${q.ask} ${q.title}` : q.title}>
      <span>{q.title}</span>
      {q.sub && <span className="hint">{q.sub}</span>}
      {q.ask !== q.title && <span>{q.ask}</span>}
      <div className="row-start">
        {choices.map((c) => (
          <Button
            key={c}
            variant={c === 'yes' ? 'primary' : undefined}
            disabled={busy}
            aria-label={answerLabel(ANSWER_WORDS[c], q.title)}
            onClick={() => onAnswer(c)}
          >
            {ANSWER_WORDS[c]}
          </Button>
        ))}
      </div>
      <span className="hint">{DEAL_BREAKER_KEPT}</span>
    </div>
  )
}

/**
 * Deal-breakers, checked first (PRD 9.9), on the job screen: the same check and words as the conversation's Fit read
 * card. The first unknown one is asked here, before any verdict.
 */
export function DealBreakersPanel({
  v,
  company,
  busy,
  onAnswer,
  onForget
}: {
  v: JobVerdict
  company: string
  busy: boolean
  onAnswer: (d: DealBreaker, a: GateAnswer) => void
  /** Forgets the person's answer, so it is asked again. */
  onForget: (key: string) => void
}) {
  if (!v.dealBreakers.length) return null
  return (
    <section aria-label={DEAL_BREAKERS} className="stack-tight">
      <h2>{DEAL_BREAKERS}</h2>
      <ul className="plain-list fit-list">
        {v.dealBreakers.map((d) => (
          <li key={d.check} className="fit-line">
            <div className="fit-line-head">
              <span>{CHECK_NAMES[d.check]}</span>
              {d.state === 'unknown' ? (
                <Tag>{NOT_ANSWERED}</Tag>
              ) : (
                <Tag tone={d.state === 'met' ? 'new' : 'neutral'}>{d.state === 'met' ? MET : NOT_MET}</Tag>
              )}
            </div>
            <p className="hint">{dealBreakerNote(d)}</p>
            {v.unknown === d && <Ask d={d} company={company} busy={busy} onAnswer={(a) => onAnswer(d, a)} />}
            {d.answer && (
              <Button
                variant="ghost"
                disabled={busy}
                aria-label={changeAnswerLabel(dealBreakerQuestion(d, company).title)}
                onClick={() => onForget(d.key)}
              >
                {CHANGE_ANSWER}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
