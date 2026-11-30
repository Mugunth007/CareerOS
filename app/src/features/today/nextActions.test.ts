// Today's list (domain/nextActions.ts), in the words Today shows (features/messages.ts actionWords).
import { describe, expect, it } from 'vitest'
import type { FitRead, Rec, ResumeDoc, Target } from '../../model/types'
import { nextActions as actions } from '../../domain/nextActions'
import { actionWords } from '../messages'

const nextActions = (targets: Target[], records: Rec[], resumes: ResumeDoc[], today: string, fits: FitRead[] = []) =>
  actions({ targets, records, resumes, today, fits }).map((a) => ({
    kind: a.kind,
    targetId: a.targetId,
    text: actionWords(a)
  }))

const T = '2026-11-01T00:00:00.000Z'
const TODAY = '2026-11-26'
const target = (id: string, over: Partial<Target> = {}): Target => ({
  id,
  sourceId: `src_${id}`,
  company: `Co${id}`,
  role: `Role${id}`,
  requirements: [],
  knockouts: [],
  tier: 1,
  tierSetBy: 'app',
  reason: '',
  nextStep: 'Send the note',
  status: 'To apply',
  addedAt: T,
  ...over
})
const req = [{ id: 'r1', text: 'SQL', tier: 'core' as const, quote: 'SQL' }]
const fit = (targetId: string, verdict: FitRead['verdict'] = 'apply'): FitRead => ({
  id: `fit_${targetId}`,
  targetId,
  items: [],
  gaps: [],
  verdict,
  reason: 'x',
  createdAt: T
})
const skill = (id: string, review: Rec['prov']['review']): Rec => ({
  id,
  kind: 'skill',
  name: id,
  updatedAt: T,
  prov: { sourceId: 's', quote: id, review }
})
const resume = (targetId: string, restsOn: string[]): ResumeDoc => ({
  id: `res_${targetId}`,
  targetId,
  createdAt: T,
  lines: [{ id: 'l1', section: 'skills', text: 'x', restsOn, needsConfirm: false }]
})

