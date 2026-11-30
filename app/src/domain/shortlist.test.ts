// This week's shortlist (#303): the groups, the cap of three, tier order, closed jobs left out, and waiting jobs.
import { describe, expect, it } from 'vitest'
import type { Status, Target, Verdict } from '../model/types'
import { aTarget } from '../test/builders'
import { isEmpty, shortlist, type ShortlistInput } from './shortlist'

type V = ReturnType<ShortlistInput['verdictOf']>
const job = (id: string, tier: Target['tier'] = 1, status: Status = 'To apply') =>
  aTarget({ id, company: id, role: 'PM', tier, status })
const run = (jobs: [Target, Verdict | null | 'unknown', string?][]) => {
  const verdicts = new Map<string, V>(
    jobs.map(([t, v]) => [
      t.id,
      v === 'unknown' ? ({ verdict: null, unknown: { check: 'work' } } as V) : { verdict: v }
    ])
  )
  const fits = new Map(jobs.flatMap(([t, , at]) => (at ? [[t.id, { createdAt: at }] as const] : [])))
  return shortlist({ targets: jobs.map(([t]) => t), fits, verdictOf: (t) => verdicts.get(t.id)! })
}
const ids = (ts: Target[]) => ts.map((t) => t.id)

describe('shortlist', () => {
  it('sorts each job still to apply for into This week, Answer first and Skip these', () => {
    const s = run([
      [job('a'), 'apply', '2026-11-01'],
      [job('r'), 'apply-with-referral', '2026-11-01'],
      [job('q'), 'unknown'],
      [job('s'), 'skip', '2026-11-01'],
      [job('none'), null]
    ])
    expect(ids(s.thisWeek)).toEqual(['a', 'r'])
    expect(s.afterThat).toEqual([])
    expect(ids(s.answerFirst)).toEqual(['q'])
    expect(ids(s.skip)).toEqual(['s'])
    expect(isEmpty(s)).toBe(false)
  })

  it('puts at most three in This week, and the rest in After that', () => {
    const s = run(['a', 'b', 'c', 'd', 'e'].map((id): [Target, Verdict, string] => [job(id), 'apply', '2026-11-01']))
    expect(s.thisWeek).toHaveLength(3)
    expect(ids(s.afterThat)).toEqual(['d', 'e'])
  })

  it('orders by tier, lowest first, then the newest fit read', () => {
    const s = run([
      [job('t3', 3), 'apply', '2026-11-20'],
      [job('t1-old', 1), 'apply', '2026-11-01'],
      [job('t2', 2), 'apply-with-referral', '2026-11-25'],
      [job('t1-new', 1), 'apply', '2026-11-10']
    ])
    expect(ids(s.thisWeek)).toEqual(['t1-new', 't1-old', 't2'])
    expect(ids(s.afterThat)).toEqual(['t3'])
  })

  it('leaves out jobs past To apply, and closed ones', () => {
    const s = run(
      (['Applied', 'Interviewing', 'Offer', 'Rejected', 'Withdrawn', 'Skipped', 'Accepted'] as Status[]).map(
        (st, i): [Target, Verdict, string] => [job(`j${i}`, 1, st), 'apply', '2026-11-01']
      )
    )
    expect(isEmpty(s)).toBe(true)
  })

  it('a job waiting on a deal-breaker question goes in Answer first, never This week', () => {
    const s = run([
      [job('wait', 1), 'unknown', '2026-11-25'],
      [job('go', 2), 'apply', '2026-11-01']
    ])
    expect(ids(s.answerFirst)).toEqual(['wait'])
    expect(ids(s.thisWeek)).toEqual(['go'])
  })

  it('is empty with nothing read yet', () => {
    expect(isEmpty(run([[job('a'), null]]))).toBe(true)
    expect(isEmpty(run([]))).toBe(true)
  })
})
