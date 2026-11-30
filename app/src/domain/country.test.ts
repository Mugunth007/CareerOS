import { describe, expect, it } from 'vitest'
import type { FitRead, Requirement } from '../model/types'
import { countryOf, noticeDays, noticeMet } from './country'
import { applyAnswers, asksForNotice } from './eligibility'

const req = (id: string, text: string): Requirement => ({ id, text, tier: 'gate', quote: text })

describe('the facts for each answer to "Where are you searching?" (PRD 6.2)', () => {
  it('names the country, and none somewhere else or before the person says', () => {
    expect(countryOf('uk').name).toBe('the UK')
    expect(countryOf('us').name).toBe('the US')
    expect(countryOf('canada').name).toBe('Canada')
    expect(countryOf('elsewhere').name).toBeUndefined()
    expect(countryOf(undefined)).toEqual(countryOf('elsewhere'))
  })

  it('gives each country its default currency, and none somewhere else', () => {
    expect(countryOf('uk').currency).toBe('£')
    expect(countryOf('india').currency).toBe('₹')
    expect(countryOf('australia').currency).toBe('$')
    expect(countryOf('elsewhere').currency).toBe('')
  })
})

describe('the notice period, asked once (PRD 6.2)', () => {
  it.each([
    ['Able to join within 30 days', 30],
    ['Must be available to start within 2 weeks', 14],
    ['Notice period of 1 month or less', 30],
    ['Available to start immediately', 0],
    ['Notice period: negotiable', undefined],
    ['Start date between 2 weeks and 2 months', undefined]
  ])('%s allows %s days', (text, days) => expect(noticeDays(text)).toBe(days))

  it('is met when the must-have’s days are at or above the person’s notice', () => {
    const r = req('r1', 'Able to join within 30 days')
    expect(noticeMet(r, '2-weeks')).toBe('met')
    expect(noticeMet(r, '1-month')).toBe('met')
    expect(noticeMet(r, '2-months')).toBe('not-met')
    expect(noticeMet(req('r2', 'Available to start immediately'), 'now')).toBe('met')
  })

  it('is unknown when code can’t read the wording, or the notice is 3 months or more against 3 months', () => {
    expect(noticeMet(req('r1', 'Notice period: negotiable'), 'now')).toBeUndefined()
    expect(noticeMet(req('r2', 'Join within 3 months'), '3-months-plus')).toBeUndefined()
    expect(noticeMet(req('r3', 'Join within 30 days'), '3-months-plus')).toBe('not-met')
  })

  describe('applied to a fit read', () => {
    const notice = req('r_n', 'Able to join within 30 days')
    const vague = req('r_v', 'Notice period: negotiable')
    const fit: Pick<FitRead, 'items' | 'verdict' | 'reason'> = {
      items: [notice, vague].map((r) => ({ requirementId: r.id, result: 'new', recordIds: [], note: '' })),
      verdict: 'apply',
      reason: 'Fits.'
    }
    const result = (out: ReturnType<typeof applyAnswers>, id: string) =>
      out.items.find((i) => i.requirementId === id)?.result

    it('asks the notice period at the first job, and Yes or No for wording code can’t read', () => {
      expect(asksForNotice(notice, { searching: 'uk' })).toBe(true)
      expect(asksForNotice(vague, { searching: 'uk' })).toBe(false)
      // Once given, it is not asked again; the US asks Yes or No.
      expect(asksForNotice(notice, { searching: 'uk', notice: '1-month' })).toBe(false)
      expect(asksForNotice(notice, { searching: 'us' })).toBe(false)
      const out = applyAnswers(fit, [notice, vague], [], { searching: 'uk' })
      expect(out.asks).toEqual(['r_n', 'r_v'])
    })

    it('decides a readable must-have from the notice the person gave, for every job', () => {
      const met = applyAnswers(fit, [notice, vague], [], { searching: 'uk', notice: '2-weeks' })
      expect(result(met, 'r_n')).toBe('met')
      expect(met.asks).toEqual(['r_v'])
      expect(met.verdict).toBe('apply')
      const notMet = applyAnswers(fit, [notice, vague], [], { searching: 'india', notice: '2-months' })
      expect(notMet.verdict).toBe('skip')
      expect(notMet.reason).toBe('Your notice period is longer than this must-have allows: Able to join within 30 days')
    })
  })
})
