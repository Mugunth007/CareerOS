// The distress reply's rules for the coach (#342, #446): no "at least", no comparisons, no probing questions, and a
// professional suggested only when it has gone on a while, once at most.
import { describe, expect, it } from 'vitest'
import { DISTRESS_RULES } from './claude'

describe('the distress rules', () => {
  const all = DISTRESS_RULES.join(' ')
  it('forbid "at least", comparisons and probing questions', () => {
    expect(all).toMatch(/Don’t say “at least”/)
    expect(all).toMatch(/compare them with others/)
    expect(all).toMatch(/ask no questions/)
  })
  it('suggest a professional only when it has gone on a while, and once at most', () => {
    const line = DISTRESS_RULES.find((r) => /professional/.test(r))!
    expect(line).toMatch(/^Only if/)
    expect(line).toMatch(/once at most/)
    expect(DISTRESS_RULES.filter((r) => /professional/.test(r))).toHaveLength(1)
  })
})
