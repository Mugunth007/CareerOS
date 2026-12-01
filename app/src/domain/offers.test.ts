import { describe, expect, it } from 'vitest'
import type { Offer } from '../model/types'
import { compareOffers, offerProblem, ownFigures, parseAmount } from './offers'

const AT = '2026-11-30T00:00:00.000Z'
const offer = (id: string, items: Offer['items']): Offer => ({
  id,
  company: id,
  role: 'PM',
  items,
  createdAt: AT,
  updatedAt: AT
})

describe('compareOffers (#358): plain sums of the person’s own figures', () => {
  it('sums base for a year, a yearly bonus and sign-on per currency; a monthly figure counts twelve times', () => {
    const c = compareOffers([
      offer('acme', [
        { kind: 'base', amount: 180000, currency: 'USD', period: 'year' },
        { kind: 'bonus', amount: 18000, currency: 'USD', period: 'year' },
        { kind: 'sign-on', amount: 10000, currency: 'USD', period: 'once' }
      ]),
      offer('globex', [{ kind: 'base', amount: 15000, currency: 'USD', period: 'month' }])
    ])
    expect(c.columns.map((x) => x.firstYear)).toEqual([{ USD: 208000 }, { USD: 180000 }])
    // The sign-on is one-off, shown apart so year one isn't read as every year.
    expect(c.columns[0].oneOff).toEqual({ USD: 10000 })
    expect(c.mixedCurrencies).toBe(false)
  })

  it('never converts currencies, never sums an hourly figure, and never values equity', () => {
    const c = compareOffers([
      offer('london', [
        { kind: 'base', amount: 95000, currency: 'GBP', period: 'year' },
        { kind: 'bonus', amount: 500, currency: 'USD', period: 'once' }
      ]),
      offer('contract', [{ kind: 'base', amount: 85, currency: 'USD', period: 'hour' }]),
      offer('startup', [
        { kind: 'base', amount: 150000, currency: 'USD', period: 'year' },
        { kind: 'equity', amount: 4000, period: 'once', vesting: '4 years, monthly', cliff: '1 year' }
      ])
    ])
    expect(c.columns[0].firstYear).toEqual({ GBP: 95000, USD: 500 })
    expect(c.mixedCurrencies).toBe(true)
    expect(c.columns[1]).toMatchObject({ firstYear: {}, hourly: true })
    expect(c.columns[2].firstYear).toEqual({ USD: 150000 })
    expect(c.columns[2].equity).toEqual([
      { kind: 'equity', amount: 4000, period: 'once', vesting: '4 years, monthly', cliff: '1 year' }
    ])
  })

  it('lists the person’s figures and code’s sums, the only pay figures a coach may repeat', () => {
    const f = ownFigures([
      offer('acme', [
        { kind: 'base', amount: 180000, currency: 'USD', period: 'year' },
        { kind: 'bonus', amount: 18000, currency: 'USD', period: 'year' }
      ])
    ])
    expect(f).toEqual(['acme PM', 'USD 180000', 'USD 18000', 'USD 198000'])
  })

  it('refuses an offer with no company, a bad amount, a currency that isn’t a code, or an unnamed other item', () => {
    const base = { kind: 'base' as const, amount: 1, currency: 'USD', period: 'year' as const }
    expect(offerProblem({ company: ' ', items: [base] })).toBe('company')
    expect(offerProblem({ company: 'A', items: [{ ...base, amount: NaN }] })).toBe('amount')
    expect(offerProblem({ company: 'A', items: [{ ...base, currency: 'dollars' }] })).toBe('currency')
    expect(offerProblem({ company: 'A', items: [{ ...base, kind: 'other' }] })).toBe('label')
    expect(offerProblem({ company: 'A', items: [base] })).toBeNull()
    expect(parseAmount('180,000')).toBe(180000)
    expect(parseAmount('lots')).toBeNaN()
  })
})
