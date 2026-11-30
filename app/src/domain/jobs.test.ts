import { describe, expect, it } from 'vitest'
import { getFitRead, getJob } from './jobs'
import type { FitRead } from '../model/types'
import { AT, aRecord, aTarget } from '../test/builders'

const target = aTarget({
  requirements: [
    { id: 'r1', text: 'SQL', tier: 'core', quote: 'SQL' },
    { id: 'r2', text: 'Must hold a US work permit', tier: 'gate', quote: 'Must hold a US work permit' }
  ]
})
const fit: FitRead = {
  id: 'f1',
  targetId: target.id,
  items: [
    { requirementId: 'r1', result: 'met', recordIds: ['k1', 'k2'], note: 'Shown' },
    { requirementId: 'r2', result: 'met', recordIds: [], note: 'You said you can meet this.' }
  ],
  gaps: [],
  verdict: 'apply',
  reason: 'Fits',
  baseVerdict: 'apply-with-referral',
  baseReason: 'Fits, with a way in',
  createdAt: AT
}
const records = [
  aRecord('skill', { id: 'k1', name: 'SQL' }),
  aRecord('skill', { id: 'k2', name: 'X', review: 'rejected' })
]

describe('getFitRead', () => {
  it('gives the read as it was, before the answers: a gate with no fact stays new, and no notes', () => {
    expect(getFitRead({ targetId: target.id, targets: [target], fits: new Map([[target.id, fit]]), records })).toEqual({
      targetId: target.id,
      createdAt: AT,
      verdict: 'apply-with-referral',
      reason: 'Fits, with a way in',
      items: [
        { requirementId: 'r1', result: 'met', recordIds: ['k1'] },
        { requirementId: 'r2', result: 'new', recordIds: [] }
      ],
      gaps: []
    })
  })
  it('is null with no read', () =>
    expect(getFitRead({ targetId: target.id, targets: [target], fits: new Map(), records })).toBeNull())
})

describe('getJob', () => {
  it('gives the job without the contact typed on Jobs, with its next step kind (an unanswered work permit first)', () => {
    const job = getJob({
      id: target.id,
      targets: [{ ...target, contact: 'Priya' }],
      fits: new Map(),
      records,
      answers: [],
      today: new Date('2026-11-30T12:00:00Z')
    })
    expect(job).toMatchObject({ id: target.id, company: 'Acme', next: 'deal-breaker' })
    expect(JSON.stringify(job)).not.toContain('Priya')
  })
})
