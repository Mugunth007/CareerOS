// The country lines (#340): every line that depends on where the person is searching has US, UK and Canada words.
import { describe, expect, it } from 'vitest'
import { dealBreakers } from '../domain/dealBreakers'
import type { Direction, Target } from '../model/types'
import { JORDAN_UK } from '../test/eval/personas'
import { TARGET } from '../test/fixtures/resumeFixtures'
import { guidedEngine } from './chat/engine'
import { CANADIAN_EXPERIENCE, PREP_LINES, UK_CV, authorisedIn } from './chat/copy'
import { prepLines } from './chat/screenPrep'
import { COUNTRY_LINES, PAY_CURRENCIES_DIFFER, countryLines, dealBreakerQuestion, workQuestion } from './messages'

const WORK = {
  id: 'r_work',
  text: 'Must be authorized to work in the country of the role',
  tier: 'gate' as const,
  quote: 'q'
}

describe('the work question, by country', () => {
  it('US and Canada: authorized; UK: the right to work (#467)', () => {
    expect(workQuestion('the US')).toBe('Are you authorized to work in the US?')
    expect(workQuestion('the UK')).toBe('Do you have the right to work in the UK?')
    expect(workQuestion('Canada')).toBe('Are you authorized to work in Canada?')
    // A province's name or code is Canada; a lower-case "on" is not.
    expect(workQuestion('Toronto, ON')).toBe('Are you authorized to work in Toronto, ON?')
    expect(workQuestion('Vancouver, British Columbia')).toBe(
      'Are you authorized to work in Vancouver, British Columbia?'
    )
    expect(countryLines('Toronto, ON')).toBe(COUNTRY_LINES.canada)
    expect(countryLines('Halifax, Nova Scotia')).toBe(COUNTRY_LINES.canada)
    expect(countryLines('remote, on site twice a week')).toBe(COUNTRY_LINES.general)
    expect(authorisedIn('the UK')).toBe('Do you have the right to work in the UK?')
  })

  it('keeps citizen and authorised apart, and sponsorship as its own question, in every country', () => {
    for (const c of Object.values(COUNTRY_LINES)) {
      expect(c.workHelp).toMatch(/don’t need to say which|not whether you are a citizen/)
      expect(c.workHelp).toContain('Sponsorship is a separate question.')
    }
  })
})

describe('pay, by country', () => {
  const floor = (limits: string): Direction => ({ wants: '', limits, skipped: false })

  it('says the currency and the period to check, in pounds, Canadian dollars or US dollars', () => {
    expect(countryLines('uk').payHelp).toContain('in pounds')
    expect(countryLines('canada').payHelp).toContain('in Canadian dollars')
    expect(countryLines('us').payHelp).toContain('in US dollars')
    for (const c of ['us', 'uk', 'canada'] as const) expect(countryLines(c).payHelp).toMatch(/salary|rate/)
  })

  it('a UK range and a USD floor are not compared, and the question says the currencies differ', () => {
    const uk: Target = { ...TARGET, pay: '£60,000 - £70,000' }
    const pay = dealBreakers(uk, JORDAN_UK, [], floor('Nothing under $90k'), new Date(), { searching: 'uk' }).find(
      (d) => d.check === 'pay'
    )!
    expect(pay).toMatchObject({ state: 'unknown', currencies: 'differ' })
    expect(pay).not.toHaveProperty('floor')
    expect(dealBreakerQuestion(pay, 'Acme', 'uk').sub).toBe(PAY_CURRENCIES_DIFFER)
    expect(prepLines(uk, [], floor('Nothing under $90k'), { searching: 'uk' }).at(-1)!.text).toContain(
      PAY_CURRENCIES_DIFFER
    )
  })

  it('a UK floor in pounds is compared with a UK range', () => {
    const uk: Target = { ...TARGET, pay: '£60,000 - £70,000' }
    const pay = dealBreakers(uk, JORDAN_UK, [], floor('Nothing under 55k'), new Date(), { searching: 'uk' }).find(
      (d) => d.check === 'pay'
    )!
    expect(pay).toMatchObject({ state: 'met', floor: '£55,000' })
  })
})

describe("the place line beside the person's home (#471)", () => {
  it('a hybrid office in another city asks the person for their own answer; a remote job or the same city does not', () => {
    const job: Target = { ...TARGET, location: 'Chicago, IL (hybrid, 2 days in office)' }
    const place = (t: Target, home?: string) =>
      prepLines(t, [], null, { searching: 'us' }, home).find((l) => l.label === PREP_LINES('us').placeLabel)!
    expect(place(job, 'Austin, TX').text).toContain('Your profile says you live in Austin, TX')
    expect(place(job, 'Austin, TX').text).toContain('That answer is yours to give.')
    expect(place(job, 'Chicago, IL').text).not.toContain('you live in')
    expect(place({ ...TARGET, location: 'Remote (US)' }, 'Austin, TX').text).not.toContain('you live in')
    expect(place(job).text).not.toContain('you live in')
  })
})

describe('notice, by country', () => {
  it('the UK says notice is often one to three months; Canada that two weeks is common; the US says nothing', () => {
    expect(countryLines('uk').noticeHelp).toMatch(/one to three months/)
    expect(countryLines('canada').noticeHelp).toMatch(/two weeks/)
    // #446: notice in probation for the UK, and provincial minimums for Canada.
    expect(countryLines('uk').noticeHelp).toMatch(/probation it is often shorter/)
    expect(countryLines('canada').noticeHelp).toMatch(/set by each province/)
    expect(countryLines('us').noticeHelp).toBeUndefined()
  })
})

describe('Jordan Rivera’s UK counterpart', () => {
  it('gets UK lines: the right to work, pounds and the UK notice line', () => {
    const job: Target = {
      ...TARGET,
      location: 'London, UK (hybrid)',
      pay: '£80,000',
      requirements: [WORK, ...TARGET.requirements]
    }
    const work = dealBreakers(job, JORDAN_UK, [], null, new Date(), { searching: 'uk' }).find(
      (d) => d.check === 'work'
    )!
    expect(dealBreakerQuestion(work, 'Acme', 'uk').title).toBe('Do you have the right to work in the UK?')
    const lines = prepLines(job, [], null, { searching: 'uk' })
    expect(lines[0].label).toBe(PREP_LINES('uk').workLabel)
    expect(lines[0].label).toBe('Right to work')
  })
})

describe('questions about searching outside the US', () => {
  const ctx = { coach: 'career' as const, records: JORDAN_UK }
  const ask = (text: string) =>
    JSON.stringify(guidedEngine.answer({ id: 'm', at: '', from: 'person', blocks: [{ kind: 'words', text }] }, ctx))

  it('"What counts as Canadian experience?" gets fixed general lines, and who to ask', () => {
    const said = ask('What counts as Canadian experience?')
    for (const l of CANADIAN_EXPERIENCE) expect(said).toContain(l)
    expect(said).toContain('not advice')
  })

  it('"What goes on a UK CV?" gets fixed general lines, and who to ask', () => {
    const said = ask('What goes on a UK CV?')
    for (const l of UK_CV) expect(said).toContain(l)
    expect(said).toContain('regulated immigration adviser')
  })
})
