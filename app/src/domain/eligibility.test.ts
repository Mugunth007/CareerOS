import { describe, expect, it } from 'vitest'
import type { EligibilityAnswer, Requirement } from '../model/types'
import {
  acceptedInstead,
  answerFor,
  answerKey,
  applyAnswers,
  degreeAnswer,
  gateKind,
  isSoftAsk,
  mayNotBeNeeded,
  meets,
  rolesPicked,
  softKey,
  sponsorshipOf,
  yearsField
} from './eligibility'
import { createRepo } from '../model/repo'
import { exportBackup, importBackup } from '../model/backup'
import { localRuntime } from '../runtime/local'

describe('the kind of a must-have (#47)', () => {
  it.each([
    ['Legally authorized to work in the United States without sponsorship', 'work-authorization'],
    ['Must have the right to work in the UK', 'work-authorization'],
    ['Willing to relocate to Denver', 'relocation'],
    ['On-site three days a week in Chicago', 'onsite'],
    ['Up to 25% travel', 'travel'],
    ['Active TS/SCI clearance', 'clearance'],
    ['Registered nurse licence in Texas', 'licence'],
    ['Fluent Spanish', 'language'],
    ['Based in the Austin area', 'location'],
    ['Available to start within 30 days', 'notice'],
    ['Five years of SQL', 'other']
  ])('reads "%s" as %s', (text, kind) => {
    expect(gateKind(text)).toBe(kind)
  })
  it('keeps one answer for every work-authorization question, and one per wording for the rest', () => {
    expect(answerKey({ text: 'Authorized to work in the US' })).toBe(
      answerKey({ text: 'Must be eligible to work in the US' })
    )
    expect(answerKey({ text: 'On-site 3 days a week' })).not.toBe(answerKey({ text: 'On-site 5 days a week' }))
  })
  it('takes "with sponsorship" as meeting it only where the job does not rule sponsorship out', () => {
    expect(meets({ text: 'Authorized to work in the US' }, 'with-sponsorship')).toBe(true)
    expect(meets({ text: 'Authorized to work in the US without sponsorship' }, 'with-sponsorship')).toBe(false)
    expect(meets({ text: 'We are unable to sponsor visas' }, 'with-sponsorship')).toBe(false)
    expect(meets({ text: 'anything' }, 'no')).toBe(false)
  })
})

describe('answers are kept, backed up and wiped with the rest (#47)', () => {
  const a = {
    key: 'work-authorization',
    kind: 'work-authorization' as const,
    asked: 'Authorized to work in the US',
    answer: 'yes' as const,
    updatedAt: 'x'
  }
  it('saves, replaces and removes an answer by its key', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.setAnswer(a)
    await repo.setAnswer({ ...a, answer: 'no' })
    expect(await repo.answers()).toEqual([{ ...a, answer: 'no' }])
    await repo.removeAnswer(a.key)
    expect(await repo.answers()).toEqual([])
  })
  it('round-trips through a backup, and a wipe removes it', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.setAnswer(a)
    const json = await exportBackup(repo)
    await repo.wipe()
    expect(await repo.answers()).toEqual([])
    expect(await importBackup(repo, json)).toEqual({ ok: true })
    expect(await repo.answers()).toEqual([a])
  })
})

