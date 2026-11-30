import { describe, expect, it } from 'vitest'
import type { CareerBreak, Rec } from '../model/types'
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

describe('things a reader may ask about, from the dates of the roles', () => {
  it('a job held under a year, counting its first and last month; never a role going on now', () => {
    expect(recruiterFlags([role('a', '2024-01', '2024-09'), role('b', '2024-10', 'present')], [], TODAY)).toEqual([
      { key: 'short:a', kind: 'short', ids: ['a'], months: 9 }
    ])
  })

  it('overlapping dates of two months or more, but not a one-month hand-over', () => {
    const f = recruiterFlags([role('a', '2020-01', '2022-06'), role('b', '2022-03', 'present')], [], TODAY)
    expect(f).toEqual([{ key: 'overlap:a+b', kind: 'overlap', ids: ['a', 'b'], months: 4 }])
    expect(recruiterFlags([role('a', '2020-01', '2022-06'), role('b', '2022-06', 'present')], [], TODAY)).toEqual([])
  })

  it('a gap of more than six months between roles, and since the last one ended', () => {
    expect(recruiterFlags([role('a', '2018-01', '2020-03'), role('b', '2020-11', '2025-12')], [], TODAY)).toEqual([
      { key: 'gap:a+b', kind: 'gap', ids: ['a', 'b'], months: 7 },
      { key: 'since:b', kind: 'gap', ids: ['b'], months: 11 }
    ])
    expect(recruiterFlags([role('a', '2018-01', '2020-03'), role('b', '2020-10', 'present')], [], TODAY)).toEqual([])
  })

  it('reads a year alone the kindest way, and leaves rejected and undated roles out', () => {
    // 2019–2020 then 2021–2023: no gap, no overlap and no short job can be read from years alone.
    expect(
      recruiterFlags([role('a', '2019', '2020'), role('b', '2021', '2023'), role('c', '2024', 'present')], [], TODAY)
    ).toEqual([])
    expect(
      recruiterFlags([role('a', '2024-01', '2024-03', 'rejected'), role('b', '2020-01', 'present')], [], TODAY)
    ).toEqual([])
    expect(recruiterFlags([{ ...role('a', '', ''), start: undefined, end: undefined } as Rec], [], TODAY)).toEqual([])
  })

  describe('with the career breaks the person recorded', () => {
    const brk = (id: string, start: string, end?: string): CareerBreak => ({
      id,
      start,
      ...(end ? { end } : {}),
      label: 'caring',
      reason: 'My mother was ill after her operation',
      addedAt: '',
      updatedAt: ''
    })
    // Off from Apr 2019 to Feb 2021: 23 months between the roles.
    const roles = [role('a', '2017-01', '2019-03'), role('b', '2021-03', 'present')]

    it('a gap a break fully covers is a quiet break row, not a gap', () => {
      expect(recruiterFlags(roles, [brk('k', '2019-03', '2021-06')], TODAY)).toEqual([
        {
          key: 'break:k',
          kind: 'break',
          ids: ['a', 'b'],
          months: 23,
          brk: { label: 'caring', start: '2019-03', end: '2021-06' }
        }
      ])
      // A year alone is read the kindest way; an end left open is read as going on now.
      expect(recruiterFlags(roles, [brk('k', '2019', '2021')], TODAY).map((f) => f.kind)).toEqual(['break'])
      expect(recruiterFlags([role('a', '2017-01', '2025-01')], [brk('k', '2025-02')], TODAY)).toEqual([
        { key: 'break:k', kind: 'break', ids: ['a'], months: 22, brk: { label: 'caring', start: '2025-02' } }
      ])
    })

    it('a gap a break partly covers shows only the months left, and only when those are still over six', () => {
      // Covered Apr 2019 to Dec 2019: Jan 2020 to Feb 2021 is 14 months left.
      expect(recruiterFlags(roles, [brk('k', '2019-04', '2019-12')], TODAY)).toEqual([
        { key: 'gap:a+b', kind: 'gap', ids: ['a', 'b'], months: 14 },
        {
          key: 'break:k',
          kind: 'break',
          ids: ['a', 'b'],
          months: 9,
          brk: { label: 'caring', start: '2019-04', end: '2019-12' }
        }
      ])
      // Covered all but Jan and Feb 2021: two months left is no longer a gap to ask about.
      expect(recruiterFlags(roles, [brk('k', '2019-04', '2020-12')], TODAY).map((f) => f.kind)).toEqual(['break'])
    })

    it('a gap no break touches is unchanged, and a break outside any gap adds nothing', () => {
      expect(recruiterFlags(roles, [brk('k', '2010-01', '2012-01')], TODAY)).toEqual([
        { key: 'gap:a+b', kind: 'gap', ids: ['a', 'b'], months: 23 }
      ])
      expect(recruiterFlags([role('a', '2017-01', 'present')], [brk('k', '2019-01', '2019-12')], TODAY)).toEqual([])
    })

    it('never puts the break’s private reason in what it returns', () => {
      const out = JSON.stringify(
        recruiterFlags(roles, [brk('k', '2019-03', '2021-06'), brk('m', '2019-04', '2019-12')], TODAY)
      )
      expect(out).toContain('break:k')
      expect(out).not.toContain('mother')
      expect(out).not.toContain('reason')
    })
  })
})
