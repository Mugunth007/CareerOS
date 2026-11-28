import { useMemo } from 'react'
import { entryLines } from '../../export/resumeModel'
import { KIND_LABEL, labelOf } from '../../domain/labels'
import { titleOf } from '../../domain/targets'
import type { FitResult, Rec } from '../../model/types'
import { navigate } from '../../router'
import { Banner, Button, Tag } from '../../ui'
import { LEFT_REASONS, RESULT_LABELS, VERDICT_WORDS } from '../messages'
import { buildSample, type SampleJob } from './sample'
import {
  HOW_MADE,
  IS_SAMPLE,
  LEFT_OUT,
  LEFT_OUT_INTRO,
  LEFT_TAG,
  ORIGINAL_FACT,
  PROFILE,
  PROFILE_INTRO,
  RESUME_INTRO,
  SAMPLE_LABEL,
  SAMPLE_TITLE,
  START_OWN,
  TAILORED_RESUME,
  VERDICT,
  WHAT_JOB_ASKS
} from './copy'
import './sample.css'

const resultTone = (r: FitResult) => (r === 'met' ? 'new' : 'neutral')

function Resume({ resume, records }: { resume: NonNullable<SampleJob['resume']>; records: Rec[] }) {
  const { page, left } = resume
  const byId = new Map(records.map((r) => [r.id, r]))
  return (
    <>
      <section className="stack-tight" aria-label={TAILORED_RESUME}>
        <h3>{TAILORED_RESUME}</h3>
        <p className="hint">{RESUME_INTRO}</p>
        <div className="sample-doc">
          <p className="sample-name">{page.name}</p>
          {page.contact && <p className="sample-contact">{page.contact}</p>}
          {page.sections.map((sec) => (
            <section key={sec.section} aria-label={sec.title} className="stack-tight">
              <h4>{sec.title}</h4>
              {sec.groups.map((g, i) => (
                <div key={g.positionId ?? i} className="stack-tight">
                  {g.entry && <p className="sample-entry">{entryLines(g.entry).join(' · ')}</p>}
                  {g.lines.length > 0 && (
                    <ul className="plain-list sample-lines">
                      {g.lines.map((l) => (
                        <li key={l.line.id}>{l.line.text}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          ))}
        </div>
      </section>
      {left.length > 0 && (
        <section className="stack-tight sample-left" aria-label={LEFT_OUT}>
          <h3>{LEFT_OUT}</h3>
          <p className="hint">{LEFT_OUT_INTRO}</p>
          <ul className="plain-list">
            {left.map((l, i) => (
              <li key={i} className="stack-tight">
                <span>
                  <Tag tone="del">{LEFT_TAG}</Tag> <del>{l.text}</del>
                </span>
                <span className="sample-why">{LEFT_REASONS[l.reason](l.term)}</span>
                {l.restsOn.map((id) => {
                  const r = byId.get(id)
                  return r ? (
                    <span key={id} className="hint">
                      {ORIGINAL_FACT}: {labelOf(r)}
                    </span>
                  ) : null
                })}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function Job({ job, records }: { job: SampleJob; records: Rec[] }) {
  const { target, fit } = job
  const title = titleOf(target)
  // Standard wording such as "excellent communication skills" is never counted, so it is not shown either.
  const reqs = target.requirements.filter((r) => r.tier !== 'boilerplate')
  return (
    <section className="sample-job stack" aria-label={title}>
      <div className="stack-tight">
        <h2>{title}</h2>
        {target.location && <p className="hint">{target.location}</p>}
      </div>
      <section className="stack-tight" aria-label={VERDICT}>
        <p className="sample-verdict">{VERDICT_WORDS[fit.verdict]}</p>
        <p className="sample-reason">{fit.reason}</p>
      </section>
      <section className="stack-tight" aria-label={WHAT_JOB_ASKS}>
        <h3>{WHAT_JOB_ASKS}</h3>
        <ul className="plain-list sample-reqs">
          {reqs.map((r) => {
            const it = fit.items.find((i) => i.requirementId === r.id)
            return (
              <li key={r.id}>
                <span>{r.text}</span> {it && <Tag tone={resultTone(it.result)}>{RESULT_LABELS[it.result]}</Tag>}
                {it?.note && <p className="hint">{it.note}</p>}
              </li>
            )
          })}
        </ul>
      </section>
      {job.resume && <Resume resume={job.resume} records={records} />}
    </section>
  )
}

/**
 * A made-up person and two made-up jobs, for someone who wants to see what CareerOS does before adding anything.
 * It reads nothing from the store and writes nothing to it, and it never calls Claude.
 */
export function SampleScreen() {
  const sample = useMemo(() => buildSample(), [])
  const leave = (
    <Button variant="primary" onClick={() => navigate('#/start')}>
      {START_OWN}
    </Button>
  )
  return (
    <main className="page sample">
      <p>
        <Tag>{SAMPLE_LABEL}</Tag>
      </p>
      <h1>{SAMPLE_TITLE}</h1>
      <div className="stack">
        <Banner>{IS_SAMPLE}</Banner>
        <p className="lede">{HOW_MADE}</p>
        <div className="row-start">{leave}</div>
        {sample.jobs.map((j) => (
          <Job key={j.target.id} job={j} records={sample.records} />
        ))}
        <section className="stack-tight sample-job" aria-label={PROFILE}>
          <h2>{PROFILE}</h2>
          <p className="hint">{PROFILE_INTRO}</p>
          <ul className="plain-list sample-reqs">
            {sample.records.map((r) => (
              <li key={r.id}>
                <span className="hint">{KIND_LABEL[r.kind]}:</span> {labelOf(r)}
              </li>
            ))}
          </ul>
        </section>
        <div className="row-start">{leave}</div>
      </div>
    </main>
  )
}
