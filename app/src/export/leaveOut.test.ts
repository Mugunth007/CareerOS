import { describe, expect, it } from 'vitest'
import { RESUME_RECORDS } from '../test/fixtures/resumeFixtures'
import { DOC, readLines, rejected } from '../test/export'
import { toDocx } from './resumeDocx'
import { toPdf } from './resumePdf'
import type { ResumeDoc } from '../model/types'
import {
  arrange,
  bringBack,
  codeLines,
  foldFrom,
  layout,
  leaveOutDates,
  leaveOutRecord,
  needConfirming,
  pageText
} from './resumeModel'

// Leaving things off one resume (#72): the person's choice, stored on the resume, never on a record.
const text = (doc: ResumeDoc) => pageText(layout(doc, RESUME_RECORDS))
const titles = (doc: ResumeDoc) => layout(doc, RESUME_RECORDS).sections.map((s) => s.title)

describe('leaving a role off one resume', () => {
  it('drops its heading and its lines from the page and the files, and does not call them lines that cannot be sent', () => {
    const doc = leaveOutRecord(DOC, 'rec_pos_dash')
    expect(doc.leaveOut).toEqual({ records: ['rec_pos_dash'], dates: [] })
    const t = text(doc)
    expect(t).not.toContain('Product Manager, Dashboards')
    expect(t).not.toContain('Acme Analytics')
    expect(t).not.toContain('Shipped self-serve dashboards')
    expect(t).toContain('Product Manager, Growth')
    const a = arrange(doc, RESUME_RECORDS)
    expect(a.orphans).toEqual([])
    expect(a.leftOut).toEqual([
      { what: 'record', id: 'rec_pos_dash', kind: 'position', label: 'Product Manager, Dashboards at Acme Analytics' }
    ])
    // The stored lines are kept, so bringing the role back brings its lines back.
    expect(doc.lines).toEqual(DOC.lines)
  })
  it('no longer counts its unconfirmed heading or lines in the download count', () => {
    const before = needConfirming(DOC, RESUME_RECORDS)
    // dash: one unconfirmed heading and one unconfirmed line
    expect(needConfirming(leaveOutRecord(DOC, 'rec_pos_dash'), RESUME_RECORDS)).toBe(before - 2)
  })
  it('keeps the remaining lines exactly as they were', () => {
    const before = layout(DOC, RESUME_RECORDS).sections.find((s) => s.title === 'Work Experience')!.groups
    const after = layout(leaveOutRecord(DOC, 'rec_pos_dash'), RESUME_RECORDS).sections.find(
      (s) => s.title === 'Work Experience'
    )!.groups
    expect(after).toEqual(before.slice(0, 2))
  })
})

describe('leaving off dates and years', () => {
  it("prints a position's title and employer with no dates line", () => {
    const page = layout(leaveOutDates(DOC, 'rec_pos_growth'), RESUME_RECORDS)
    const growth = page.sections[1].groups[1]
    expect(growth.entry).toEqual({ title: 'Product Manager, Growth', organization: 'Northwind Labs', dates: '' })
    expect(text(leaveOutDates(DOC, 'rec_pos_growth'))).not.toContain('Mar 2023 - Dec 2024')
    // Order still follows the real dates.
    expect(page.sections[1].groups.map((g) => g.entry?.title)).toEqual(
      layout(DOC, RESUME_RECORDS).sections[1].groups.map((g) => g.entry?.title)
    )
  })
  it('prints a degree or credential without its year, and the rest of its line as the profile has it', () => {
    const doc = leaveOutDates(leaveOutDates(DOC, 'rec_edu_bsc'), 'rec_cred_cpo')
    const t = text(doc)
    expect(t).toContain('BSc, Economics, Lakeshore University\n')
    expect(t).not.toContain('Lakeshore University, 2018')
    expect(t).toContain('Certified Product Owner, Product Practice Council')
    expect(t).not.toContain('Product Practice Council, 2025')
    expect(t).toContain('Master of Business Administration, Lakeshore University, 2023')
    expect(arrange(doc, RESUME_RECORDS).leftOut.map((i) => [i.what, i.id])).toEqual([
      ['dates', 'rec_edu_bsc'],
      ['dates', 'rec_cred_cpo']
    ])
  })
})

describe('removing generated education and credential lines (#8)', () => {
  it('leaves the line out, and the section when it was the only one', () => {
    const doc = leaveOutRecord(DOC, 'rec_cred_cpo')
    expect(titles(doc)).not.toContain('Certifications')
    expect(codeLines(RESUME_RECORDS, doc.leaveOut).map((l) => l.restsOn[0])).toEqual(['rec_edu_mba', 'rec_edu_bsc'])
    const edu = leaveOutRecord(leaveOutRecord(DOC, 'rec_edu_mba'), 'rec_edu_bsc')
    expect(titles(edu)).not.toContain('Education')
  })
  it('marks each education and credentials line as one the person can leave out, with or without a year', () => {
    const a = arrange(leaveOutDates(DOC, 'rec_edu_bsc'), RESUME_RECORDS)
    const edu = a.sections.find((s) => s.section === 'education')!.groups[0].lines
    expect(edu.map((l) => l.leavable)).toEqual([
      { id: 'rec_edu_mba', kind: 'education', hasYear: true },
      { id: 'rec_edu_bsc', kind: 'education', hasYear: false }
    ])
  })
})

