import { describe, expect, it } from 'vitest'
import type { Rec } from '../../model/types'
import { recruiterFlags } from './flags'

const TODAY = new Date('2026-11-28T12:00:00')
const role = (id: string, start: string, end: string, review: Rec['prov']['review'] = 'confirmed'): Rec => ({
  id,
  kind: 'position',
  organization: 'Org',
  title: id,
  start,
  end,
  prov: { sourceId: 's', quote: 'q', review },
  updatedAt: ''
})

describe('flags a recruiter will see, from the dates of the roles', () => {
  it('a job held under a year, counting its first and last month; never a role going on now', () => {
    expect(recruiterFlags([role('a', '2024-01', '2024-09'), role('b', '2024-10', 'present')], TODAY)).toEqual([
      { key: 'short:a', kind: 'short', ids: ['a'], months: 9 }
    ])
  })

  it('overlapping dates of two months or more, but not a one-month hand-over', () => {
    const f = recruiterFlags([role('a', '2020-01', '2022-06'), role('b', '2022-03', 'present')], TODAY)
    expect(f).toEqual([{ key: 'overlap:a+b', kind: 'overlap', ids: ['a', 'b'], months: 4 }])
    expect(recruiterFlags([role('a', '2020-01', '2022-06'), role('b', '2022-06', 'present')], TODAY)).toEqual([])
  })

  it('a gap of more than six months between roles, and since the last one ended', () => {
    expect(recruiterFlags([role('a', '2018-01', '2020-03'), role('b', '2020-11', '2025-12')], TODAY)).toEqual([
      { key: 'gap:a+b', kind: 'gap', ids: ['a', 'b'], months: 7 },
      { key: 'since:b', kind: 'gap', ids: ['b'], months: 11 }
    ])
    expect(recruiterFlags([role('a', '2018-01', '2020-03'), role('b', '2020-10', 'present')], TODAY)).toEqual([])
  })

  it('reads a year alone the kindest way, and leaves rejected and undated roles out', () => {
    // 2019–2020 then 2021–2023: no gap, no overlap and no short job can be read from years alone.
    expect(
      recruiterFlags([role('a', '2019', '2020'), role('b', '2021', '2023'), role('c', '2024', 'present')], TODAY)
    ).toEqual([])
    expect(
      recruiterFlags([role('a', '2024-01', '2024-03', 'rejected'), role('b', '2020-01', 'present')], TODAY)
    ).toEqual([])
    expect(recruiterFlags([{ ...role('a', '', ''), start: undefined, end: undefined } as Rec], TODAY)).toEqual([])
  })
})
