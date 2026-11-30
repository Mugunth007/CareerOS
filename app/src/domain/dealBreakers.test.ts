import { describe, expect, it } from 'vitest'
import type { EligibilityAnswer, Requirement } from '../model/types'
import { aRecord, aTarget, AT } from '../test/builders'
import {
  SPONSOR_KEY,
  WORK_KEY,
  batchQuestions,
  countYears,
  dealBreakers,
  jobVerdict,
  payFloor,
  yearsWanted
} from './dealBreakers'
import { nextStep } from './nextStep'
import { nextStepWords } from '../features/messages'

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
  it('lists only what the job raises, in order: work, sponsorship, place, pay; years are never one', () => {
    const t = aTarget({
      location: 'Austin, TX (hybrid, 3 days in office)',
      pay: '$185,000 to $215,000',
      requirements: [
        req('r_years', '8+ years in backend or platform work', 'core'),
        req('r_auth', 'Authorized to work in the US without sponsorship')
      ]
    })
    const dbs = dealBreakers(t, [], [], null, TODAY)
    expect(dbs.map((d) => d.check)).toEqual(['work', 'sponsor', 'place', 'pay'])
    expect(dbs.every((d) => d.state === 'unknown')).toBe(true)
    expect(dealBreakers(aTarget({ location: 'Remote (US)' }), [], [], null, TODAY)).toEqual([])
    // Too few years is a gap for the fit read, never a deal-breaker (design decision 1).
    const years = aTarget({ requirements: [req('r_y', '5 or more years in product management', 'core')] })
    expect(dealBreakers(years, [role('p1', '2024-01', '2024-12')], [], null, TODAY)).toEqual([])
  })

  it('takes the person’s answer for work and place; a yes to work means no sponsorship is needed', () => {
    const t = aTarget({
      location: 'Austin, TX (hybrid)',
      requirements: [req('r_auth', 'Authorized to work in the US')]
    })
    const [work, sponsor, place] = dealBreakers(
      t,
      [],
      [said('work-authorization', 'yes'), said('location:austin, tx (hybrid)', 'yes')],
      null,
      TODAY
    )
    expect(work).toMatchObject({ state: 'met', answer: 'yes' })
    expect(sponsor).toMatchObject({ check: 'sponsor', state: 'met', answer: 'no', says: 'unknown' })
    expect(place).toMatchObject({ state: 'met', answer: 'yes', key: 'location:austin, tx (hybrid)' })
  })

  it('reads what the posting says about sponsorship, with its words, and Skips on the employer’s cause', () => {
    const no = aTarget({ requirements: [req('r_auth', 'Authorized to work in the US without sponsorship')] })
    const needs = [said('sponsorship', 'yes')]
    const [work, sponsor] = dealBreakers(no, [], needs, null, TODAY)
    expect(sponsor).toMatchObject({ says: 'no-sponsor', quote: 'Authorized to work in the US without sponsorship' })
    expect(sponsor.state).toBe('not-met')
    // Someone who needs sponsorship isn't asked whether they're authorised: the posting decides it.
    expect(work).toMatchObject({ state: 'not-met' })
    expect(work.answer).toBeUndefined()
    const yes = aTarget({
      requirements: [
        req('r_auth', 'Must be authorized to work in the UK'),
        req('r_v', 'Visa sponsorship is available', 'listed')
      ]
    })
    expect(dealBreakers(yes, [], needs, null, TODAY).map((d) => d.state)).toEqual(['met', 'met'])
    expect(dealBreakers(yes, [], needs, null, TODAY)[1]).toMatchObject({ says: 'sponsors' })
    // "With sponsorship", from before sponsorship had its own question, still counts as needing it.
    const old = dealBreakers(no, [], [said('work-authorization', 'with-sponsorship')], null, TODAY)
    expect(old.map((d) => d.state)).toEqual(['not-met', 'not-met'])
  })

  it('a posting silent on sponsorship stays Met for someone who needs it, with "ask the recruiter" as the next step (#431)', () => {
    const silent = aTarget({ company: 'Acme', requirements: [req('r_auth', 'Authorized to work in the US')] })
    const v = jobVerdict(silent, { verdict: 'apply' }, [], [said(SPONSOR_KEY, 'yes')], null, TODAY)
    expect(v.dealBreakers.find((d) => d.check === 'sponsor')).toMatchObject({ state: 'met', says: 'unknown' })
    expect(v.askSponsor).toBe(true)
    const step = nextStep({ target: silent, fit: { asks: [] }, verdict: v })
    expect(step).toEqual({ kind: 'ask-sponsor' })
    expect(nextStepWords(step, silent)).toMatch(/^Not stated: ask the recruiter/)
    // Someone who doesn't need sponsorship, or a posting that says it sponsors, gets no such step.
    expect(
      jobVerdict(silent, { verdict: 'apply' }, [], [said(SPONSOR_KEY, 'no'), said(WORK_KEY, 'yes')], null, TODAY)
        .askSponsor
    ).toBeUndefined()
    const sponsors = aTarget({
      requirements: [
        req('r_auth', 'Authorized to work in the US'),
        req('r_v', 'Visa sponsorship is available', 'listed')
      ]
    })
    expect(jobVerdict(sponsors, null, [], [said(SPONSOR_KEY, 'yes')], null, TODAY).askSponsor).toBeUndefined()
  })

  it('keeps "Yes, with adjustments" for the one job it was given for', () => {
    const t = aTarget({ id: 't1', location: 'Austin, TX (hybrid)' })
    const other = aTarget({ id: 't2', location: 'Austin, TX (hybrid)' })
    const answers = [said('location:austin, tx (hybrid)@t1', 'with-adjustments')]
    expect(dealBreakers(t, [], answers, null, TODAY)[0]).toMatchObject({ state: 'met', answer: 'with-adjustments' })
    expect(dealBreakers(other, [], answers, null, TODAY)[0].state).toBe('unknown')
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

describe('where the person is searching (PRD 6.2, #293)', () => {
  const work = aTarget({ requirements: [req('r_auth', 'Must have the right to work without sponsorship')] })
  it('names the country in the work question, and none somewhere else or before they say', () => {
    expect(dealBreakers(work, [], [], null, TODAY, { searching: 'uk' })[0]).toMatchObject({
      check: 'work',
      country: 'the UK'
    })
    expect(dealBreakers(work, [], [], null, TODAY, { searching: 'india' })[0]).toMatchObject({ country: 'India' })
    expect(dealBreakers(work, [], [], null, TODAY, { searching: 'elsewhere' })[0]).not.toHaveProperty('country')
    expect(dealBreakers(work, [], [], null, TODAY)[0]).not.toHaveProperty('country')
  })

  it('gives a figure with no currency mark the country’s currency', () => {
    const bare = { wants: '', limits: 'nothing under 60k', skipped: false }
    expect(payFloor(bare, 'uk')?.text).toBe('£60,000')
    expect(payFloor(bare, 'india')?.text).toBe('₹60,000')
    expect(payFloor(bare, 'us')?.text).toBe('$60,000')
    // A mark the person wrote is kept.
    expect(payFloor({ ...bare, limits: 'nothing under $90k' }, 'uk')?.text).toBe('$90,000')
    // Somewhere else, no currency is assumed.
    expect(payFloor(bare, 'elsewhere')?.text).toBe('60,000')
  })

  it('compares pay in the country’s currency, and asks somewhere else', () => {
    const floor = { wants: '', limits: 'nothing under 70k', skipped: false }
    const pounds = aTarget({ pay: '£65,000 - £80,000' })
    expect(dealBreakers(pounds, [], [], floor, TODAY, { searching: 'uk' })[0]).toMatchObject({
      state: 'met',
      floor: '£70,000'
    })
    // A UK floor is not compared with dollars.
    expect(
      dealBreakers(aTarget({ pay: '$65,000 - $80,000' }), [], [], floor, TODAY, { searching: 'uk' })[0].state
    ).toBe('unknown')
    expect(dealBreakers(pounds, [], [], floor, TODAY, { searching: 'elsewhere' })[0].state).toBe('unknown')
    // A range with no mark either is still compared.
    expect(
      dealBreakers(aTarget({ pay: '65,000 - 80,000' }), [], [], floor, TODAY, { searching: 'elsewhere' })[0].state
    ).toBe('met')
  })
})

describe('a job in another country is asked about that country (#424)', () => {
  const us = aTarget({
    requirements: [req('r_w', 'Legally authorized to work in the United States without sponsorship')]
  })
  const work = (where: Parameters<typeof dealBreakers>[5], answers: EligibilityAnswer[] = []) =>
    dealBreakers(us, [], answers, null, TODAY, where).find((d) => d.check === 'work')!

  it('names the job’s country, not where the person is searching, and keeps the answer under that country', () => {
    for (const searching of ['uk', 'canada', 'india'] as const) {
      const d = work({ searching })
      expect(d.country).toBe('the US')
      expect(d.key).toBe('work-authorization:us')
    }
  })
  it('a Yes for the country the person searches in never marks another country’s must-have Met', () => {
    expect(work({ searching: 'india' }, [said(WORK_KEY, 'yes')]).state).toBe('unknown')
    expect(work({ searching: 'india' }, [said('work-authorization:us', 'yes')]).state).toBe('met')
    expect(work({ searching: 'india' }, [said('work-authorization:us', 'no')]).state).toBe('not-met')
  })
  it('searching in the job’s own country, the one answer for every job still holds', () => {
    const d = work({ searching: 'us' }, [said(WORK_KEY, 'yes')])
    expect([d.key, d.country, d.state]).toEqual([WORK_KEY, 'the US', 'met'])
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
    expect(c).toMatchObject({ years: 2, recordIds: ['p1'], undated: 1 })
  })

  it('reads the floor only from what the person won’t accept, and not when they skipped', () => {
    expect(payFloor({ wants: '', limits: 'No less than £60k, no nights', skipped: false })?.text).toBe('£60,000')
    expect(payFloor({ wants: '', limits: 'no more than 2 days a week in the office', skipped: false })).toBeUndefined()
    expect(payFloor({ wants: '', limits: '', skipped: true })).toBeUndefined()
  })
})

describe('#295: years from the roles picked, and a batch’s questions asked once', () => {
  it('countYears counts only the roles picked', () => {
    const roles = [role('p1', '2015-01', '2018-12'), role('p2', '2019-01', '2020-12'), role('p3', '2021-01', '2023-12')]
    expect(countYears(roles, TODAY).years).toBe(9)
    expect(countYears(roles, TODAY, ['p1', 'p3'])).toMatchObject({ years: 7, recordIds: ['p1', 'p3'], undated: 0 })
    expect(countYears(roles, TODAY, []).years).toBe(0)
  })
  it('merges unknown deal-breakers across jobs by answer key: work and sponsorship once, sponsorship first', () => {
    const auth = req('r_auth', 'Authorized to work in the US')
    const a = aTarget({ id: 't1', company: 'Acme', location: 'Austin, TX (hybrid)', requirements: [auth] })
    const b = aTarget({ id: 't2', company: 'Globex', location: 'Austin, TX (hybrid)', requirements: [auth] })
    const c = aTarget({ id: 't3', company: 'Initech', location: 'Denver, CO (on-site)', requirements: [auth] })
    const qs = batchQuestions([a, b, c], [], [], null)
    expect(qs.map((q) => [q.check, q.key, q.targetIds])).toEqual([
      ['sponsor', SPONSOR_KEY, ['t1', 't2', 't3']],
      ['work', WORK_KEY, ['t1', 't2', 't3']],
      ['place', 'location:austin, tx (hybrid)', ['t1', 't2']],
      ['place', 'location:denver, co (on-site)', ['t3']]
    ])
    // Once answered, a question is asked of no job; a job that already fails asks nothing.
    const answered = [
      { ...said(WORK_KEY, 'yes'), kind: 'work-authorization' as const },
      said('location:denver, co (on-site)', 'no')
    ]
    expect(batchQuestions([a, b, c], [], answered, null).map((q) => [q.key, q.targetIds])).toEqual([
      ['location:austin, tx (hybrid)', ['t1', 't2']]
    ])
  })
})