describe('folding earlier roles', () => {
  it('prints the chosen role and every older one under Earlier Experience, one line each, with no dates or lines', () => {
    const doc = foldFrom(DOC, 'rec_pos_growth')
    const page = layout(doc, RESUME_RECORDS)
    expect(page.sections.map((s) => s.title)).toEqual([
      'Professional Summary',
      'Work Experience',
      'Earlier Experience',
      'Skills',
      'Education',
      'Certifications'
    ])
    expect(page.sections[1].groups.map((g) => g.entry?.title)).toEqual(['Senior Product Manager, Monetization'])
    expect(page.sections[2]).toEqual({
      title: 'Earlier Experience',
      style: 'paragraphs',
      groups: [{ lines: ['Product Manager, Growth, Northwind Labs', 'Product Manager, Dashboards, Acme Analytics'] }]
    })
    const t = pageText(page)
    expect(t).not.toContain('Raised trial-to-active')
    for (const dates of ['Mar 2023 - Dec 2024', 'Jan 2022 - Feb 2023']) expect(t).not.toContain(dates)
    expect(arrange(doc, RESUME_RECORDS).orphans).toEqual([])
    expect(arrange(doc, RESUME_RECORDS).leftOut).toEqual([
      {
        what: 'fold',
        id: 'rec_pos_growth',
        kind: 'position',
        label: 'Product Manager, Growth at Northwind Labs',
        count: 2
      }
    ])
  })
  it('does not print a folded role that was also left out, and a new fold replaces the old one', () => {
    const doc = foldFrom(leaveOutRecord(DOC, 'rec_pos_dash'), 'rec_pos_growth')
    expect(layout(doc, RESUME_RECORDS).sections[2].groups[0].lines).toEqual(['Product Manager, Growth, Northwind Labs'])
    expect(foldFrom(doc, 'rec_pos_dash').leaveOut?.foldFrom).toBe('rec_pos_dash')
  })
  it('counts an unconfirmed folded role in the download count', () => {
    // growth is confirmed, dash is not: dash's heading and line go, its folded line counts once
    const before = needConfirming(DOC, RESUME_RECORDS)
    expect(needConfirming(foldFrom(DOC, 'rec_pos_growth'), RESUME_RECORDS)).toBe(before - 1)
  })
})

describe('bringing things back', () => {
  it('puts the page back exactly as it was, and stores the resume without leaveOut when nothing is left out', () => {
    let doc = foldFrom(leaveOutDates(leaveOutRecord(DOC, 'rec_cred_cpo'), 'rec_edu_bsc'), 'rec_pos_dash')
    for (const item of arrange(doc, RESUME_RECORDS).leftOut) doc = bringBack(doc, item)
    expect(doc).toEqual(DOC)
    expect('leaveOut' in doc).toBe(false)
    expect(text(doc)).toBe(text(DOC))
  })
  it('has no effect, and lists nothing, for a record that was rejected since', () => {
    const records = rejected('rec_pos_dash')
    const doc = leaveOutRecord(foldFrom(DOC, 'rec_pos_dash'), 'rec_pos_dash')
    expect(arrange(doc, records).leftOut).toEqual([])
    expect(pageText(layout(doc, records))).toBe(pageText(layout(DOC, records)))
  })
})

describe('the files', () => {
  it('Word and PDF read back with the choices applied, the folded roles one per line under Earlier Experience', async () => {
    const doc = leaveOutDates(foldFrom(DOC, 'rec_pos_dash'), 'rec_edu_bsc')
    const page = layout(doc, RESUME_RECORDS)
    const pdf = await toPdf(page)
    if (!pdf.ok) throw new Error('expected a pdf')
    for (const lines of [await readLines(await toDocx(page), 'r.docx'), await readLines(pdf.blob, 'r.pdf')]) {
      const at = lines.indexOf('Earlier Experience')
      expect(at).toBeGreaterThan(0)
      expect(lines[at + 1]).toBe('Product Manager, Dashboards, Acme Analytics')
      expect(lines[at + 2]).toBe('Skills')
      expect(lines).not.toContain('Jan 2022 - Feb 2023')
      expect(lines).toContain('BSc, Economics, Lakeshore University')
      expect(lines).toContain('Mar 2023 - Dec 2024')
    }
  })
})
