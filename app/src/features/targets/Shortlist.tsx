import type { Shortlist as List } from '../../domain/shortlist'
import { isEmpty } from '../../domain/shortlist'
import { titleOf } from '../../domain/targets'
import type { Target } from '../../model/types'
import { Aside } from '../../ui'
import { SHORTLIST, SHORTLIST_EMPTY, SHORTLIST_GROUPS, SHORTLIST_NOTE, SKIP_LINE } from '../messages'
import { nextStep as nextStepLine } from './copy'

const GROUPS = ['thisWeek', 'afterThat', 'answerFirst', 'skip'] as const
const jobHref = (t: Target) => `#/targets/${encodeURIComponent(t.id)}`

/**
 * This week's shortlist (PRD 6.8, #303), at the top of Jobs: the jobs still to apply for, in groups with no score.
 * Each links to its page and shows its one next step. With nothing read yet, a fixed line says where it comes from.
 */
export function Shortlist({ list, stepOf }: { list: List; stepOf: (t: Target) => string }) {
  return (
    <section className="jobs-shortlist" aria-labelledby="jobs-shortlist-head">
      <h2 id="jobs-shortlist-head">{SHORTLIST}</h2>
      {isEmpty(list) ? (
        <p className="hint">{SHORTLIST_EMPTY}</p>
      ) : (
        <>
          {GROUPS.map((g) => {
            const jobs = list[g]
            if (!jobs.length) return null
            return (
              <div key={g} className="jobs-shortlist-group">
                <h3>{SHORTLIST_GROUPS[g]}</h3>
                {g === 'skip' && <Aside>{SKIP_LINE}</Aside>}
                <ul aria-label={SHORTLIST_GROUPS[g]}>
                  {jobs.map((t) => (
                    <li key={t.id}>
                      <a href={jobHref(t)}>{titleOf(t)}</a>
                      <span className="hint">{nextStepLine(stepOf(t))}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          <p className="hint">{SHORTLIST_NOTE}</p>
        </>
      )}
    </section>
  )
}
