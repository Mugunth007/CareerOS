// The one next step for a job (#301): the way-in order of PRD principle 7, every verdict, a contact, a follow-up due,
// and the person's own step.
import { describe, expect, it } from 'vitest'
import type { Contact, Target, Verdict } from '../model/types'
import { AT, aRecord, aTarget } from '../test/builders'
import { nextStep } from './nextStep'

const TODAY = '2026-11-26'
const job = (over: Partial<Target> = {}) => aTarget({ id: 't1', company: 'Acme', role: 'PM', ...over })
const read = { asks: [] }
const v = (verdict: Verdict | null, unknown = false) => ({
  verdict,
  ...(unknown ? { unknown: { check: 'work' } as never } : {})
})
const priya: Contact = { id: 'c1', name: 'Priya', company: 'Acme', quote: 'Priya at Acme', addedAt: AT, updatedAt: AT }

describe('nextStep for a job still to apply for', () => {
  it('Skip has nothing more than putting the time elsewhere', () => {
    expect(nextStep({ target: job(), fit: read, verdict: v('skip'), today: TODAY })).toEqual({ kind: 'skip' })
  })

  it('an unknown deal-breaker comes before the read', () => {
    expect(nextStep({ target: job(), fit: null, verdict: v(null, true), today: TODAY })).toEqual({
      kind: 'deal-breaker'
    })
  })

  it('without a read, reads the fit', () => {
    expect(nextStep({ target: job(), fit: null, verdict: v(null), today: TODAY })).toEqual({ kind: 'read' })
  })

  it('must-have questions on the read come before the way in', () => {
    const fit = { asks: ['r1'] }
    expect(nextStep({ target: job(), fit, verdict: v('apply'), today: TODAY })).toEqual({ kind: 'answer', asks: 1 })
  })

  it('Apply and Apply with a referral go through the person’s network', () => {
    expect(nextStep({ target: job(), fit: read, verdict: v('apply'), today: TODAY })).toEqual({
      kind: 'network',
      apply: true
    })
    expect(nextStep({ target: job(), fit: read, verdict: v('apply-with-referral'), today: TODAY })).toEqual({
      kind: 'network',
      apply: false
    })
  })

  it('a contact the person added is the way in, by a saved spelling of the company too', () => {
    expect(nextStep({ target: job(), fit: read, verdict: v('apply'), contacts: [priya], today: TODAY })).toEqual({
      kind: 'contact',
      name: 'Priya',
      apply: true
    })
    const ibm = job({ company: 'International Business Machines' })
    const role = aRecord('position', {
      id: 'p',
      title: 'Engineer',
      organization: 'IBM',
      aliases: ['International Business Machines']
    })
    const sam: Contact = { ...priya, name: 'Sam', company: 'IBM' }
    expect(
      nextStep({ target: ibm, fit: read, verdict: v('apply-with-referral'), contacts: [sam], records: [role] })
    ).toEqual({ kind: 'contact', name: 'Sam', apply: false })
    expect(nextStep({ target: job({ contact: 'Lee' }), fit: read, verdict: v('apply') })).toMatchObject({
      kind: 'contact',
      name: 'Lee'
    })
  })
})

describe('nextStep past "To apply"', () => {
  it('follows up once a week has passed since applying, and waits before', () => {
    const applied = job({ status: 'Applied', statusSince: '2026-11-18' })
    expect(nextStep({ target: applied, fit: read, verdict: v('apply'), today: TODAY })).toEqual({
      kind: 'follow-up',
      daySet: false
    })
    const fresh = job({ status: 'Applied', statusSince: '2026-11-24' })
    expect(nextStep({ target: fresh, fit: read, verdict: v('apply'), today: TODAY })).toEqual({ kind: 'wait' })
    const set = job({ status: 'Applied', statusSince: '2026-11-24', dueOn: '2026-11-28' })
    expect(nextStep({ target: set, fit: read, verdict: v('apply'), today: TODAY })).toEqual({
      kind: 'wait',
      on: '2026-11-28'
    })
    expect(nextStep({ target: set, fit: read, verdict: v('apply'), today: '2026-11-28' })).toEqual({
      kind: 'follow-up',
      daySet: false
    })
  })

  it('prepares for a meeting, follows up after it, and decides an offer by its date', () => {
    const at = (over: Partial<Target>) => nextStep({ target: job(over), fit: read, verdict: v('apply'), today: TODAY })
    expect(at({ status: 'Interviewing', dueOn: '2026-11-27' })).toEqual({
      kind: 'prepare',
      meeting: 'interview',
      inDays: 1
    })
    expect(at({ status: 'Recruiter screen', dueOn: '2026-11-20' })).toEqual({
      kind: 'follow-up-meeting',
      meeting: 'screen'
    })
    expect(at({ status: 'Offer' })).toEqual({ kind: 'decide' })
    expect(at({ status: 'Rejected', statusSince: TODAY })).toEqual({ kind: 'after-no', recent: true })
    expect(at({ status: 'Accepted' })).toEqual({ kind: 'tell-others' })
    expect(at({ status: 'Withdrawn' })).toEqual({ kind: 'done' })
  })
})

describe("the person's own step", () => {
  it('wins over every other, and an empty one does not', () => {
    const own = job({ nextStep: ' Call Sam ', nextStepBy: 'person', status: 'Applied', statusSince: '2026-11-01' })
    expect(nextStep({ target: own, fit: read, verdict: v('skip'), today: TODAY })).toEqual({
      kind: 'own',
      text: 'Call Sam'
    })
    const empty = job({ nextStep: '', nextStepBy: 'person' })
    expect(nextStep({ target: empty, fit: null, verdict: v(null), today: TODAY })).toEqual({ kind: 'read' })
  })

  it("a stored step the app wrote does not count as the person's", () => {
    const app = job({ nextStep: 'Tailor your resume and apply' })
    expect(nextStep({ target: app, fit: read, verdict: v('apply'), today: TODAY }).kind).toBe('network')
  })
})
