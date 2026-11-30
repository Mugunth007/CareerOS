// Gaps across jobs, by code (docs/specs/skills.md): gap kinds, the gaps across every saved job's latest fit read, and
// their order, the person's direction last.
import { describe, expect, it } from 'vitest'
import { properTerms, wordsOf } from '../honesty/checks'
import type { Direction, EligibilityAnswer, FitRead, Id, Rec, Target } from '../model/types'
import { AT, aRecord, aTarget } from '../test/builders'
import { gapKind, gapsAcross as across, rethinkTargets } from './gaps'

const READ = { wordsOf, properTerms }
const gapsAcross = (
  targets: Target[],
  fits: Map<Id, FitRead>,
  records: Rec[],
  answers: EligibilityAnswer[],
  direction?: Direction
) => across({ targets, fits, records, answers, direction, read: READ })

describe('gap kinds', () => {
  it('is related work when a read named a fact for it, whatever its words', () => {
    expect(gapKind('5 or more years of Kubernetes', 'rec_1', READ)).toBe('related')
  })
  it('needs a role to get when it asks for time in a role, a track record, leading people or a clearance', () => {
    for (const t of [
      '5+ years in product management',
      '3-5 years building data pipelines',
      'Proven track record of shipping',
      'Experience managing a team of engineers',
      'People management',
      'Led cross-functional teams',
      'Active security clearance'
    ])
      expect(gapKind(t, undefined, READ), t).toBe('role')
  })
  it('is learnable in weeks when it asks for familiarity, or names a tool in a few words', () => {
    for (const t of ['Kubernetes in production', 'Terraform', 'Familiarity with design systems', 'SQL'])
      expect(gapKind(t, undefined, READ), t).toBe('learnable')
  })
  it('says the kind is not known rather than guess', () => {
    for (const t of ['Experience shipping payments or billing software', 'Strong written communication'])
      expect(gapKind(t, undefined, READ), t).toBe('unknown')
  })
})