describe('nextActions', () => {
  it('asks for a read when a job has requirements and no fit read', () => {
    const out = nextActions([target('a', { tier: 3, requirements: req, nextStep: 'Read the fit' })], [], [], TODAY, [])
    expect(out).toEqual([{ kind: 'run-fit', targetId: 'a', text: 'Read the fit for Rolea at Coa' }])
  })

  it('gives the way in, not the resume, when the fit says apply and none exists (#211)', () => {
    const out = nextActions([target('a', { requirements: req })], [], [], TODAY, [fit('a')])
    expect(out).toEqual([{ kind: 'way-in', targetId: 'a', text: 'Ask who you know at Coa, then apply' }])
  })

  it('gives a referral ask for Apply with a referral, and names a contact the person added (#211)', () => {
    const referral = nextActions([target('a', { requirements: req })], [], [], TODAY, [fit('a', 'apply-with-referral')])
    expect(referral[0].text).toBe('Ask who you know at Coa for a referral')
    const named = nextActions([target('a', { requirements: req, contact: 'Priya' })], [], [], TODAY, [fit('a')])
    expect(named[0].text).toBe('Apply to Coa, and tell Priya, the contact you added, so they can pass your name on')
  })

  it('gives nothing to do when the fit says skip', () => {
    expect(nextActions([target('a', { requirements: req, tier: 2 })], [], [], TODAY, [fit('a', 'skip')])).toEqual([])
  })

  it('keeps the way in once a resume exists (#301)', () => {
    const out = nextActions([target('a', { requirements: req })], [], [resume('a', [])], TODAY, [fit('a')])
    expect(out).toEqual([{ kind: 'way-in', targetId: 'a', text: 'Ask who you know at Coa, then apply' }])
  })

  it("gives the step the person typed, with the company, over the app's (#301)", () => {
    const own = target('a', { requirements: req, nextStepBy: 'person' })
    expect(nextActions([own], [], [], TODAY, [fit('a')])).toEqual([
      { kind: 'next-step', targetId: 'a', text: 'Send the note · Coa' }
    ])
    const applied = target('b', { status: 'Applied', statusSince: '2026-11-01', nextStepBy: 'person' })
    expect(nextActions([applied], [], [], TODAY)[0]).toMatchObject({ kind: 'next-step', text: 'Send the note · Cob' })
  })

  it('without fit reads, asks for a read of each job with requirements, and nothing in tier 4', () => {
    const unread = target('a', { tier: 3, requirements: req })
    const skipped = target('b', { tier: 4, requirements: req })
    const out = nextActions([unread, skipped, target('c', { tier: 1, requirements: req })], [], [], TODAY)
    expect(out.map((a) => [a.kind, a.targetId])).toEqual([
      ['run-fit', 'c'],
      ['run-fit', 'a']
    ])
  })

  it('puts facts a resume relies on first, counting each unreviewed fact once', () => {
    const recs = [
      skill('k1', 'unreviewed'),
      skill('k2', 'unreviewed'),
      skill('k3', 'confirmed'),
      skill('k4', 'rejected')
    ]
    const out = nextActions([target('a')], recs, [resume('a', ['k1', 'k2', 'k1', 'k3', 'k4'])], TODAY, [fit('a')])
    expect(out[0]).toEqual({
      kind: 'review-facts',
      targetId: 'a',
      text: 'Confirm 2 facts your resume for Coa relies on'
    })
    expect(out[1].kind).toBe('way-in')
  })

  it('says "fact" for one', () => {
    const out = nextActions([target('a')], [skill('k1', 'unreviewed')], [resume('a', ['k1'])], TODAY, [fit('a')])
    expect(out[0].text).toBe('Confirm 1 fact your resume for Coa relies on')
  })

  it('uses only the newest resume of a job', () => {
    const old = { ...resume('a', ['k1']), id: 'old', createdAt: '2026-10-01T00:00:00.000Z' }
    const out = nextActions([target('a')], [skill('k1', 'unreviewed')], [old, resume('a', [])], TODAY, [fit('a')])
    expect(out.map((a) => a.kind)).toEqual(['way-in'])
  })

  it('orders tier 1 before tier 2 before tier 3 and drops tier 4', () => {
    const ts = [
      target('t3', { tier: 3, requirements: req, nextStep: 'Read the fit' }),
      target('t2', { tier: 2 }),
      target('t4', { tier: 4 }),
      target('t1', { tier: 1 })
    ]
    const out = nextActions(ts, [], [resume('t1', []), resume('t2', [])], TODAY, [fit('t1'), fit('t2')])
    expect(out.map((a) => a.targetId)).toEqual(['t1', 't2', 't3'])
  })

  it('skips jobs that are over, and a rejection more than a week old', () => {
    const over = (['Accepted', 'Declined', 'Withdrawn', 'Skipped'] as const).map((status, i) =>
      target(`s${i}`, { status, statusSince: TODAY })
    )
    const ts = [...over, target('old-no', { status: 'Rejected', statusSince: '2026-11-19' })]
    const recs = [skill('k1', 'unreviewed')]
    const docs = ts.map((t) => resume(t.id, ['k1']))
    const ok = target('ok', { status: 'Applied', statusSince: '2026-11-01' })
    expect(nextActions([...ts, ok], recs, docs, TODAY, []).map((a) => a.targetId)).toEqual(['ok'])
  })

  it('keeps at most seven', () => {
    const ts = Array.from({ length: 12 }, (_, i) => target(`n${i}`))
    expect(
      nextActions(
        ts,
        [],
        [],
        TODAY,
        ts.map((t) => fit(t.id))
      )
    ).toHaveLength(7)
  })

  it('has nothing for a job with no next step and nothing to read', () => {
    expect(nextActions([target('a', { nextStep: '' })], [], [], TODAY)).toEqual([])
  })
})

