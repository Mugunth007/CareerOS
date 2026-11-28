import { loadDocx } from '../libs'
import { RESUME_LANG, entryLines, type ResumePage } from './resumeModel'

const FONT = 'Georgia'
const MARGIN = 1080 // 0.75 inch, in twentieths of a point
const BULLETS = 'bullets'

/**
 * Word: Letter, one column, real heading paragraphs, each position's title, employer and dates on lines of their own, a real bullet list for experience lines, one serif font.
 * No tables, text boxes, columns, images, headers or footers: applicant systems misread them.
 * The language is set on the default run (every paragraph inherits it) and in the core properties.
 */
export async function toDocx(page: ResumePage): Promise<Blob> {
  const { AlignmentType, Document, HeadingLevel, LevelFormat, Packer, Paragraph, TextRun } = await loadDocx()
  const clean = (s: string) => s.replace(/\s+/g, ' ').trim()
  const para = (text: string, after = 80) => new Paragraph({ spacing: { after }, children: [new TextRun(clean(text))] })

  const children: InstanceType<typeof Paragraph>[] = [
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(clean(page.name))] })
  ]
  if (page.contact) children.push(para(page.contact, 160))
  for (const s of page.sections) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(s.title)] }))
    for (const g of s.groups) {
      // Title, employer and dates each in a paragraph of its own, so a parser reads three strings, not one to split.
      if (g.entry) {
        const [title, ...rest] = entryLines(g.entry)
        children.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(clean(title))] }))
        for (const part of rest)
          children.push(new Paragraph({ keepNext: true, spacing: { after: 20 }, children: [new TextRun(clean(part))] }))
      }
      if (s.style === 'inline') {
        if (g.lines.length > 0) children.push(para(g.lines.join(', ')))
      } else if (s.style === 'bullets') {
        for (const l of g.lines)
          children.push(
            new Paragraph({
              numbering: { reference: BULLETS, level: 0 },
              spacing: { after: 40 },
              children: [new TextRun(clean(l))]
            })
          )
      } else {
        for (const l of g.lines) children.push(para(l))
      }
    }
  }

  const heading = (id: string, name: string, size: number, before: number, after: number) => ({
    id,
    name,
    basedOn: 'Normal',
    next: 'Normal',
    quickFormat: true,
    run: { font: FONT, size, bold: true, color: '000000' },
    paragraph: { spacing: { before, after }, keepNext: true }
  })
  const title = `${clean(page.name)} resume`
  const creator = clean(page.name) || 'Resume'
  const doc = new Document({
    title,
    creator,
    styles: {
      default: { document: { run: { font: FONT, size: 21, language: { value: RESUME_LANG } } } },
      paragraphStyles: [
        heading('Heading1', 'Heading 1', 34, 0, 60),
        heading('Heading2', 'Heading 2', 24, 220, 80),
        heading('Heading3', 'Heading 3', 21, 120, 40)
      ]
    },
    numbering: {
      config: [
        {
          reference: BULLETS,
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 360, hanging: 260 } } }
            }
          ]
        }
      ]
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN }
          }
        },
        children
      }
    ]
  })
  // docx writes no dc:language, so the core properties are written here in its place.
  return Packer.toBlob(doc, false, [{ path: 'docProps/core.xml', data: coreXml(title, creator) }])
}

const xmlText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function coreXml(title: string, creator: string): string {
  const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"' +
    ' xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"' +
    ' xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
    `<dc:title>${xmlText(title)}</dc:title>` +
    `<dc:creator>${xmlText(creator)}</dc:creator>` +
    `<dc:language>${RESUME_LANG}</dc:language>` +
    `<dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>` +
    `<dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>` +
    '</cp:coreProperties>'
  )
}
