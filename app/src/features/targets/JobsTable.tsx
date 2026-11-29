import type { JobVerdict } from '../../domain/dealBreakers'
import { mayNotBeNeeded } from '../../domain/eligibility'
import { appliedOn, followUpDue } from '../../domain/followUp'
import { localDay } from '../../domain/days'
import { titleOf } from '../../domain/targets'
import type { FitRead, Id, Rec, Status, Target } from '../../model/types'
import { Tag } from '../../ui'
import { VERDICT_WORDS } from '../messages'
import {
  COLUMNS,
  FOLLOW_UP_DUE,
  JOBS_TABLE,
  NEEDS_OK,
  NOT_YET,
  NO_VERDICT,
  REPLIED_YES,
  checkFacts,
  tierShort
} from './copy'

const REPLIED = new Set<Status>(['Recruiter screen', 'Interviewing', 'Offer', 'Accepted', 'Declined', 'Rejected'])
const jobHref = (id: Id) => `#/targets/${encodeURIComponent(id)}`

/** True when the job's latest read rests on a fact that still needs the person's OK. */
function restsOnUnconfirmed(fit: FitRead | undefined, byId: Map<Id, Rec>): boolean {
  return !!fit?.items.some((i) => i.recordIds.some((id) => byId.get(id)?.prov.review === 'unreviewed'))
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
  today
}: {
  targets: Target[]
  verdictOf: (id: Id) => JobVerdict
  fits: Map<Id, FitRead>
  records: Rec[]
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
            return (
              <tr key={t.id}>
                <th scope="row">
                  <a href={jobHref(t.id)}>{title}</a>
                </th>
                <td>{tierShort(t.tier)}</td>
                <td>
                  {v.verdict ? VERDICT_WORDS[v.verdict] : NO_VERDICT}
                  {restsOnUnconfirmed(fit, byId) && (
                    <>
                      {' '}
                      <a href="#/profile" className="jobs-needs-ok" aria-label={checkFacts(title)}>
                        <Tag tone="marker">{NEEDS_OK}</Tag>
                      </a>
                    </>
                  )}
                </td>
                <td>{gap?.text ?? '—'}</td>
                <td>{t.nextStep}</td>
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
