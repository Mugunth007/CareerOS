import type { JobVerdict } from '../../domain/dealBreakers'
import { mayNotBeNeeded } from '../../domain/eligibility'
import { appliedOn, followUpDue } from '../../domain/followUp'
import { localDay } from '../../domain/days'
import { titleOf } from '../../domain/targets'
import type { Action } from '../../domain/nextActions'
import { nextStep } from '../../domain/nextStep'
import type { Contact, FitRead, Id, Rec, Status, Target } from '../../model/types'
import { Tag } from '../../ui'
import { useCanvas } from '../canvas'
import { VERDICT_WORDS, actionWords, nextStepWords } from '../messages'
import {
  COLUMNS,
  FOLLOW_UP_DUE,
  JOBS_TABLE,
  NOT_YET,
  NO_VERDICT,
  REPLIED_YES,
  SUGGESTIONS,
  checkFacts,
  needsOk,
  tierShort
} from './copy'

const REPLIED = new Set<Status>(['Recruiter screen', 'Interviewing', 'Offer', 'Accepted', 'Declined', 'Rejected'])
const jobHref = (id: Id) => `#/targets/${encodeURIComponent(id)}`

/** The facts the job's latest read rests on that still need the person's OK, in the order the read cites them. */
function unconfirmed(fit: FitRead | undefined, byId: Map<Id, Rec>): Id[] {
  const ids = fit?.items.flatMap((i) => i.recordIds) ?? []
  return [...new Set(ids)].filter((id) => byId.get(id)?.prov.review === 'unreviewed')
}

/**
 * The tag on a read that rests on facts still to confirm (PRD 6.8): it says how many, and opens Details on the first.
 * Where there is no side panel it goes to Profile.
 */
function NeedsOk({ ids, title }: { ids: Id[]; title: string }) {
  const canvas = useCanvas()
  const tag = <Tag tone="marker">{needsOk(ids.length)}</Tag>
  const label = checkFacts(title, ids.length)
  return canvas ? (
    <button
      type="button"
      className="jobs-needs-ok"
      aria-label={label}
      onClick={() => canvas.open({ kind: 'fact', id: ids[0] })}
    >
      {tag}
    </button>
  ) : (
    <a href="#/profile" className="jobs-needs-ok" aria-label={label}>
      {tag}
    </a>
  )
}

/** Up to three of Today's items, as links above the Jobs table (PRD 6.1): a start for someone who opens on Jobs. */
export function Suggestions({ actions }: { actions: Action[] }) {
  if (actions.length === 0) return null
  return (
    <nav className="jobs-suggestions" aria-label={SUGGESTIONS}>
      <ul>
        {actions.slice(0, 3).map((a, i) => (
          <li key={`${a.kind}-${a.targetId}-${i}`}>
            <a href={a.kind === 'review-facts' ? '#/profile' : jobHref(a.targetId)}>{actionWords(a)}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * The Jobs table (PRD 6.8): one row per job, in tier order, with the columns a search is run from every day: tier,
 * verdict, top gap, next step, the day applied, whether they replied, and the follow-up. A table, so a screen reader
 * moves by row and column; on a phone it scrolls sideways inside its own box.
 */
export function JobsTable({
  targets,
  verdictOf,
  fits,
  records,
  contacts = [],
  today
}: {
  targets: Target[]
  verdictOf: (id: Id) => JobVerdict
  fits: Map<Id, FitRead>
  records: Rec[]
  contacts?: Contact[]
  today: Date
}) {
  const byId = new Map(records.map((r) => [r.id, r]))
  const day = localDay(today)
  const rows = [...targets].sort((a, b) => a.tier - b.tier)
  return (
    <div className="jobs-table-wrap">
      <table className="jobs-table">
        <caption className="sr-only">{JOBS_TABLE}</caption>
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => {
            const v = verdictOf(t.id)
            const fit = fits.get(t.id)
            const gap = v.failed
              ? undefined
              : fit?.gaps.map((g) => t.requirements.find((r) => r.id === g)).find((r) => r && !mayNotBeNeeded(r))
            const title = titleOf(t)
            const toConfirm = unconfirmed(fit, byId)
            const step = nextStep({ target: t, fit, verdict: v, contacts, records, today: day })
            return (
              <tr key={t.id}>
                <th scope="row">
                  <a href={jobHref(t.id)}>{title}</a>
                </th>
                <td>{tierShort(t.tier)}</td>
                <td>
                  {v.verdict ? VERDICT_WORDS[v.verdict] : NO_VERDICT}
                  {toConfirm.length > 0 && (
                    <>
                      {' '}
                      <NeedsOk ids={toConfirm} title={title} />
                    </>
                  )}
                </td>
                <td>{gap?.text ?? '—'}</td>
                <td>{nextStepWords(step, t)}</td>
                <td>{appliedOn(t) ?? '—'}</td>
                <td>{REPLIED.has(t.status) ? REPLIED_YES : t.status === 'Applied' ? NOT_YET : '—'}</td>
                <td>{t.status === 'Applied' ? (t.dueOn ?? (followUpDue(t, day) ? FOLLOW_UP_DUE : NOT_YET)) : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
