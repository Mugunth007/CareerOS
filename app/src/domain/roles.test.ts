import { describe, expect, it } from 'vitest'
import { rolesThatFit } from '../honesty/wordmap'
import { aRecord } from '../test/builders'
import { suggestRoles } from './roles'

const role = (id: string, title: string, start: string, end?: string, more: Record<string, unknown> = {}) =>
  aRecord('position', { id, organization: 'Acme', title, start, ...(end ? { end } : {}), ...more })
const ach = (id: string, text: string, review: 'confirmed' | 'rejected' = 'confirmed') =>
  aRecord('achievement', { id, text, numbers: [], review })
const suggest = (recs: Parameters<typeof rolesThatFit>[0]) => suggestRoles(recs, rolesThatFit(recs))

describe('suggestRoles (#299)', () => {
  it('gives the word map’s titles, each with its facts, when the facts point at any', () => {
    const recs = [
      role('p1', 'English teacher', '2015'),
      ach('a1', 'Designed unit plans for 140 students'),
      ach('a2', 'Built the scope and sequence for year 10')
    ]
    const roles = suggest(recs)
    expect(roles[0]).toEqual({ title: 'Instructional designer', factIds: ['a1', 'a2'], from: 'word-map' })
    expect(roles.map((r) => r.title)).not.toContain('English teacher')
    expect(roles.length).toBeLessThanOrEqual(4)
  })

  it('falls back to the person’s own titles, newest first, with plain-words titles, without repeats', () => {
    const recs = [
      role('p1', 'Product manager', '2016', '2019'),
      role('p2', 'Senior product manager', '2019', 'present', { plainTitle: 'Head of product for payments' }),
      role('p3', 'Product  Manager', '2012', '2016'),
      role('p4', 'Analyst', '2010', '2012')
    ]
    expect(suggest(recs)).toEqual([
      { title: 'Senior product manager', factIds: ['p2'], from: 'own' },
      { title: 'Head of product for payments', factIds: ['p2'], from: 'own' },
      { title: 'Product manager', factIds: ['p1', 'p3'], from: 'own' },
      { title: 'Analyst', factIds: ['p4'], from: 'own' }
    ])
  })

  it('never counts a rejected fact', () => {
    // A rejected achievement points at no word-map role, so the own titles are used, and a rejected role is left out.
    const recs = [
      ach('a1', 'Designed unit plans for 140 students', 'rejected'),
      role('p1', 'Teacher', '2015', 'present', { review: 'rejected' }),
      role('p2', 'Tutor', '2012', '2015')
    ]
    expect(suggest(recs)).toEqual([{ title: 'Tutor', factIds: ['p2'], from: 'own' }])
    expect(suggest([role('p1', 'Teacher', '2015', undefined, { review: 'rejected' })])).toEqual([])
  })

  it('gives nothing with no roles and no word-map match', () => {
    expect(suggest([ach('a1', 'Restored a storefront')])).toEqual([])
  })
})
