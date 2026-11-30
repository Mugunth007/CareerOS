// The Skill map, by code (docs/specs/skills.md): skills from facts, the facts behind each, the jobs that ask for them,
// and the two groups.
import { describe, expect, it } from 'vitest'
import type { FitRead, Target } from '../model/types'
import { AT, aRecord, aTarget } from '../test/builders'
import { skillMap } from './skillMap'

const job = (id: string, reqs: [string, string][], addedAt = `${AT}${id}`): Target =>
  aTarget({
    id,
    company: id.toUpperCase(),
    addedAt,
    requirements: reqs.map(([rid, text]) => ({ id: rid, text, tier: 'core', quote: 'q' }))
  })
const fit = (targetId: string, items: [string, FitRead['items'][number]['result'], string[]][]): FitRead => ({
  id: `fit_${targetId}`,
  targetId,
  createdAt: AT,
  items: items.map(([requirementId, result, recordIds]) => ({ requirementId, result, recordIds, note: 'n' })),
  gaps: [],
  verdict: 'apply',
  reason: 'r'
})

const sql = aRecord('skill', { id: 'sk_sql', name: 'SQL' })
const k8s = aRecord('skill', { id: 'sk_k8s', name: 'Kubernetes', aliases: ['K8s'] })
const figma = aRecord('skill', { id: 'sk_figma', name: 'Figma' })
const gone = aRecord('skill', { id: 'sk_gone', name: 'Cobol', review: 'rejected' })
const dash = aRecord('achievement', { id: 'ach_dash', text: 'Built SQL dashboards for the sales team.' })
const cluster = aRecord('achievement', { id: 'ach_k8s', text: 'Moved 40 services onto K8s clusters' })
const nope = aRecord('achievement', { id: 'ach_no', text: 'Taught SQL to new hires', review: 'rejected' })
const mysql = aRecord('achievement', { id: 'ach_mysql', text: 'Tuned MySQL queries' })
const RECORDS = [sql, k8s, figma, gone, dash, cluster, nope, mysql]

describe('the skill map', () => {
  it('gives each skill the facts behind it: the skill, and achievements whose words name it or another spelling', () => {
    const view = skillMap({ records: RECORDS, targets: [], fits: new Map() })
    expect(view.asked).toEqual([])
    expect(view.notAsked).toEqual([
      { id: 'sk_figma', name: 'Figma', factIds: ['sk_figma'], targetIds: [] },
      { id: 'sk_k8s', name: 'Kubernetes', factIds: ['sk_k8s', 'ach_k8s'], targetIds: [] },
      // A rejected achievement is left out, and "MySQL" is not "SQL": the words must match whole.
      { id: 'sk_sql', name: 'SQL', factIds: ['sk_sql', 'ach_dash'], targetIds: [] }
    ])
  })

  it('leaves out a rejected skill, even when a job met a requirement with it', () => {
    const a = job('a', [['a1', 'Cobol']])
    const view = skillMap({
      records: RECORDS,
      targets: [a],
      fits: new Map([['a', fit('a', [['a1', 'met', ['sk_gone']]])]])
    })
    expect([...view.asked, ...view.notAsked].map((s) => s.name)).not.toContain('Cobol')
  })

  it('groups skills a read met a requirement with, most jobs first, in the order the jobs were saved', () => {
    const a = job(
      'a',
      [
        ['a1', 'Strong SQL'],
        ['a2', 'Kubernetes in production']
      ],
      '2026-11-02'
    )
    const b = job('b', [['b1', 'Reporting with SQL']], '2026-11-01')
    const c = job('c', [['c1', 'Data analysis']], '2026-11-03')
    const fits = new Map([
      // The skill itself is cited.
      [
        'a',
        fit('a', [
          ['a1', 'met', ['sk_sql']],
          ['a2', 'met', ['ach_k8s']]
        ])
      ],
      // An achievement that names it is cited, and the requirement names it too.
      ['b', fit('b', [['b1', 'met', ['ach_dash']]])],
      // An achievement that names SQL met a requirement that doesn't: not counted for SQL.
      ['c', fit('c', [['c1', 'met', ['ach_dash']]])]
    ])
    const view = skillMap({ records: RECORDS, targets: [a, b, c], fits })
    expect(view.asked.map((s) => [s.name, s.targetIds])).toEqual([
      ['SQL', ['b', 'a']],
      ['Kubernetes', ['a']]
    ])
    expect(view.notAsked.map((s) => s.name)).toEqual(['Figma'])
  })

  it('counts only a requirement the read met, not one it found partly, in another setting, or new', () => {
    const a = job('a', [
      ['a1', 'SQL'],
      ['a2', 'Figma'],
      ['a3', 'Kubernetes']
    ])
    const fits = new Map([
      [
        'a',
        fit('a', [
          ['a1', 'partly', ['sk_sql']],
          ['a2', 'transferable', ['sk_figma']],
          ['a3', 'new', []]
        ])
      ]
    ])
    expect(skillMap({ records: RECORDS, targets: [a], fits }).asked).toEqual([])
  })
})
