// Design 23 (#211): the way-in order, and a different next step for each verdict (PRD principle 7).
import { describe, expect, it } from 'vitest'
import type { Contact, FitRead, Verdict } from '../../model/types'
import { AT, aTarget } from '../../test/builders'
import type { JobVerdict } from '../../domain/dealBreakers'
import { nextStepOf } from './job'

const t = aTarget({ id: 't1', company: 'Acme', role: 'PM', location: 'Remote' })
const fit = (verdict: Verdict): FitRead => ({
  id: 'f',
  targetId: 't1',
  createdAt: AT,
  items: [],
  gaps: [],
  verdict,
  reason: 'r'
})
const v = (verdict: Verdict): JobVerdict => ({ dealBreakers: [], verdict })
const priya: Contact = { id: 'c1', name: 'Priya', company: 'Acme', quote: 'Priya at Acme', addedAt: AT, updatedAt: AT }

describe('the next step for each verdict', () => {
  it('Apply with a referral asks the network for a referral first', () => {
    expect(nextStepOf(t, v('apply-with-referral'), fit('apply-with-referral'))).toEqual({
      text: expect.stringMatching(/^Ask your own network who they know at Acme/),
      draft: 'draft-note'
    })
  })
  it('Apply asks who you know first, then applies, and says not to wait long', () => {
    const s = nextStepOf(t, v('apply'), fit('apply'))
    expect(s.draft).toBe('draft-note')
    expect(s.text).toMatch(/^Ask who you know at Acme first.*Then apply/)
  })
  it('a contact the person added is named, differently for each verdict', () => {
    const a = nextStepOf(t, v('apply'), fit('apply'), { contacts: [priya] })
    const r = nextStepOf(t, v('apply-with-referral'), fit('apply-with-referral'), { contacts: [priya] })
    expect(a).toMatchObject({ draft: 'draft-referral', text: expect.stringMatching(/^Apply to Acme, and tell Priya/) })
    expect(r).toMatchObject({
      draft: 'draft-referral',
      text: expect.stringMatching(/^Ask Priya, the contact you added/)
    })
  })
  it('Skip puts the time into a better-fit job', () => {
    expect(nextStepOf(t, v('skip'), fit('skip')).text).toMatch(/^Put this time into a better-fit job/)
  })
})
