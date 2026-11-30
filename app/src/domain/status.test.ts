import { describe, expect, it } from 'vitest'
import { profileStatus } from './status'
import { aRecord, aSource, aTarget } from '../test/builders'

describe('profileStatus', () => {
  it('counts facts by state, leaving rejected ones out, and says nothing is missing once all is there', () => {
    const records = [
      aRecord('skill', { id: 'k1', name: 'SQL' }),
      aRecord('skill', { id: 'k2', name: 'Go', review: 'unreviewed' }),
      aRecord('skill', { id: 'k3', name: 'Rust', review: 'rejected' })
    ]
    expect(
      profileStatus({
        records,
        sources: [aSource()],
        targets: [aTarget()],
        direction: { wants: 'Data analyst', limits: '', skipped: false }
      })
    ).toEqual({ facts: { confirmed: 1, needsOk: 1 }, sources: 1, jobs: 1, missing: [] })
  })

  it('names what is missing, in order; a skipped direction is an answer', () => {
    expect(profileStatus({ records: [], sources: [aSource({ kind: 'link' })], targets: [] }).missing).toEqual([
      'resume',
      'facts',
      'direction',
      'jobs'
    ])
    expect(
      profileStatus({
        records: [],
        sources: [aSource({ kind: 'linkedin' })],
        targets: [],
        direction: { wants: '', limits: '', skipped: true }
      }).missing
    ).toEqual(['facts', 'jobs'])
  })
})
