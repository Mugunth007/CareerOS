import { describe, expect, it } from 'vitest'
import { daysBetween, localDay } from './days'

describe('days', () => {
  it('reads the day in the local time zone', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    expect(localDay(new Date(2026, 11, 31, 0, 0))).toBe('2026-12-31')
  })

  it('counts whole days, across months and both ways', () => {
    expect(daysBetween('2026-11-18', '2026-11-26')).toBe(8)
    expect(daysBetween('2026-11-26', '2026-11-26')).toBe(0)
    expect(daysBetween('2026-11-28', '2026-11-26')).toBe(-2)
    expect(daysBetween('2026-02-27', '2026-03-01')).toBe(2)
  })

  it('gives undefined for a missing or malformed day', () => {
    expect(daysBetween(undefined, '2026-11-26')).toBeUndefined()
    expect(daysBetween('', '2026-11-26')).toBeUndefined()
    expect(daysBetween('2026-11-26T00:00:00Z', '2026-11-26')).toBeUndefined()
    expect(daysBetween('2026-11-26', 'soon')).toBeUndefined()
  })
})
