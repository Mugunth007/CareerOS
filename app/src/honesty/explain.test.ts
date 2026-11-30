import { describe, expect, it } from 'vitest'
import { proposeBridge } from './bridge'
import { explainLine } from './resumeLines'
import { aRecord } from '../test/builders'

const records = [
  aRecord('position', { id: 'p1', organization: 'Acme', title: 'Teacher' }),
  aRecord('achievement', { id: 'a1', positionId: 'p1', text: 'Taught 140 students a year' }),
  aRecord('achievement', { id: 'a2', positionId: 'p1', text: 'Planned lessons', review: 'unreviewed' }),
  aRecord('achievement', { id: 'a3', positionId: 'p1', text: 'Ran the fair', review: 'rejected' })
]
const line = (text: string, restsOn: string[]) => ({ section: 'experience' as const, positionId: 'p1', text, restsOn })

describe('explainLine', () => {
  it('says a line was kept, marked for an unconfirmed fact, or left out and why', () => {
    expect(explainLine(line('Taught 140 students a year', ['a1']), records)).toEqual({ state: 'kept' })
    expect(explainLine(line('Planned lessons', ['a2']), records)).toEqual({ state: 'marked' })
    expect(explainLine(line('Taught 200 students a year', ['a1']), records)).toMatchObject({
      state: 'left-out',
      problem: 'number-not-in-records'
    })
    expect(explainLine(line('Ran the fair', ['a3']), records)).toMatchObject({
      state: 'left-out',
      problem: 'rejected-record'
    })
  })
})

describe('proposeBridge', () => {
  it('proposes words that describe the fact without adding to it', () => {
    expect(proposeBridge({ records, recordId: 'a1', text: 'Trained 140 learners a year' })).toEqual({
      ok: true,
      recordId: 'a1',
      text: 'Trained 140 learners a year'
    })
    expect(proposeBridge({ records, recordId: 'a1', text: 'Trained 300 learners a year' })).toMatchObject({
      ok: false,
      problem: 'number-not-in-records'
    })
    expect(proposeBridge({ records, recordId: 'a3', text: 'Ran an event' })).toEqual({
      ok: false,
      problem: 'rejected-record'
    })
  })
})
