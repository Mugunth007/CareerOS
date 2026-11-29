import { describe, expect, it } from 'vitest'
import type { Rec } from '../model/types'
import { aRecord } from '../test/builders'
import { rolesThatFit, suggestionsFor } from './wordmap'

describe('the word map', () => {
  it('suggests new-field words for a teacher, as whole words, once each', () => {
    const s = suggestionsFor('Designed unit plans for 140 students')
    expect(s.map((x) => x.to)).toEqual(['learning units', 'learners'])
    expect(s[0]).toMatchObject({ from: 'unit plans', field: 'teaching' })
    expect(suggestionsFor('Restored a storefront')).toEqual([])
  })
  it('suggests civilian words for a veteran', () => {
    expect(
      suggestionsFor('Platoon sergeant for 32 soldiers, accountable for the property book').map((x) => x.to)
    ).toEqual(['team lead', 'staff', 'asset management'])
  })
})

describe('roles that fit', () => {
  const ach = (id: string, text: string, review: 'confirmed' | 'rejected' = 'confirmed'): Rec =>
    ({ ...aRecord('achievement', { id, text, numbers: [] }), prov: { sourceId: 's', quote: text, review } }) as Rec
  it('proposes roles from the facts behind them, most facts first', () => {
    const recs = [
      aRecord('position', { id: 'p1', organization: 'Lincoln High', title: 'English teacher' }),
      ach('a1', 'Designed unit plans for 140 students'),
      ach('a2', 'Rewrote the curriculum for year 10')
    ]
    const roles = rolesThatFit(recs)
    expect(roles[0]).toEqual({ title: 'Instructional designer', field: 'teaching', factIds: ['a1', 'a2'] })
    expect(roles.map((r) => r.title)).toContain('Corporate trainer')
    expect(roles.length).toBeLessThanOrEqual(4)
  })
  it('never counts a rejected fact', () => {
    expect(rolesThatFit([ach('a1', 'Designed unit plans for 140 students', 'rejected')])).toEqual([])
  })
})
