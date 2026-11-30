import { describe, expect, it } from 'vitest'
import type { Contact, Rec } from '../model/types'
import { aRecord, aTarget } from '../test/builders'
import { contactNameAt, sameCompany, spellingsOf } from './contacts'

const ibm = {
  ...aRecord('position', { id: 'p1', organization: 'International Business Machines', title: 'Engineer' }),
  aliases: ['IBM']
}
const sam: Contact = { id: 'c1', name: 'Sam Lee', company: 'IBM', quote: 'q', addedAt: '', updatedAt: '' }

describe('the same company', () => {
  it('ignores case, accents, punctuation and "Inc"', () => {
    expect(sameCompany('Nestlé S.A.', 'nestle s a', [])).toBe(true)
    expect(sameCompany('Nestle', 'Nestlé', [])).toBe(true)
    expect(sameCompany('Acme, Inc.', 'ACME', [])).toBe(true)
    expect(sameCompany('Acme Analytics', 'Acme', [])).toBe(false)
    expect(sameCompany('', '', [])).toBe(false)
  })

  it('matches through a spelling the person saved, both ways, and only within one group', () => {
    const spellings = spellingsOf([ibm as Rec])
    expect(spellings).toEqual([['International Business Machines', 'IBM']])
    expect(sameCompany('IBM', 'International Business Machines', spellings)).toBe(true)
    expect(sameCompany('International Business Machines Corp', 'ibm', spellings)).toBe(true)
    expect(sameCompany('IBM', 'International Business Machines', [])).toBe(false)
    expect(sameCompany('IBM', 'Accenture', [...spellings, ['Accenture', 'ACN']])).toBe(false)
  })

  it('takes spellings only from roles and schools that are not rejected', () => {
    const rejected = { ...ibm, prov: { ...ibm.prov, review: 'rejected' as const } }
    const skill = { ...aRecord('skill', { id: 's1', name: 'Kubernetes' }), aliases: ['K8s'] }
    const school = { ...aRecord('education', { id: 'e1', school: 'Université de Montréal' }), aliases: ['UdeM'] }
    expect(
      spellingsOf([
        rejected,
        skill,
        school,
        aRecord('position', { id: 'p2', organization: 'Acme', title: 'Lead' })
      ] as Rec[])
    ).toEqual([['Université de Montréal', 'UdeM']])
  })
})

describe('the contact at a job’s company', () => {
  it('finds a contact through a saved spelling of the company', () => {
    const job = aTarget({ company: 'International Business Machines' })
    expect(contactNameAt(job, [sam], spellingsOf([ibm as Rec]))).toBe('Sam Lee')
    expect(contactNameAt(job, [sam], [])).toBeUndefined()
  })
})
