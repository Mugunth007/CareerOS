import { describe, expect, it } from 'vitest'
import { proposeCredential, proposeEdit, setDirection } from './proposals'
import { batchRead } from './batch'
import { draftMessage } from './drafts'
import { aRecord } from '../test/builders'

describe('setDirection', () => {
  it('puts the title on one line and keeps the limits given before', () => {
    expect(setDirection({ wants: '  Data\n analyst ', had: { limits: 'No travel' } })).toEqual({
      wants: 'Data analyst',
      limits: 'No travel',
      skipped: false
    })
    expect(setDirection({ wants: 'Analyst' })).toEqual({ wants: 'Analyst', limits: '', skipped: false })
  })
  it('proposes nothing without a title', () => expect(setDirection({ wants: '  ' })).toBeNull())
})

describe('proposeCredential', () => {
  it('keeps the values with the name on one line, and needs a name', () => {
    expect(proposeCredential({ values: { name: ' RN \n licence ', issuer: 'NMC' } })).toEqual({
      name: 'RN licence',
      issuer: 'NMC'
    })
    expect(proposeCredential({ values: { issuer: 'NMC' } })).toBeNull()
  })
})

describe('proposeEdit', () => {
  const records = [
    aRecord('skill', { id: 'k1', name: 'SQL' }),
    aRecord('skill', { id: 'k2', name: 'Go', review: 'rejected' })
  ]
  it('proposes new words for a fact that is there', () =>
    expect(proposeEdit({ records, recordId: 'k1', text: ' SQL  and dbt ' })).toEqual({
      ok: true,
      recordId: 'k1',
      text: 'SQL and dbt'
    }))
  it('proposes nothing for a missing or rejected fact, or for no words', () => {
    expect(proposeEdit({ records, recordId: 'k9', text: 'x' })).toEqual({ ok: false, problem: 'unknown-record' })
    expect(proposeEdit({ records, recordId: 'k2', text: 'x' })).toEqual({ ok: false, problem: 'rejected-record' })
    expect(proposeEdit({ records, recordId: 'k1', text: ' ' })).toEqual({ ok: false, problem: 'empty' })
  })
})

describe('batchRead', () => {
  it('reads the links of a message, at most ten', () => {
    const urls = Array.from({ length: 12 }, (_, i) => `https://jobs.example.com/${i}`)
    expect(batchRead({ text: urls.join('\n') }).jobs).toEqual(urls.slice(0, 10).map((url) => ({ url })))
    expect(batchRead({ text: 'just words' }).jobs).toEqual([])
  })
})

describe('draftMessage', () => {
  it('chooses the facts for a referral ask: the current role and the strongest achievements', () => {
    const records = [
      aRecord('position', { id: 'p1', organization: 'Acme', title: 'Analyst', start: '2020-01' }),
      aRecord('achievement', { id: 'a1', positionId: 'p1', text: 'Cut costs 10%' }),
      aRecord('achievement', { id: 'a2', positionId: 'p1', text: 'Ran reports', review: 'rejected' })
    ]
    expect(draftMessage({ kind: 'referral', targetId: 't1', contactId: 'c1', records })).toEqual({
      kind: 'referral',
      targetId: 't1',
      contactId: 'c1',
      facts: ['p1', 'a1']
    })
    expect(draftMessage({ kind: 'who', targetId: 't1', records })).toEqual({ kind: 'who', targetId: 't1', facts: [] })
  })
})
