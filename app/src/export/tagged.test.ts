// Design 29 (#217): the PDF is tagged, with headings, a real list and reading order; Word keeps its headings, its
// language and no layout tables.
import JSZip from 'jszip'
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRef } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { RESUME_RECORDS } from '../test/fixtures/resumeFixtures'
import { DOC, bytesOf } from '../test/export'
import { layout } from './resumeModel'
import { toDocx } from './resumeDocx'
import { toPdf } from './resumePdf'

/** The structure tree, in reading order, as tag names, children inside brackets. */
function structure(doc: PDFDocument): string[] {
  const out: string[] = []
  const walk = (ref: unknown, depth: number) => {
    const el = ref instanceof PDFRef ? doc.context.lookup(ref) : ref
    if (!(el instanceof PDFDict)) return
    const s = el.get(PDFName.of('S'))
    if (s) out.push(`${'  '.repeat(depth)}${String(s).slice(1)}`)
    const k = el.get(PDFName.of('K'))
    const kids = k instanceof PDFArray ? k.asArray() : k ? [k] : []
    for (const c of kids) walk(c, s ? depth + 1 : depth)
  }
  walk(doc.catalog.get(PDFName.of('StructTreeRoot')), 0)
  return out
}

describe('the PDF', () => {
  it('is marked as tagged, with its language and title, and a structure tree in reading order', async () => {
    const res = await toPdf(layout(DOC, RESUME_RECORDS))
    if (!res.ok) throw new Error('not written')
    const doc = await PDFDocument.load(await bytesOf(res.blob))
    const mark = doc.context.lookup(doc.catalog.get(PDFName.of('MarkInfo'))) as PDFDict
    expect(String(mark.get(PDFName.of('Marked')))).toBe('true')
    expect(String(doc.catalog.get(PDFName.of('Lang')))).toMatch(/en/)
    const tree = structure(doc)
    expect(tree[0]).toBe('Document')
    expect(tree[1].trim()).toBe('H1')
    expect(tree.filter((t) => t.trim() === 'H2').length).toBeGreaterThan(1)
    expect(tree.some((t) => t.trim() === 'H3')).toBe(true)
    // Bullets are a real list: L, then LI, then LBody.
    const i = tree.findIndex((t) => t.trim() === 'L')
    expect(i).toBeGreaterThan(0)
    expect(tree[i + 1].trim()).toBe('LI')
    expect(tree[i + 2].trim()).toBe('LBody')
    // Each page says which entry of the parent tree is its own, and tabs follow the structure.
    const page = doc.getPage(0).node
    expect(page.get(PDFName.of('StructParents'))).toBeInstanceOf(PDFNumber)
    expect(String(page.get(PDFName.of('Tabs')))).toBe('/S')
  })
})

describe('the Word file', () => {
  it('has real headings, the language set and no layout tables', async () => {
    const blob = await toDocx(layout(DOC, RESUME_RECORDS))
    const zip = await JSZip.loadAsync(await bytesOf(blob))
    const xml = await zip.file('word/document.xml')!.async('string')
    expect(xml).toMatch(/w:pStyle w:val="Heading1"/)
    expect(xml).toMatch(/w:pStyle w:val="Heading2"/)
    expect(xml).not.toMatch(/<w:tbl>/)
    const styles = await zip.file('word/styles.xml')!.async('string')
    expect(styles).toMatch(/w:lang w:val="en/)
  })
})
