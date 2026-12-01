// Draft messages built by code (PRD 9.10, docs/specs/chat.md): templates, the facts they rest on, and the rules.
import { describe, expect, it } from 'vitest'
import type { Rec, Target } from '../../model/types'
import { RECORDS, TARGET } from '../../test/fixtures/fitFixtures'
import { withYears } from './copy'
import {
  buildDraft,
  checkEdit,
  contactAt,
  draftFacts,
  draftRules,
  resolveDraft,
  sameCompany,
  newField,
  strongest,
  type DraftCard
} from './drafts'

const TODAY = new Date('2026-11-28T12:00:00')
const confirmed = (r: Rec): Rec => ({ ...r, prov: { ...r.prov, review: 'confirmed' } })
const ach = (id: string, text: string, over: Partial<Rec> = {}): Rec =>
  ({
    id,
    kind: 'achievement',
    positionId: 'rec_pos_growth',
    text,
    numbers: [],
    prov: { sourceId: 'src_resume', quote: text, review: 'confirmed' },
    updatedAt: '',
    ...over
  }) as Rec
const ALL_OK = [
  ...RECORDS.map((r) => (r.kind === 'skill' && r.name === 'Kubernetes' ? r : confirmed(r))),
  ach('rec_ach_conv', 'Raised trial-to-active conversion by 18%', { numbers: ['18%'] } as Partial<Rec>)
]
const JOB: Target = { ...TARGET, url: 'https://boards.acme.example/jobs/4012' }
const card = (over: Partial<DraftCard> = {}): DraftCard => ({
  kind: 'who',
  targetId: JOB.id,
  facts: [],
  leftOut: [],
  ...over
})

function draft(
  c: DraftCard,
  records: Rec[] = ALL_OK,
  target: Target = JOB,
  to = c.kind === 'referral' ? { name: 'Priya Shah' } : null
) {
  const paras = buildDraft(c, { target, to, records, today: TODAY })
  const r = resolveDraft(paras, c, records)
  return { r, rules: draftRules(c, c.edited ?? r.text, r, { target, to }) }
}
const failing = (rules: { state: string; text: string }[]) => rules.filter((x) => x.state !== 'ok').map((x) => x.text)

describe('choosing the facts a draft rests on', () => {
  it('ranks achievements simply: confirmed, then with a figure, then from the newest role, then shorter', () => {
    const recs: Rec[] = [
      ...RECORDS,
      ach('a_plain', 'Ran the weekly pricing review'),
      ach('a_fig', 'Cut churn by 12%', { numbers: ['12%'] } as Partial<Rec>),
      ach('a_un', 'Grew revenue 40%', { prov: { sourceId: 's', quote: 'q', review: 'unreviewed' } } as Partial<Rec>),
      ach('a_words', 'Cut churn by 12% for subscribers', { bridgeOf: 'a_fig' } as Partial<Rec>),
      ach('a_no', 'Shipped 9 releases', { prov: { sourceId: 's', quote: 'q', review: 'rejected' } } as Partial<Rec>)
    ]
    expect(strongest(recs, 3).map((a) => a.id)).toEqual(['a_fig', 'a_plain', 'a_un'])
  })

  it('a referral ask rests on the most recent role and two achievements; the notes rest on none', () => {
    expect(draftFacts('referral', ALL_OK)).toEqual(['rec_pos_senior', 'rec_ach_conv', 'rec_ach_pricing'])
    expect(draftFacts('who', ALL_OK)).toEqual([])
    expect(draftFacts('informational', ALL_OK)).toEqual([])
  })

  it('a follow-up rests on no achievement: it asks the person for a real update since they applied (#446)', () => {
    expect(draftFacts('follow-up', ALL_OK)).toEqual([])
  })
})

describe('the “who do you know?” note', () => {
  it('names the company and the kind of role, asks only for a name, and uses no facts', () => {
    const { r, rules } = draft(card())
    expect(r.text).toContain(
      'I’m looking at a Senior Product Manager, Payments role at Acme. Do you know anyone who works there?'
    )
    expect(r.text).toMatch(/^Hi \[first name\],/)
    expect(r.facts).toEqual([])
    expect(failing(rules)).toEqual([])
  })

  it('an edit that asks for a referral no longer holds', () => {
    const { r } = draft(card())
    const edited = `${r.text}\n\nCould you refer me?`
    expect(failing(draft(card({ edited })).rules)).toEqual(['Asks for more than a name'])
  })
})