describe('Design 16 (#204): soft asks, phrases that may not be needed, and sponsorship', () => {
  const r = (text: string, tier: Requirement['tier'] = 'gate'): Requirement => ({ id: text, text, tier, quote: text })
  it('reads years and degrees as soft asks: never asked, never a Skip', () => {
    expect(isSoftAsk(r('5+ years of operations experience'))).toBe(true)
    expect(isSoftAsk(r("Bachelor's degree required"))).toBe(true)
    expect(isSoftAsk(r('BSc in Computer Science or equivalent'))).toBe(true)
    expect(isSoftAsk(r('Authorized to work in the US'))).toBe(false)
    const degree = r("Bachelor's degree required")
    const out = applyAnswers(
      { items: [{ requirementId: degree.id, result: 'new', recordIds: [], note: '' }], verdict: 'apply', reason: 'x' },
      [degree],
      []
    )
    expect(out.asks).toEqual([])
    expect(out.verdict).toBe('apply')
  })
  it('names posting phrases that may not be needed for the job', () => {
    for (const t of ['Native English speaker', 'Digital native', 'Recent graduate', 'Must lift 50 lb'])
      expect(mayNotBeNeeded(r(t))).toBe(true)
    expect(mayNotBeNeeded(r('Fluent in Spanish'))).toBe(false)
  })
  it('reads what the posting says about sponsorship from its own words', () => {
    const t = (...texts: string[]) => ({ requirements: texts.map((x) => r(x)), knockouts: [] })
    expect(sponsorshipOf(t('We are unable to sponsor visas'))).toEqual({
      says: 'no-sponsor',
      quote: 'We are unable to sponsor visas'
    })
    expect(sponsorshipOf(t('Visa sponsorship is available for this role')).says).toBe('sponsors')
    expect(sponsorshipOf(t('Must be authorized to work in the US'))).toEqual({ says: 'unknown' })
  })
  it('counts "Yes, with adjustments" as yes, for that job only', () => {
    const gate = r('Able to work night shifts')
    expect(meets(gate, 'with-adjustments')).toBe(true)
    const answers: EligibilityAnswer[] = [
      { key: `${answerKey(gate)}@t1`, kind: 'other', asked: gate.text, answer: 'with-adjustments', updatedAt: '' }
    ]
    expect(answerFor(gate, answers, 't1')?.answer).toBe('with-adjustments')
    expect(answerFor(gate, answers, 't2')).toBeUndefined()
  })
})

describe('#295: the degree question and years in a field, kept for one job', () => {
  const r = (text: string, tier: Requirement['tier'] = 'core'): Requirement => ({ id: text, text, tier, quote: text })
  const kept = (key: string, answer: EligibilityAnswer['answer'], roles?: string[]): EligibilityAnswer => ({
    key,
    kind: key.startsWith('degree') ? 'degree' : 'years',
    asked: key,
    answer,
    ...(roles ? { roles } : {}),
    updatedAt: ''
  })
  it('keeps the degree answer under its own kind, for that job only; only Yes takes it off the top gaps', () => {
    const degree = r("Bachelor's degree in business or a related field")
    expect(softKey('degree', degree, 't1')).toBe("degree:bachelor's degree in business or a related field@t1")
    const yes = [kept(softKey('degree', degree, 't1'), 'yes')]
    expect(degreeAnswer(degree, yes, 't1')?.answer).toBe('yes')
    expect(acceptedInstead(degree, yes, 't1')).toBe(true)
    // Another job with the same words is not answered.
    expect(acceptedInstead(degree, yes, 't2')).toBe(false)
    expect(acceptedInstead(degree, [kept(softKey('degree', degree, 't1'), 'no')], 't1')).toBe(false)
    expect(acceptedInstead(degree, [kept(softKey('degree', degree, 't1'), 'not-sure')], 't1')).toBe(false)
    // Not a must-have answer: it never changes a verdict.
    const out = applyAnswers(
      { items: [{ requirementId: degree.id, result: 'new', recordIds: [], note: '' }], verdict: 'apply', reason: 'x' },
      [{ ...degree, tier: 'gate' }],
      [kept(softKey('degree', degree, 't1'), 'no')]
    )
    expect(out.verdict).toBe('apply')
  })
  it('reads the field a years requirement names, and none when it names no field', () => {
    expect(yearsField(r('5+ years in instructional design'))).toBe('instructional design')
    expect(yearsField(r('3 years of experience with Python.'))).toBe('Python')
    expect(yearsField(r('8 years of product management'))).toBe('product management')
    expect(yearsField(r('5+ years of experience'))).toBeUndefined()
    expect(yearsField(r('3+ years experience required'))).toBeUndefined()
    expect(yearsField(r('Experience in instructional design'))).toBeUndefined()
  })
  it('keeps the roles picked for a years requirement, for that job only', () => {
    const years = r('5+ years in instructional design')
    const answers = [kept(softKey('years', years, 't1'), 'yes', ['p1', 'p3'])]
    expect(rolesPicked(years, answers, 't1')).toEqual(['p1', 'p3'])
    expect(rolesPicked(years, answers, 't2')).toBeUndefined()
    expect(rolesPicked(r('5+ years of experience'), answers, 't1')).toBeUndefined()
  })
})
