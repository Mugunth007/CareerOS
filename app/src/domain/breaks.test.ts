import { describe, expect, it } from 'vitest'
import { checkBreak } from './breaks'

const f = (start: string, end = '', reason = '') => ({ start, end, label: 'personal' as const, reason })

describe('checkBreak, shared by Profile and the conversation (#300)', () => {
  it('keeps YYYY or YYYY-MM, an open end or "present", and a tidied note', () => {
    expect(checkBreak(f(' 2021-03 ', '2023', '  Looked   after\nmy father. '))).toEqual({
      ok: true,
      fields: { start: '2021-03', end: '2023', label: 'personal', reason: 'Looked after my father.' }
    })
    expect(checkBreak(f('2021', 'Present'))).toEqual({
      ok: true,
      fields: { start: '2021', end: 'present', label: 'personal' }
    })
    expect(checkBreak(f('2021'))).toEqual({ ok: true, fields: { start: '2021', label: 'personal' } })
  })
  it('refuses a bad start, a bad end, and an end before the start', () => {
    expect(checkBreak(f('March 2021'))).toEqual({ ok: false, bad: 'start' })
    expect(checkBreak(f('2021-13'))).toEqual({ ok: false, bad: 'start' })
    expect(checkBreak(f('2021-03', 'soon'))).toEqual({ ok: false, bad: 'end' })
    expect(checkBreak(f('2021-03', '2020-12'))).toEqual({ ok: false, bad: 'end' })
  })
})
