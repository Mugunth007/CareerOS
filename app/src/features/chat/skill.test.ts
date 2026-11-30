// The Skill coach's rules, by code (docs/specs/chat.md): gap kinds, gaps across jobs, plans' search steps, and the
// fixed phrases that ask what to learn.
import { describe, expect, it } from 'vitest'
import type { FitRead, Target } from '../../model/types'
import { AT, aRecord, aTarget } from '../../test/builders'
import { asksAboutLearning, gapKind, gapsAcross, meanwhileSteps, planSteps } from './skill'

describe('gap kinds', () => {
  it('is related work when a read named a fact for it, whatever its words', () => {
    expect(gapKind('5 or more years of Kubernetes', 'rec_1')).toBe('related')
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
      expect(gapKind(t, undefined), t).toBe('role')
  })
  it('is learnable in weeks when it asks for familiarity, or names a tool in a few words', () => {
    for (const t of ['Kubernetes in production', 'Terraform', 'Familiarity with design systems', 'SQL'])
      expect(gapKind(t, undefined), t).toBe('learnable')
  })
  it('says the kind is not known rather than guess', () => {
    for (const t of ['Experience shipping payments or billing software', 'Strong written communication'])
      expect(gapKind(t, undefined), t).toBe('unknown')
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
})

describe('a plan’s steps', () => {
  it('names the jobs that ask for the gap, and has fixed steps with no course or link', () => {
    const steps = planSteps('Terraform', ['Acme', 'Globex', 'Acme'])
    expect(steps[0]).toBe('Read how Acme and Globex describe Terraform, and write down the tasks it covers.')
    expect(steps.join(' ')).not.toMatch(/https?:|course|provider/i)
  })
  it('keeps a fixed search step of each kind when no job fits', () => {
    expect(meanwhileSteps([aTarget({ status: 'Rejected' })])).toEqual([
      'ask two or three people who they know at a company on your list.',
      'look at one new job and decide whether to apply.',
      'follow up on any application with no reply after a week.'
    ])
  })
})

describe('asking what to learn', () => {
  it('matches only fixed phrases', () => {
    for (const t of [
      'What should I learn first?',
      'what do i study next',
      'Can you make a learning plan?',
      'my skill gaps'
    ])
      expect(asksAboutLearning(t), t).toBe(true)
    for (const t of ['I learned a lot at Acme', 'Should I apply?', 'What should I wear to the interview?'])
      expect(asksAboutLearning(t), t).toBe(false)
  })
})
