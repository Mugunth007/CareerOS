import { loadPdfLib } from '../libs'
import { RESUME_LANG, entryLines, type ResumePage } from './resumeModel'

/** `where`: the character that cannot be written is in the person's name, or somewhere else in the resume. */
export type PdfResult =
  { ok: true; blob: Blob; pages: number } | { ok: false; reason: 'unsupported-characters'; where: 'name' | 'resume' }

const W = 612
const H = 792
const M = 54 // 0.75 inch
const BODY = 10.5
const LEAD = 13.5
const INDENT = 14

/**
 * PDF: the same text and order as the Word file, drawn as text in the standard Times fonts (never an image).
 * It is tagged (PRD 12.1, #217): a structure tree with the name as H1, each section as H2, each role as H3, lines as P,
 * and bullets as a real list (L, LI, LBody), in reading order; the bullet glyphs are artifacts. It declares its language
 * and title, and asks viewers to show the title. No layout tables. Pages are added as the text needs them; the caller
 * says whether that is more than two.
 * Returns `unsupported-characters` when any character is outside what the standard font can write.
 */
export async function toPdf(page: ResumePage): Promise<PdfResult> {
  const {
    PDFDocument,
    StandardFonts,
    rgb,
    PDFName,
    PDFNumber,
    PDFOperator,
    PDFOperatorNames,
    beginMarkedContent,
    endMarkedContent
  } = await loadPdfLib()
  const pdf = await PDFDocument.create()
  const regular = await pdf.embedFont(StandardFonts.TimesRoman)
  const bold = await pdf.embedFont(StandardFonts.TimesRomanBold)
  const clean = (s: string) => s.normalize('NFC').replace(/\s+/g, ' ').trim()
  const writable = (s: string) => {
    try {
      regular.encodeText(s)
      return true
    } catch {
      return false
    }
  }

  // Every string that will be drawn, checked before anything is.
  if (!writable(clean(page.name))) return { ok: false, reason: 'unsupported-characters', where: 'name' }
  const strings = [
    page.contact,
    ...page.sections.flatMap((s) => [
      s.title,
      ...s.groups.flatMap((g) => [...(g.entry ? entryLines(g.entry) : []), ...g.lines])
    ]),
    '•'
  ]
  if (!strings.every((s) => writable(clean(s)))) return { ok: false, reason: 'unsupported-characters', where: 'resume' }

  pdf.setTitle(`${clean(page.name)} resume`, { showInWindowTitleBar: true })
  pdf.setLanguage(RESUME_LANG)
  // The structure tree: a Document element under the root, each element's marked content listed per page.
  const ctx = pdf.context
  const tree = ctx.obj({ Type: 'StructTreeRoot' })
  const treeRef = ctx.register(tree)
  type Ref = ReturnType<typeof ctx.register>
  const kids = new Map<Ref, ReturnType<typeof ctx.obj>>()
  const tags = new Map<Ref, string>()
  const element = (tag: string, parent: Ref): Ref => {
    const k = ctx.obj([])
    const ref = ctx.register(ctx.obj({ Type: 'StructElem', S: tag, P: parent, K: k }))
    kids.set(ref, k)
    tags.set(ref, tag)
    ;(kids.get(parent) as unknown as { push: (x: unknown) => void } | undefined)?.push(ref)
    return ref
  }
  const rootKids = ctx.obj([])
  kids.set(treeRef, rootKids)
  tree.set(PDFName.of('K'), rootKids)
  const docRef = element('Document', treeRef)
  const pages: { ref: Ref; marks: Ref[] }[] = []
  const newPage = () => {
    const p = pdf.addPage([W, H])
    p.node.set(PDFName.of('StructParents'), PDFNumber.of(pages.length))
    p.node.set(PDFName.of('Tabs'), PDFName.of('S'))
    pages.push({ ref: p.ref, marks: [] })
    return p
  }
  /** Draws with the content marked as belonging to `el`, on whichever page it lands. */
  const mark = (el: Ref, run: () => void) => {
    const here = pages[pages.length - 1]
    const mcid = here.marks.length
    here.marks.push(el)
    pg.pushOperators(
      // BDC takes the tag and an inline properties dictionary; pdf-lib writes a dictionary inline as it is.
      PDFOperator.of(PDFOperatorNames.BeginMarkedContentSequence, [
        PDFName.of(tags.get(el) ?? 'P'),
        ctx.obj({ MCID: mcid }) as unknown as ReturnType<typeof PDFName.of>
      ])
    )
    run()
    pg.pushOperators(endMarkedContent())
    ;(kids.get(el) as unknown as { push: (x: unknown) => void }).push(
      ctx.obj({ Type: 'MCR', Pg: here.ref, MCID: mcid })
    )
  }
  /** Draws something that is not content, such as a bullet glyph, as an artifact a screen reader skips. */
  const artifact = (run: () => void) => {
    pg.pushOperators(beginMarkedContent('Artifact'))
    run()
    pg.pushOperators(endMarkedContent())
  }

  let pg = newPage()
  let y = H - M
  const black = rgb(0, 0, 0)

  const wrap = (text: string, font: typeof regular, size: number, width: number): string[] => {
    const out: string[] = []
    let line = ''
    const fits = (s: string) => font.widthOfTextAtSize(s, size) <= width
    for (const word of clean(text).split(' ')) {
      const tryLine = line ? `${line} ${word}` : word
      if (fits(tryLine)) {
        line = tryLine
        continue
      }
      if (line) out.push(line)
      let rest = word
      while (!fits(rest)) {
        // a word wider than the line, such as a long address
        let n = rest.length - 1
        while (n > 1 && !fits(rest.slice(0, n))) n--
        out.push(rest.slice(0, n))
        rest = rest.slice(n)
      }
      line = rest
    }
    if (line) out.push(line)
    return out
  }
  const room = (need: number) => {
    if (y - need < M) {
      pg = newPage()
      y = H - M
    }
  }
  const draw = (
    text: string,
    font: typeof regular,
    size: number,
    el: Ref,
    o: { x?: number; before?: number; after?: number; keep?: number; bullet?: boolean } = {}
  ) => {
    const x = (o.x ?? 0) + M
    const width = W - M - x + (o.bullet ? 0 : 0) - (o.bullet ? INDENT : 0)
    const lines = wrap(text, font, size, width)
    const lead = size >= 11 ? size * 1.25 : LEAD
    y -= o.before ?? 0
    room(lead * Math.min(lines.length, 2) + (o.keep ?? 0))
    lines.forEach((l, i) => {
      room(lead)
      y -= lead
      if (o.bullet && i === 0) artifact(() => pg.drawText('•', { x, y, size, font: regular, color: black }))
      mark(el, () => pg.drawText(l, { x: o.bullet ? x + INDENT : x, y, size, font, color: black }))
    })
    y -= o.after ?? 0
  }

  draw(page.name, bold, 17, element('H1', docRef), { after: 2 })
  if (page.contact) draw(page.contact, regular, 9.5, element('P', docRef), { after: 6 })
  for (const s of page.sections) {
    draw(s.title, bold, 12, element('H2', docRef), { before: 8, after: 3, keep: LEAD * 2 })
    for (const g of s.groups) {
      // Title, employer and dates each on a line of their own, kept with the first bullet below them.
      if (g.entry) {
        const [title, ...rest] = entryLines(g.entry)
        draw(title, bold, BODY, element('H3', docRef), { before: 3, keep: LEAD * (rest.length + 1) })
        rest.forEach((part, i) =>
          draw(part, regular, BODY, element('P', docRef), {
            after: i === rest.length - 1 ? 2 : 0,
            keep: LEAD * (rest.length - i)
          })
        )
      }
      if (s.style === 'inline') {
        if (g.lines.length > 0) draw(g.lines.join(', '), regular, BODY, element('P', docRef), { after: 2 })
      } else if (s.style === 'bullets' && g.lines.length > 0) {
        const list = element('L', docRef)
        for (const l of g.lines)
          draw(l, regular, BODY, element('LBody', element('LI', list)), { bullet: true, after: 2 })
      } else {
        for (const l of g.lines) draw(l, regular, BODY, element('P', docRef), { after: 2 })
      }
    }
  }

  // Each page's marked content, by MCID, so a reader can find the element from the page (the parent tree).
  tree.set(PDFName.of('ParentTree'), ctx.register(ctx.obj({ Nums: pages.flatMap((p, i) => [i, ctx.obj(p.marks)]) })))
  tree.set(PDFName.of('ParentTreeNextKey'), PDFNumber.of(pages.length))
  pdf.catalog.set(PDFName.of('StructTreeRoot'), treeRef)
  pdf.catalog.set(PDFName.of('MarkInfo'), ctx.obj({ Marked: true }))

  const bytes = await pdf.save({ useObjectStreams: false })
  return { ok: true, blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }), pages: pdf.getPageCount() }
}
