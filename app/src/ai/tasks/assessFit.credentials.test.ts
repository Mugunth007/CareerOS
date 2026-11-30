import { describe, expect, it } from 'vitest'
import type { CredentialStatus, Rec, Requirement } from '../../model/types'
import { aRecord, aTarget } from '../../test/builders'
import { NEUTRAL, assessFit, type FitAnswer, type FitInput } from './assessFit'
import { applyCredentialStatus, standingOf } from '../../domain/eligibility'

// #297: code reads the status the person gave a credential, after the fit read's own check (PRD 6.5).

const LICENCE: Requirement = {
  id: 'req_rn',
  text: 'Active RN licence in Texas',
  tier: 'gate',
  quote: 'Active RN licence'
}
const CLEARANCE: Requirement = {
  id: 'req_sc',
  text: 'Active Secret clearance',
  tier: 'gate',
  quote: 'Active Secret clearance'
}
const CORE: Requirement = { id: 'req_core', text: 'Patient care', tier: 'core', quote: 'Patient care' }

const rn = (status?: CredentialStatus) =>
  aRecord('credential', { id: 'rec_rn', name: 'RN', issuer: 'Texas Board of Nursing', ...(status ? { status } : {}) })
const care = aRecord('achievement', { id: 'rec_care', text: 'Patient care on a 30-bed ward' })

const input = (records: Rec[], requirements: Requirement[] = [LICENCE, CORE]): FitInput => ({
  target: aTarget({ requirements }),
  records,
  direction: null
})
const answer = (reason = 'Your RN and ward work fit.'): FitAnswer => ({
  items: [
    { requirementId: 'req_rn', result: 'met', recordIds: ['rec_rn'], note: 'You hold an RN.' },
    { requirementId: 'req_sc', result: 'met', recordIds: ['rec_sc'], note: 'Shown.' },
    { requirementId: 'req_core', result: 'met', recordIds: ['rec_care'], note: 'Shown.' }
  ],
  gaps: [],
  verdict: 'apply',
  reason
})
const run = (records: Rec[], requirements?: Requirement[], a = answer()) =>
  assessFit.check!(assessFit.schema.parse(a), input(records, requirements))
const item = (out: FitAnswer, id: string) => out.items.find((i) => i.requirementId === id)!

describe('a licence must-have, against each status the person can set', () => {
  it('active: met', () => {
    const out = run([rn('active'), care])
    expect(item(out, 'req_rn')).toMatchObject({ result: 'met', recordIds: ['rec_rn'] })
  })
  it.each([
    ['in-progress', 'Your RN is in progress.'],
    ['lapsed', 'Your RN is lapsed.'],
    ['expired', 'Your RN is expired.'],
    ['applied', 'Your RN is applied for, not yet recognised.'],
    ['assessed', 'Your RN is assessed as equivalent, not yet recognised.']
  ] as const)('%s: not met, with the status on the card, and the credential kept for its chip', (status, note) => {
    const out = run([rn(status), care])
    expect(item(out, 'req_rn')).toEqual({ requirementId: 'req_rn', result: 'new', recordIds: ['rec_rn'], note })
    // The reason Claude wrote speaks of the licence it thought was held, so it is not kept.
    expect(out.reason).toBe(NEUTRAL.apply)
    // It is not asked about: the credential is there, and the person said where it stands.
    expect(out.asks ?? []).not.toContain('req_rn')
  })
  it('not set: left as the read found it, so the screens say "Status not set" beside it', () => {
    const out = run([rn(), care])
    expect(item(out, 'req_rn')).toMatchObject({ result: 'met', note: 'You hold an RN.' })
    expect(standingOf(['rec_rn'], [rn()])).toEqual({ state: 'unset', id: 'rec_rn' })
  })
  it('one active credential among several is enough', () => {
    const old = aRecord('credential', { id: 'rec_old', name: 'LVN', status: 'expired' })
    const a = answer()
    a.items[0].recordIds = ['rec_old', 'rec_rn']
    expect(item(run([old, rn('active'), care], undefined, a), 'req_rn').result).toBe('met')
  })
  it('a rejected credential never shows a must-have', () => {
    const out = run([{ ...rn('active'), prov: { ...rn().prov, review: 'rejected' } }, care])
    expect(item(out, 'req_rn').result).toBe('new')
  })
  it('a core requirement is never read by status', () => {
    const { items } = applyCredentialStatus(
      [{ requirementId: 'req_core', result: 'met' as const, recordIds: ['rec_rn'], note: '' }],
      [CORE],
      [rn('in-progress')]
    )
    expect(items[0].result).toBe('met')
  })
})

describe('a clearance must-have', () => {
  const sc = (status?: CredentialStatus) =>
    aRecord('credential', { id: 'rec_sc', name: 'Secret', type: 'clearance', ...(status ? { status } : {}) })
  it('is met by an active clearance and not met by a lapsed one', () => {
    expect(item(run([sc('active'), care], [CLEARANCE, CORE]), 'req_sc').result).toBe('met')
    expect(item(run([sc('lapsed'), care], [CLEARANCE, CORE]), 'req_sc')).toMatchObject({
      result: 'new',
      recordIds: ['rec_sc'],
      note: 'Your Secret is lapsed.'
    })
  })
  it('"Eligible, not read in" is never held (#442)', () => {
    expect(item(run([sc('eligible'), care], [CLEARANCE, CORE]), 'req_sc')).toMatchObject({
      result: 'new',
      note: 'Your Secret is eligible, but you are not read in.'
    })
  })
  it('is never met by a record that is not a credential', () => {
    const a = answer()
    a.items[1].recordIds = ['rec_care']
    expect(item(run([care], [CLEARANCE, CORE], a), 'req_sc')).toMatchObject({ result: 'new', recordIds: [] })
  })
})
