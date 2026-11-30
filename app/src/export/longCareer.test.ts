import { describe, expect, it } from 'vitest'
import { assessFit } from '../ai/tasks/assessFit'
import { writeResume } from '../ai/tasks/writeResume'
import { createResumeStore } from '../features/resume/resumeStore'
import { fakeRuntime, seededRepo } from '../test/builders'
import { LONG_DOC, LONG_FIT, LONG_RECORDS, LONG_TARGET } from '../test/fixtures/longCareerFixtures'
import { arrange, layout, pageText } from './resumeModel'
import { toPdf } from './resumePdf'

const pagesOf = async (page: ReturnType<typeof layout>) => {
  const r = await toPdf(page)
  if (!r.ok) throw new Error('expected a pdf')
  return r.pages
}

// Done when (#72): a 30-year career can produce a two-page resume without rejecting any fact.
describe('a 30-year career', () => {
  it('runs over two pages with every role in full', async () => {
    const page = layout(LONG_DOC, LONG_RECORDS)
    expect(page.sections[1].groups).toHaveLength(12)
    expect(await pagesOf(page)).toBeGreaterThan(2)
  })

  it('fits on two pages once older roles are folded and graduation years left off, and no fact or fit input changes', async () => {
    const rt = fakeRuntime()
    const repo = await seededRepo(rt, {
      targets: [LONG_TARGET],
      records: LONG_RECORDS,
      fitReads: [LONG_FIT]
    })
    await repo.resumes.put(LONG_DOC)
    const fitPrompt = async () =>
      assessFit.prompt({ target: LONG_TARGET, records: await repo.records.all(), direction: null, answers: [] })
    const resumePrompt = async () =>
      writeResume.prompt({ target: LONG_TARGET, fit: LONG_FIT, records: await repo.records.all() })
    const recordsBefore = await repo.records.all()
    const fitBefore = await fitPrompt()
    const resumeBefore = await resumePrompt()

    const store = createResumeStore(repo, rt, LONG_TARGET.id)
    await store.getState().load()
    // Everything from 2007 back (eight roles) folds into Earlier Experience; the graduation years go.
    await store.getState().fold('pos_4')
    await store.getState().leaveOutDates('edu_ms')
    await store.getState().leaveOutDates('edu_bs')
    expect(store.getState().saveError).toBeNull()

    const doc = (await repo.resumes.get(LONG_DOC.id))!
    expect(doc.leaveOut).toEqual({ records: [], dates: ['edu_ms', 'edu_bs'], foldFrom: 'pos_4' })
    const page = layout(doc, LONG_RECORDS)
    expect(await pagesOf(page)).toBeLessThanOrEqual(2)

    const text = pageText(page)
    expect(text).toContain('Earlier Experience')
    expect(text).toContain('Senior Software Engineer, Corvid Telecom')
    expect(text).toContain('Computer Lab Assistant, Granite Office Supply')
    for (const old of ['1996', '1997', '1999', '2001', '2004', '2007', '1995', '2003']) expect(text).not.toContain(old)
    // What is still shown in full is exact: the four newest roles with their dates and every one of their lines.
    expect(text).toContain('Vice President of Engineering\nHarbor Freight Systems\nApr 2021 - Present')
    expect(page.sections[1].groups.map((g) => g.lines)).toEqual(
      layout(LONG_DOC, LONG_RECORDS)
        .sections[1].groups.slice(0, 4)
        .map((g) => g.lines)
    )
    expect(arrange(doc, LONG_RECORDS).leftOut.map((i) => i.what)).toEqual(['fold', 'dates', 'dates'])

    // No fact was rejected or changed, and neither the fit read nor Claude's resume prompt sees any of it.
    expect(await repo.records.all()).toEqual(recordsBefore)
    expect((await repo.records.all()).some((r) => r.prov.review === 'rejected')).toBe(false)
    expect(await fitPrompt()).toBe(fitBefore)
    expect(await resumePrompt()).toBe(resumeBefore)
    expect(await repo.fitReads.all()).toEqual([{ ...LONG_FIT, rev: 1 }])
  })
})