describe('the referral ask', () => {
  const c = card({ kind: 'referral', facts: draftFacts('referral', ALL_OK) })

  it('has the job link, a two-line summary from confirmed facts with the years counted by code, one ask and an easy no', () => {
    const { r, rules } = draft(c)
    expect(r.text).toContain('Hi Priya,')
    expect(r.text).toContain('https://boards.acme.example/jobs/4012. Would you be willing to refer me for it?')
    expect(r.text).toContain(
      'A summary you can forward: “I’m a Senior Product Manager, Monetization at Northwind Labs, with almost 5 years of experience. Raised trial-to-active conversion by 18%. Led the migration to usage-based pricing.”'
    )
    expect(r.text).toContain('I can send my resume, and the posting is linked above.')
    expect(r.text).toContain('If now isn’t a good time, that’s completely fine.')
    expect(r.text).toMatch(/Thanks,\nJordan$/)
    expect(failing(rules)).toEqual([])
    expect(rules[0].text).toMatch(/^\d+ of 100 words$/)
  })

  it('says why the person fits, resting on a confirmed skill a core requirement names (#446)', () => {
    const sql: Rec = {
      id: 'rec_skill_sql2',
      kind: 'skill',
      name: 'Looker',
      prov: { sourceId: 'src_resume', quote: 'Looker', review: 'confirmed' },
      updatedAt: ''
    } as Rec
    const job: Target = {
      ...JOB,
      requirements: [
        ...JOB.requirements,
        { id: 'req_looker', text: 'Builds Looker dashboards', tier: 'core', quote: 'Looker' }
      ]
    }
    const { r, rules } = draft(c, [...ALL_OK, sql], job)
    expect(r.text).toContain('The role asks for Looker, which I have.')
    expect(r.facts).toContain('rec_skill_sql2')
    expect(failing(rules)).toEqual([])
    // An unconfirmed skill is never the fit line.
    const unconfirmed = { ...sql, prov: { ...sql.prov, review: 'unreviewed' } } as Rec
    expect(draft(c, [...ALL_OK, unconfirmed], job).r.text).not.toContain('The role asks for')
  })

  it('says "almost" within three months of the next year, and never rounds up (#471)', () => {
    expect(withYears(4, 59)).toBe(', with almost 5 years of experience.')
    expect(withYears(4, 56)).toBe(', with 4 years of experience.')
    expect(withYears(1, 12)).toBe(', with 1 year of experience.')
    expect(withYears(20, 249)).toBe(', with more than 15 years of experience.')
  })

  it('caps the years at "more than 15": a 30-year career never prints 30 (#436)', () => {
    const old: Rec = {
      id: 'rec_pos_first',
      kind: 'position',
      organization: 'Contoso',
      title: 'Analyst',
      start: '1996-01',
      end: '2019-06',
      prov: { sourceId: 'src_resume', quote: 'Analyst, Contoso, 1996 - 2019', review: 'confirmed' },
      updatedAt: ''
    } as Rec
    const { r } = draft(c, [...ALL_OK, old])
    expect(r.text).toContain('with more than 15 years of experience.')
    expect(r.text).not.toMatch(/\b(2\d|30|31) years\b/)
  })

  it('a sentence resting on an unconfirmed fact waits, and is not in the text until it is confirmed or left out', () => {
    const recs = ALL_OK.map((x) =>
      x.id === 'rec_ach_pricing' ? { ...x, prov: { ...x.prov, review: 'unreviewed' as const } } : x
    )
    const { r, rules } = draft(c, recs)
    expect(r.state.get('rec_ach_pricing')).toBe('confirm')
    expect(r.pending).toBe(1)
    expect(r.text).not.toContain('usage-based')
    expect(failing(rules)).toEqual(['Confirmed facts only: 1 sentence waits on you'])
    const left = draft({ ...c, leftOut: ['rec_ach_pricing'] }, recs)
    expect(left.r.pending).toBe(0)
    expect(left.r.state.get('rec_ach_pricing')).toBe('left')
    expect(failing(left.rules)).toEqual([])
  })

  it('a sentence resting on a rejected fact fails the line rules: it is left out, and the card says so', () => {
    const recs = ALL_OK.map((x) =>
      x.id === 'rec_ach_pricing' ? { ...x, prov: { ...x.prov, review: 'rejected' as const } } : x
    )
    const { r, rules } = draft(c, recs)
    expect(r.failed).toEqual(['rejected-record'])
    expect(r.text).not.toContain('usage-based')
    expect(failing(rules)).toEqual(['Part of this was left out. See why.'])
  })

  it('without the job link, the rule waits on the person; over 100 words, it says to cut', () => {
    const noLink = draft(c, ALL_OK, TARGET)
    expect(noLink.r.text).toContain('[the job link or requisition ID]')
    expect(failing(noLink.rules)).toEqual(['Needs the job link or requisition ID: add it with Edit'])
    const long =
      'Led the migration to usage-based pricing across every plan, region and channel for many enterprise and mid-market customers'
    const recs = ALL_OK.map((x) =>
      x.id === 'rec_ach_pricing' && x.kind === 'achievement' ? { ...x, text: `${long} ${long} ${long}` } : x
    )
    expect(failing(draft(c, recs).rules)[0]).toMatch(/^\d+ of 100 words: cut it to 100 or fewer$/)
  })
})

