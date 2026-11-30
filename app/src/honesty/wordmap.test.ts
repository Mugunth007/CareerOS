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
      expect.arrayContaining(['performance reviews', 'logistics department', 'section supervisor', 'job specialty'])
    )
    expect(suggestionsFor('1SG of a 120-soldier company').map((x) => x.to)).toContain('operations manager')
    expect(suggestionsFor('SSG, squad of 9').map((x) => x.to)).toContain('team lead')
    expect(suggestionsFor('Staff Sergeant, squad of 9').map((x) => x.to)).toContain('team lead')
    expect(suggestionsFor('Graded 150 essays a week').map((x) => x.to)).toEqual(['feedback on learner work'])
    expect(suggestionsFor('Built rubrics for year 9').map((x) => x.to)).toEqual(['assessment design'])
    expect(suggestionsFor('Cared for 6 patients a shift')).toEqual([])
    expect(suggestionsFor('Epic super-user for the go-live; built order sets').map((x) => x.to)).toEqual([
      'Epic (electronic health records)',
      'system champion',
      'system implementation support',
      'order sets (clinical decision support)'
    ])
  })
  it('teacher re-review (#441): the new teaching phrases, and "Google Classroom" is a tool, not a classroom', () => {
    const to = (t: string) => suggestionsFor(t).map((x) => x.to)
    expect(to('Ran our professional learning community')).toEqual(['peer learning group'])
    expect(to('Department head for English')).toEqual(['team leadership'])
    expect(to('Sat on the curriculum committee')).toEqual(['cross-team collaboration'])
    expect(to('Built a year-long scope and sequence')).toEqual(['learning program design'])
    expect(to('Analysed student data each term')).toEqual(['learning data analysis'])
    expect(to('Coached colleagues on new tools')).toEqual(['coaching and onboarding'])
    expect(to('Set work in Google Classroom')).toEqual(['learning management system'])
    expect(to('Showed marked improvement in reading')).toEqual([])
    expect(to('Replaced the PLC on line 3')).toEqual([])
  })
})

describe('roles that fit', () => {
  const ach = (id: string, text: string, review: 'confirmed' | 'rejected' = 'confirmed'): Rec =>
    ({ ...aRecord('achievement', { id, text, numbers: [] }), prov: { sourceId: 's', quote: text, review } }) as Rec
  it('proposes roles from the facts behind them, most facts first', () => {
    const recs = [
      aRecord('position', { id: 'p1', organization: 'Lincoln High', title: 'English teacher' }),
      ach('a1', 'Designed unit plans for 140 students'),
      ach('a2', 'Built the scope and sequence for year 10')
    ]
    const roles = rolesThatFit(recs)
    expect(roles[0]).toEqual({ title: 'Instructional designer', field: 'teaching', factIds: ['a1', 'a2'] })
    expect(roles.map((r) => r.title)).toContain('Corporate trainer')
    expect(roles.length).toBeLessThanOrEqual(4)
  })
  it('a nurse informatics path names the informatics nurse role, and charting in Epic alone names none (#441)', () => {
    const roles = rolesThatFit([ach('a1', 'Epic super-user for the unit go-live')])
    expect(roles.map((r) => r.title)).toContain('Nurse informaticist')
    expect(rolesThatFit([ach('a2', 'Charted in Epic for 30 ICU beds')])).toEqual([])
    expect(rolesThatFit([ach('a3', 'Ran monthly chart audits')])).toEqual([])
  })
  it('one teaching word no longer gives Instructional designer (#441)', () => {
    const titles = rolesThatFit([ach('t1', 'Built rubrics for year 9')]).map((r) => r.title)
    expect(titles).not.toContain('Instructional designer')
    expect(titles).toContain('Curriculum developer')
  })
  it('a senior NCO is pointed at manager-level roles, still only from the facts (#441)', () => {
    const roles = rolesThatFit([
      aRecord('position', { id: 'p1', organization: 'US Army', title: 'Platoon Sergeant' }),
      ach('a1', 'Kept the property book for $4.2M of equipment')
    ])
    expect(roles.map((r) => r.title)).toEqual(expect.arrayContaining(['Operations manager', 'Supply chain manager']))
  })
  it('never counts a rejected fact', () => {
    expect(rolesThatFit([ach('a1', 'Designed unit plans for 140 students', 'rejected')])).toEqual([])
  })
})
