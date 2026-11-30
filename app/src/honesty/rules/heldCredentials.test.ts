import { describe, expect, it } from 'vitest'
import type { CredentialStatus } from '../../model/types'
import { aRecord, byId } from '../../test/builders'
import { checkLine } from '../checks'

const pmp = (status?: CredentialStatus) =>
  aRecord('credential', { id: 'rec_pmp', name: 'PMP', issuer: 'PMI', ...(status ? { status } : {}) })
const pos = aRecord('position', { id: 'rec_pos', organization: 'Acme', title: 'Project Lead' })
const line = (text: string, restsOn: string[], ...recs: Parameters<typeof byId>) =>
  checkLine({ text, restsOn }, byId(...recs))

describe('heldRule: a line may not say a credential is held on one that is not active', () => {
  it.each(['in-progress', 'lapsed', 'expired'] as const)('refuses "certified" on a %s credential', (status) => {
    expect(line('Certified PMP', ['rec_pmp'], pmp(status))).toEqual({
      ok: false,
      problem: 'not-held',
      term: 'certified'
    })
  })
  it('passes the same line on an active credential, or one whose status is not set', () => {
    expect(line('Certified PMP', ['rec_pmp'], pmp('active')).ok).toBe(true)
    expect(line('Certified PMP', ['rec_pmp'], pmp()).ok).toBe(true)
  })
  it('refuses a held word beside the name of a credential that is not active, whatever else the line rests on', () => {
    const r = line('Project Lead at Acme, PMP certified', ['rec_pos', 'rec_pmp'], pos, pmp('in-progress'))
    expect(r).toMatchObject({ ok: false, problem: 'not-held' })
  })
  it('passes a line that names it without saying it is held', () => {
    expect(line('PMP, in progress', ['rec_pmp'], pmp('in-progress')).ok).toBe(true)
  })
})
