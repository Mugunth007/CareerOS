import { describe, expect, it } from 'vitest'
import type { EligibilityAnswer, Requirement } from '../model/types'
import { aRecord, aTarget, AT } from '../test/builders'
import { countYears, dealBreakers, payFloor, yearsWanted } from './dealBreakers'

const TODAY = new Date('2026-11-28T12:00:00Z')
const req = (id: string, text: string, tier: Requirement['tier'] = 'gate'): Requirement => ({
  id,
  text,
  tier,
  quote: text
})
const said = (key: string, answer: EligibilityAnswer['answer']): EligibilityAnswer => ({
  key,
  kind: 'other',
  asked: key,
  answer,
  updatedAt: AT
})
const role = (id: string, start?: string, end?: string, review: 'confirmed' | 'rejected' = 'confirmed') =>
  aRecord('position', { id, organization: 'Northwind', title: 'Engineer', start, end, review })

describe('the deal-breakers, checked by code before any verdict (PRD 9.9)', () => {
  it('lists only what the job raises, in order: work, place, years, pay', () => {
    const t = aTarget({
      location: 'Austin, TX (hybrid, 3 days in office)',
      pay: '$185,000 to $215,000',
      requirements: [
        req('r_years', '8+ years in backend or platform work', 'core'),
        req('r_auth', 'Authorized to work in the US without sponsorship')
      ]
    })
    const dbs = dealBreakers(t, [], [], null, TODAY)
    expect(dbs.map((d) => d.check)).toEqual(['work', 'place', 'years', 'pay'])
    expect(dbs.every((d) => d.state === 'unknown')).toBe(true)
    expect(dealBreakers(aTarget({ location: 'Remote (US)' }), [], [], null, TODAY)).toEqual([])
  })

  it('takes the person’s answer for work and place, and sponsorship counts as no when the job rules it out', () => {
    const t = aTarget({
      location: 'Austin, TX (hybrid)',
      requirements: [req('r_auth', 'Authorized to work in the US without sponsorship')]
    })
    const [work, place] = dealBreakers(
      t,
      [],
      [said('work-authorization', 'with-sponsorship'), said('location:austin, tx (hybrid)', 'yes')],
      null,
      TODAY
    )
    expect(work).toMatchObject({ state: 'not-met', answer: 'with-sponsorship' })
    expect(place).toMatchObject({ state: 'met', answer: 'yes', key: 'location:austin, tx (hybrid)' })
  })

  it('counts years from the dates of the roles, overlaps once, and asks only when the dates can’t settle it', () => {
    const t = aTarget({ requirements: [req('r_y', '5 or more years in product management', 'core')] })
    const enough = [role('p1', '2015-01', '2019-12'), role('p2', '2019-06', '2021-06')]
    expect(dealBreakers(t, enough, [], null, TODAY)[0]).toMatchObject({
      state: 'met',
      counted: { years: 6, recordIds: ['p1', 'p2'] }
    })
    expect(dealBreakers(t, [role('p1', '2022-01', '2024-12')], [], null, TODAY)[0]).toMatchObject({
      state: 'not-met',
      counted: { years: 3 }
    })
    // A role with no dates might hold the rest, so the person is asked, and their answer decides.
    const some = [role('p1', '2022-01', '2024-12'), role('p2')]
    expect(dealBreakers(t, some, [], null, TODAY)[0].state).toBe('unknown')
    expect(
      dealBreakers(t, some, [said('other:5 or more years in product management', 'yes')], null, TODAY)[0].state
    ).toBe('met')
    // An "also listed" ask is never a deal-breaker.
    expect(
      dealBreakers(aTarget({ requirements: [req('r', '3 years of SQL', 'listed')] }), [], [], null, TODAY)
    ).toEqual([])
  })

  it('compares the pay with the lowest figure the person gave, and asks when they gave none', () => {
    const t = aTarget({ pay: '$150,000 - $180,000 plus bonus' })
    const floor = (limits: string) => ({ wants: '', limits, skipped: false })
    expect(dealBreakers(t, [], [], floor('Nothing under $170k, no relocation'), TODAY)[0]).toMatchObject({
      state: 'met',
      floor: '$170,000'
    })
    expect(dealBreakers(t, [], [], floor('nothing under $200,000'), TODAY)[0]).toMatchObject({ state: 'not-met' })
    expect(dealBreakers(t, [], [], null, TODAY)[0]).toMatchObject({
      state: 'unknown',
      key: 'pay:$150,000 - $180,000 plus bonus'
    })
    // Hourly against yearly can't be compared, so the person is asked.
    expect(dealBreakers(aTarget({ pay: '$60 an hour' }), [], [], floor('under $120k'), TODAY)[0].state).toBe('unknown')
  })
})

describe('reading figures', () => {
  it.each([
    ['5 or more years in product management', 5],
    ['8+ years in backend work', 8],
    ['3-5 years of experience', 3],
    ['At least 4 years leading teams', 4],
    ['Experience with SQL', undefined]
  ])('%s asks for %s years', (text, n) => expect(yearsWanted(text)).toBe(n))

  it('counts no rejected role, and no role without a start', () => {
    const c = countYears(
      [role('p1', '2020-01', '2021-12'), role('p2', '2010-01', '2019-12', 'rejected'), role('p3')],
      TODAY
    )
    expect(c).toEqual({ years: 2, recordIds: ['p1'], undated: 1 })
  })

  it('reads the floor only from what the person won’t accept, and not when they skipped', () => {
    expect(payFloor({ wants: '', limits: 'No less than £60k, no nights', skipped: false })?.text).toBe('£60,000')
    expect(payFloor({ wants: '', limits: 'no more than 2 days a week in the office', skipped: false })).toBeUndefined()
    expect(payFloor({ wants: '', limits: '', skipped: true })).toBeUndefined()
  })
})