describe('the informational-interview request and the follow-up', () => {
  it('a cold note asks about their work, never for a job', () => {
    const { r, rules } = draft(card({ kind: 'informational' }))
    expect(r.text).toContain('tell me what your work on the team is like day to day?')
    expect(failing(rules)).toEqual([])
  })

  it('a follow-up names the role and the day applied, adds one new true thing, and keeps to 80 words', () => {
    const c = card({ kind: 'follow-up', newThing: 'I finished a payments course', appliedOn: '2026-11-15' })
    const { r, rules } = draft(c)
    expect(r.text).toContain('I applied for the Senior Product Manager, Payments role at Acme on 15 November 2026.')
    expect(r.text).toContain('Since I applied: I finished a payments course.')
    // One specific ask, never "anything else I can send" (#446, #348).
    expect(r.text).toContain('Is there an update on timing, or a good time for a short call?')
    expect(r.text).not.toMatch(/anything else/)
    expect(failing(rules)).toEqual([])
    expect(rules[0].text).toMatch(/of 80 words$/)
  })

  it('without the day applied or a new thing, it asks the person, and the rules wait on them', () => {
    const { r, rules } = draft(card({ kind: 'follow-up' }))
    expect(r.pending).toBe(2)
    expect(failing(rules)).toEqual(['Needs the role and when you applied', 'Needs one new, true thing'])
    const answered = draft(
      card({ kind: 'follow-up', appliedOn: '2026-11-15', newThing: 'I finished a payments course' })
    )
    expect(answered.r.text).toContain('Since I applied: I finished a payments course.')
    expect(failing(answered.rules)).toEqual([])
  })
})

describe('an edit is checked again', () => {
  const c = card({ kind: 'referral', facts: draftFacts('referral', ALL_OK) })
  const { r } = draft(c)
  const rests = ALL_OK.filter((x) => r.facts.includes(x.id))
  const check = (edited: string) =>
    checkEdit(edited, r.text, rests, { target: JOB, to: { name: 'Priya Shah' }, records: ALL_OK })

  it('passes words the draft or its facts already hold, a new greeting and a new sign-off', () => {
    expect(check(r.text)).toBeUndefined()
    expect(check(r.text.replace('Hi Priya,', 'Hello Priya Shah,').replace(/Jordan$/, 'J. Rivera'))).toBeUndefined()
    expect(check(`${r.text}\n\nI would value your view on the team.`)).toBeUndefined()
  })

  it('refuses a figure, a name or a title the facts don’t show', () => {
    expect(check(`${r.text}\n\nI led a team of 40.`)).toBe('number-not-in-records')
    expect(check(`${r.text}\n\nI also worked at Globex.`)).toBe('term-not-in-records')
    expect(check(`${r.text}\n\nI was the director of payments.`)).toBe('term-not-in-records')
  })

  it('refuses a sentence that gives the person the job’s own title at its company, and says why (#222)', () => {
    const claim = `${r.text}\n\nI was ${JOB.role} at ${JOB.company}.`
    expect(check(claim)).toBe('claims-target-job')
    const rules = draftRules({ ...c, edited: claim }, claim, r, {
      target: JOB,
      to: null,
      editProblem: 'claims-target-job'
    })
    expect(failing(rules)).toContain('Your edit gives you the title of the job you’re applying for, at that company')
    expect(check(`${r.text}\n\nI’m applying for the ${JOB.role} role at ${JOB.company}.`)).toBeUndefined()
  })
})

describe('the contact at a job’s company', () => {
  it('matches company names ignoring case, punctuation and “Inc”, and falls back to the name the person put on the job', () => {
    expect(sameCompany('Acme, Inc.', 'acme', [])).toBe(true)
    expect(sameCompany('Acme Analytics', 'Acme', [])).toBe(false)
    const priya = { id: 'c1', name: 'Priya Shah', company: 'ACME Inc', quote: 'q', addedAt: '', updatedAt: '' }
    expect(contactAt(JOB, [priya], [])?.contact?.id).toBe('c1')
    expect(contactAt({ ...JOB, contact: 'Sam Lee' }, [], [])).toEqual({ to: { name: 'Sam Lee' } })
    expect(contactAt(JOB, [], [])).toBeNull()
  })
})

describe('a referral ask from someone changing fields (#468)', () => {
  const ref = card({ kind: 'referral', facts: ['rec_ach_conv'] })
  const build = (wants: string) =>
    resolveDraft(
      buildDraft(ref, { target: JOB, to: { name: 'Priya Shah' }, records: ALL_OK, today: TODAY, wants }),
      ref,
      ALL_OK
    ).text
  it('says where the person is going, in their own words, when it is a new field', () => {
    expect(build('instructional design')).toContain('I’m moving into instructional design.')
  })
  it('says nothing more when what they want shares a word with a title they held', () => {
    expect(newField('a product role in payments', ALL_OK)).toBe(false)
    expect(build('a product role in payments')).not.toContain('moving into')
  })
})
