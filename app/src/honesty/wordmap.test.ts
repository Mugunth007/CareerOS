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
    ).toEqual(['operations supervisor', 'staff', 'asset management'])
  })
  it('field review (#441): ranks keep their scale, grading is feedback, patients stay patients, acronyms have words', () => {
    expect(suggestionsFor('First Sergeant of a 120-soldier company').map((x) => x.to)).toContain('operations manager')
    expect(suggestionsFor('Squad leader for 9 soldiers').map((x) => x.to)).toContain('team lead')
    expect(suggestionsFor('Wrote NCOERs as BN S4 NCOIC; MOS 92Y').map((x) => x.to)).toEqual(
      expect.arrayContaining(['performance coaching', 'logistics department', 'job specialty'])
    )
    expect(suggestionsFor('Graded 150 essays a week').map((x) => x.to)).toEqual(['feedback on learner work'])
    expect(suggestionsFor('Built rubrics for year 9').map((x) => x.to)).toEqual(['assessment design'])
    expect(suggestionsFor('Cared for 6 patients a shift')).toEqual([])
    expect(suggestionsFor('Epic super-user for the go-live; built order sets').map((x) => x.to)).toEqual([
      'electronic health records',
      'system champion',
      'system implementation support',
      'clinical decision support content'
    ])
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
  it('a nurse informatics path names the informatics nurse role (#441)', () => {
    const roles = rolesThatFit([ach('a1', 'Epic super-user for the unit go-live')])
    expect(roles.map((r) => r.title)).toContain('Nurse informaticist')
  })
  it('a senior NCO is pointed at manager-level roles, still only from the facts (#441)', () => {
    const roles = rolesThatFit([
      aRecord('position', { id: 'p1', organization: 'US Army', title: 'Platoon Sergeant' }),
      ach('a1', 'Kept the property book for $4.2M of equipment')
    ])
    expect(roles.map((r) => r.title)).toEqual(expect.arrayContaining(['Operations manager', 'Logistics manager']))
  })
  it('never counts a rejected fact', () => {
    expect(rolesThatFit([ach('a1', 'Designed unit plans for 140 students', 'rejected')])).toEqual([])
  })
})