describe('nextActions by status and date', () => {
  const one = (over: Partial<Target>, today = TODAY) =>
    nextActions([target('a', { company: 'Acme', ...over })], [], [], today, [])

  describe('Applied', () => {
    it('says to follow up, with the days since applying, a week or more after', () => {
      expect(one({ status: 'Applied', statusSince: '2026-11-18' })).toEqual([
        { kind: 'follow-up', targetId: 'a', text: "Follow up with Acme if you haven't heard back" }
      ])
    })

    it('starts on the seventh day and not the sixth', () => {
      expect(one({ status: 'Applied', statusSince: '2026-11-19' })[0].text).toBe(
        "Follow up with Acme if you haven't heard back"
      )
      expect(one({ status: 'Applied', statusSince: '2026-11-20' })).toEqual([])
    })

    it('waits for the follow-up date the person set, then says so on that day', () => {
      const over = { status: 'Applied' as const, statusSince: '2026-11-10', dueOn: '2026-11-27' }
      expect(one(over)).toEqual([])
      expect(one(over, '2026-11-27')[0].text).toBe("Follow up with Acme if you haven't heard back")
      expect(one(over, '2026-11-30')[0].text).toBe("Follow up with Acme if you haven't heard back")
    })

    it('follows a set date that is earlier than a week', () => {
      expect(one({ status: 'Applied', statusSince: '2026-11-24', dueOn: '2026-11-25' })[0].text).toBe(
        "Follow up with Acme if you haven't heard back"
      )
      expect(one({ status: 'Applied', statusSince: TODAY, dueOn: TODAY })[0].text).toBe(
        "Follow up with Acme if you haven't heard back"
      )
    })

    it('with no stored dates (a job saved before they were kept), says to follow up without a count', () => {
      expect(one({ status: 'Applied' })).toEqual([
        { kind: 'follow-up', targetId: 'a', text: "Follow up with Acme if you haven't heard back" }
      ])
    })

    it('with only a follow-up date, says it is the day once it comes', () => {
      expect(one({ status: 'Applied', dueOn: '2026-11-26' })[0].text).toBe("Follow up with Acme: it's the day you set")
      expect(one({ status: 'Applied', dueOn: '2026-11-27' })).toEqual([])
    })

    it('ignores a date that is not a real day, and the old next step', () => {
      const out = one({ status: 'Applied', statusSince: 'soon', nextStep: 'Tailor your resume and apply' })
      expect(out[0].text).toBe("Follow up with Acme if you haven't heard back")
    })

    it('follows up in any tier, tier 4 included', () => {
      expect(one({ status: 'Applied', tier: 4, statusSince: '2026-11-01' })).toHaveLength(1)
      expect(one({ status: 'Applied', tier: 3, statusSince: '2026-11-01' })).toHaveLength(1)
    })
  })

  describe('Recruiter screen and Interviewing', () => {
    it('says to prepare when there is no date', () => {
      expect(one({ status: 'Interviewing', statusSince: TODAY })).toEqual([
        { kind: 'prepare', targetId: 'a', text: 'Prepare for your interview at Acme' }
      ])
      expect(one({ status: 'Recruiter screen' })[0].text).toBe('Prepare for your recruiter screen at Acme')
    })

    it('counts down to the day', () => {
      expect(one({ status: 'Interviewing', dueOn: '2026-11-29' })[0].text).toBe('Prepare for your interview at Acme')
      expect(one({ status: 'Interviewing', dueOn: '2026-11-27' })[0].text).toBe(
        'Prepare for your interview at Acme: it’s tomorrow'
      )
      expect(one({ status: 'Recruiter screen', dueOn: TODAY })[0].text).toBe(
        'Prepare for your recruiter screen at Acme: it’s today'
      )
    })

    it('says to follow up once the day has passed', () => {
      expect(one({ status: 'Interviewing', dueOn: '2026-11-25' })).toEqual([
        { kind: 'follow-up', targetId: 'a', text: 'Follow up with Acme after your interview' }
      ])
      expect(one({ status: 'Recruiter screen', dueOn: '2026-11-20' })[0].text).toBe(
        'Follow up with Acme after your recruiter screen'
      )
    })
  })

  describe('Offer', () => {
    it('stays on Today, and asks for a date when there is none', () => {
      expect(one({ status: 'Offer', statusSince: '2026-11-01' })).toEqual([
        { kind: 'decide', targetId: 'a', text: 'Decide on the offer from Acme, and ask when they need your answer' }
      ])
    })

    it('counts down to the decide-by date', () => {
      expect(one({ status: 'Offer', dueOn: '2026-11-30' })[0].text).toBe(
        'Decide on the offer from Acme by the date they gave'
      )
      expect(one({ status: 'Offer', dueOn: '2026-11-27' })[0].text).toBe('Decide on the offer from Acme by tomorrow')
      expect(one({ status: 'Offer', dueOn: TODAY })[0].text).toBe('Decide on the offer from Acme today')
      expect(one({ status: 'Offer', dueOn: '2026-11-25' })[0].text).toBe(
        'Check in with Acme about the offer: the decide-by date has passed'
      )
    })

    it('comes before steps for jobs still to apply for, even from a lower tier', () => {
      const ts = [target('apply', { tier: 1 }), target('offer', { tier: 2, status: 'Offer' })]
      expect(nextActions(ts, [], [], TODAY, [fit('apply')]).map((a) => a.kind)).toEqual(['decide', 'way-in'])
    })
  })

  describe('Rejected', () => {
    it('gives one kind step for a week after the no, then nothing', () => {
      const text = 'Acme said no this time.'
      expect(one({ status: 'Rejected', statusSince: TODAY })).toEqual([{ kind: 'after-no', targetId: 'a', text }])
      expect(one({ status: 'Rejected', statusSince: '2026-11-20' })[0].text).toBe(text)
      expect(one({ status: 'Rejected', statusSince: '2026-11-19' })).toEqual([])
    })

    it('gives nothing when the date is not known, and asks for no facts', () => {
      expect(one({ status: 'Rejected' })).toEqual([])
      const out = nextActions(
        [target('a', { status: 'Rejected', statusSince: TODAY })],
        [skill('k1', 'unreviewed')],
        [resume('a', ['k1'])],
        TODAY,
        []
      )
      expect(out.map((a) => a.kind)).toEqual(['after-no'])
    })
  })

  it('a job still to apply for in tier 4 gives nothing, as before', () => {
    expect(one({ status: 'To apply', tier: 4 })).toEqual([])
  })
})