describe('gaps across jobs', () => {
  const job = (id: string, reqs: [string, string, Target['requirements'][number]['tier']][]): Target =>
    aTarget({
      id,
      addedAt: `${AT}${id}`,
      requirements: reqs.map(([rid, text, tier]) => ({ id: rid, text, tier, quote: 'q' }))
    })
  const fit = (targetId: string, items: [string, FitRead['items'][number]['result'], string[]?][]): FitRead => ({
    id: `fit_${targetId}`,
    targetId,
    createdAt: AT,
    items: items.map(([requirementId, result, recordIds = []]) => ({ requirementId, result, recordIds, note: 'n' })),
    gaps: [],
    verdict: 'apply',
    reason: 'r'
  })

  it('is the same gap when the words match but for case, punctuation and spacing; a must-have counts once per job', () => {
    const a = job('a', [
      ['a1', 'Terraform.', 'core'],
      ['a2', 'terraform', 'listed']
    ])
    const b = job('b', [['b1', 'TERRAFORM', 'listed']])
    const view = gapsAcross(
      [a, b],
      new Map([
        [
          'a',
          fit('a', [
            ['a1', 'new'],
            ['a2', 'new']
          ])
        ],
        ['b', fit('b', [['b1', 'partly']])]
      ]),
      [],
      []
    )
    expect(view.gaps).toMatchObject([{ key: 'terraform', must: 1, nice: 1, targetIds: ['a', 'b'] }])
  })

  it('leaves out standard wording, met asks, must-haves only the person can say, and must-haves they said yes to', () => {
    const a = job('a', [
      ['a1', 'Excellent communication', 'boilerplate'],
      ['a2', 'Python', 'core'],
      ['a3', 'Willing to relocate to Berlin', 'gate'],
      ['a4', 'Valid nursing licence', 'gate'],
      ['a5', 'Go', 'core']
    ])
    const view = gapsAcross(
      [a],
      new Map([
        [
          'a',
          fit('a', [
            ['a1', 'new'],
            ['a2', 'met'],
            ['a3', 'new'],
            ['a4', 'new'],
            ['a5', 'transferable']
          ])
        ]
      ]),
      [],
      [{ key: 'licence:valid nursing licence', kind: 'licence', asked: 'x', answer: 'yes', updatedAt: AT }]
    )
    expect(view).toEqual({ gaps: [], jobs: 1, read: 1 })
  })

  it('finds related work from a read that met it in another setting, through the fact the bridge link uses', () => {
    const work = aRecord('achievement', { id: 'rec_w', text: 'Ran services on containers', numbers: [] })
    const a = job('a', [['a1', 'Kubernetes in production', 'core']])
    const b = job('b', [['b1', 'Kubernetes in production', 'core']])
    const view = gapsAcross(
      [a, b],
      new Map([
        ['a', fit('a', [['a1', 'transferable', ['rec_w']]])],
        ['b', fit('b', [['b1', 'new']])]
      ]),
      [work],
      []
    )
    expect(view.gaps).toMatchObject([{ kind: 'related', relatedId: 'rec_w', must: 1, targetIds: ['b'] }])
  })

  it('leaves out a degree for the job where the person said their experience is accepted in its place (#295)', () => {
    const deg = "Bachelor's degree in business"
    const a = job('a', [['a1', deg, 'core']])
    const b = job('b', [['b1', deg, 'core']])
    const fits = new Map([
      ['a', fit('a', [['a1', 'new']])],
      ['b', fit('b', [['b1', 'new']])]
    ])
    const said = (answer: 'yes' | 'no' | 'not-sure') => [
      { key: `degree:bachelor's degree in business@a`, kind: 'degree' as const, asked: deg, answer, updatedAt: AT }
    ]
    expect(gapsAcross([a, b], fits, [], said('yes')).gaps).toMatchObject([{ must: 1, targetIds: ['b'] }])
    expect(gapsAcross([a, b], fits, [], said('no')).gaps).toMatchObject([{ must: 2, targetIds: ['a', 'b'] }])
    expect(gapsAcross([a, b], fits, [], said('not-sure')).gaps).toMatchObject([{ must: 2 }])
  })

  it('among equal counts, puts gaps from jobs whose role shares a word with the role wanted first (PRD 10)', () => {
    const a = { ...job('a', [['a1', 'Terraform', 'core']]), role: 'Data Engineer' }
    const b = { ...job('b', [['b1', 'Airflow', 'core']]), role: 'Platform Engineer' }
    const c = { ...job('c', [['c1', 'Ansible', 'core']]), role: 'Product Designer' }
    const fits = new Map([
      ['a', fit('a', [['a1', 'new']])],
      ['b', fit('b', [['b1', 'new']])],
      ['c', fit('c', [['c1', 'new']])]
    ])
    const want = (wants: string): Direction => ({ wants, limits: '', skipped: false })
    const order = (d?: Direction) => gapsAcross([a, b, c], fits, [], [], d).gaps.map((g) => g.text)
    // With no direction, or one that shares no word, equal counts go by words.
    expect(order()).toEqual(['Airflow', 'Ansible', 'Terraform'])
    expect(order(want('Chef'))).toEqual(['Airflow', 'Ansible', 'Terraform'])
    expect(order(want('Product designer roles'))).toEqual(['Ansible', 'Airflow', 'Terraform'])
    expect(order(want('engineer'))).toEqual(['Airflow', 'Terraform', 'Ansible'])
    // Counts still come first: a gap more jobs ask for leads whatever the direction.
    const d = { ...job('d', [['d1', 'Terraform', 'core']]), role: 'SRE' }
    const more = gapsAcross(
      [a, b, c, d],
      new Map([...fits, ['d', fit('d', [['d1', 'new']])]]),
      [],
      [],
      want('designer')
    )
    expect(more.gaps.map((g) => g.text)).toEqual(['Terraform', 'Ansible', 'Airflow'])
  })

  it('says to rethink the targets when a must-have that needs a role is asked for by most of the jobs read', () => {
    const lead = 'Experience managing a team of engineers'
    const a = job('a', [['a1', lead, 'core']])
    const b = job('b', [['b1', lead, 'core']])
    const view = gapsAcross(
      [a, b],
      new Map([
        ['a', fit('a', [['a1', 'new']])],
        ['b', fit('b', [['b1', 'new']])]
      ]),
      [],
      []
    )
    expect(rethinkTargets(view.gaps[0], view.read)).toBe(true)
    expect(rethinkTargets(view.gaps[0], 4)).toBe(false)
  })
})
