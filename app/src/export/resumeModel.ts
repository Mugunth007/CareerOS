import { inspectLine, type ResumeProblem } from '../honesty/resumeLines'
import { labelOf } from '../domain/labels'
import type { CredentialStatus, Id, LeaveOut, Position, Rec, ResumeDoc, ResumeLine, Section } from '../model/types'

// The resume as a page: headings come from the profile records, lines from the document.
// Every line is checked again against the records each time the page is made, so a stale line never reaches a file.
// Section titles are the ones applicant tracking systems map, and a position's title, employer and dates are three
// separate strings, so a parser never has to split a fused heading.

/**
 * The language both files declare, so a screen reader and a spell checker read them as English.
 * CareerOS writes resumes in English only and has no language setting, so this is fixed.
 */
export const RESUME_LANG = 'en-US'

/** A part of the page: the stored sections, and Earlier Experience, which only folded positions fill. */
export type PageSection = Section | 'earlier'
const SECTIONS: PageSection[] = ['summary', 'experience', 'earlier', 'skills', 'education', 'credentials']
/** @internal test seam */
export const SECTION_TITLES: Record<PageSection, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  // Folded earlier roles: a heading with "Experience" in it, so a parser still maps it to work history.
  earlier: 'Earlier Experience',
  skills: 'Skills',
  education: 'Education',
  credentials: 'Certifications'
}
/** Lines whose words the person may retype. The others are names from the profile. */
export const EDITABLE: PageSection[] = ['summary', 'experience']

export type Problem = ResumeProblem | 'empty' | 'locked' | 'gone'
export const PROBLEM_WORDS: Record<Problem, string> = {
  'number-not-in-records': "This number isn't in your profile. Add the achievement first, or change the number.",
  'no-basis': 'This line no longer rests on anything in your profile.',
  'unknown-record': 'This line no longer rests on anything in your profile.',
  'wrong-basis': 'This line no longer rests on anything in your profile.',
  'term-not-in-records': "A name or term in this line isn't in your profile. Add it there first, or change the line.",
  'rejected-record': 'This line rests on something you rejected.',
  'not-held':
    'This line says a credential is held, but you marked it in progress, lapsed or expired. Change the line, or its status on Profile.',
  empty: "A line can't be empty. Remove it instead.",
  locked: 'This line comes from your profile. Change it there, or remove it here.',
  gone: "This line isn't in the resume any more."
}

/** The reason in words. A term or spelled-out number that is not in the profile is named. */
export const wordsFor = (problem: Problem, term?: string): string =>
  term && (problem === 'term-not-in-records' || problem === 'number-not-in-records')
    ? `"${term}" isn't in your profile. Add it there first, or change the line.`
    : PROBLEM_WORDS[problem]

type CheckedLine = Omit<ResumeLine, 'id'>
/** A record the person can leave off this resume from where its line is shown, and whether it has a year to leave off. */
interface Leavable {
  id: Id
  kind: 'education' | 'credential'
  hasYear: boolean
}
/**
 * `generated` lines are written from the current records every time and are not stored in the document.
 * `leavable`: an education or credentials line, which the person can leave off, or print without its year.
 */
export interface ArrLine {
  line: ResumeLine
  problem: ResumeProblem | null
  term?: string
  generated?: boolean
  leavable?: Leavable
}
/** A position's heading as three separate strings: the title, the employer and the dates. `dates` may be empty. */
export interface Entry {
  title: string
  organization: string
  dates: string
}
/**
 * `needsConfirm` on a group: its heading comes from a position record the person has not confirmed.
 * `hasDates`: the position has dates the person could leave off (false once they are left off).
 */
interface ArrGroup {
  positionId?: Id
  entry?: Entry
  needsConfirm?: boolean
  hasDates?: boolean
  lines: ArrLine[]
}
export interface ArrSection {
  section: PageSection
  title: string
  groups: ArrGroup[]
}
/**
 * One thing the person left off this resume, with the words for it: a whole record, a record's dates or year, or the
 * earlier roles folded under Earlier Experience (`count` of them, from the role `label` names).
 */
export type LeftOutItem =
  | { what: 'record' | 'dates'; id: Id; kind: 'position' | 'education' | 'credential'; label: string }
  | { what: 'fold'; id: Id; kind: 'position'; label: string; count: number }
/** `headerNeedsConfirm`: the name and contact details come from a person record the person has not confirmed. */
export interface Arranged {
  name: string
  contact: string
  headerNeedsConfirm: boolean
  sections: ArrSection[]
  orphans: ArrLine[]
  /** What the person left off this resume, in page order. Only what still has an effect is listed. */
  leftOut: LeftOutItem[]
}

const byIdOf = (records: Rec[]) => new Map<Id, Rec>(records.map((r) => [r.id, r]))
/**
 * A credential's status lets it print on a resume (#412): held or not set prints as is, a degree assessed as equivalent
 * says so. In progress, lapsed, expired, eligible-only and applied-for stay off: a Certifications line reads as held.
 */
const printable = (s: CredentialStatus | undefined) => !s || s === 'active' || s === 'assessed'
const statusSuffix = (s: CredentialStatus | undefined) => (s === 'assessed' ? ' (assessed as equivalent)' : '')
const live = <T extends Rec['kind']>(records: Rec[], kind: T) =>
  records.filter((r): r is Extract<Rec, { kind: T }> => r.kind === kind && r.prov.review !== 'rejected')

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
type When = { year: string; month?: string } | 'present' | { other: string }
function whenOf(d: string | undefined): When | null {
  const t = (d ?? '').trim()
  if (t === '') return null
  if (t.toLowerCase() === 'present') return 'present'
  const m = /^(\d{4})(?:-(0[1-9]|1[0-2]))?$/.exec(t)
  return m ? { year: m[1], ...(m[2] ? { month: MONTHS[+m[2] - 1] } : {}) } : { other: t }
}
const monthKey = (d: string | undefined, edge: 'start' | 'end'): string => {
  const t = (d ?? '').trim()
  if (/^\d{4}$/.test(t)) return `${t}-${edge === 'end' ? '12' : '01'}`
  return /^\d{4}-\d{2}$/.test(t) ? t : ''
}
const endKey = (p: Position): string =>
  p.end?.trim().toLowerCase() === 'present' ? '9999-99' : monthKey(p.end ?? p.start, 'end')

/**
 * A position's dates as parsers read them: "Jan 2025 - Present", "Mar 2023 - Dec 2024", or "2019 - 2021" when either
 * side has only a year (both sides then show the year, so the two match), with a plain hyphen between spaces.
 * Only one side known: that side alone, with no "From" or "Until" ("Mar 2023", "2024"); "Present" alone for a
 * current role with no start. Nothing is invented: a start with no end is not taken to be current.
 * @internal test seam
 */
export function datesOf(start: string | undefined, end: string | undefined): string {
  const s = whenOf(start)
  const e = whenOf(end)
  const yearOnly = [s, e].some((w) => w && w !== 'present' && 'year' in w && !w.month)
  const words = (w: When | null): string =>
    !w
      ? ''
      : w === 'present'
        ? 'Present'
        : 'other' in w
          ? w.other
          : yearOnly || !w.month
            ? w.year
            : `${w.month} ${w.year}`
  return [words(s), words(e)].filter(Boolean).join(' - ')
}

/** Title, employer and dates, from the position record alone. */
function entryOf(p: Position): Entry {
  // A plain-words title the person typed sits beside the real title, never instead of it.
  const title = p.plainTitle?.trim() ? `${p.title} (${p.plainTitle.trim()})` : p.title
  return { title: title.trim(), organization: p.organization.trim(), dates: datesOf(p.start, p.end) }
}

/** The entry's non-empty strings, one per line: title, employer, dates. */
export const entryLines = (e: Entry): string[] => [e.title, e.organization, e.dates].filter((x) => x !== '')

/** Positions that are not rejected: a current role first, then the newest end, then the newest start. */
function positionsOf(records: Rec[]): Position[] {
  return live(records, 'position')
    .map((p, i) => ({ p, i }))
    .sort(
      (a, b) =>
        endKey(b.p).localeCompare(endKey(a.p)) ||
        monthKey(b.p.start, 'start').localeCompare(monthKey(a.p.start, 'start')) ||
        a.i - b.i
    )
    .map(({ p }) => p)
}

/**
 * The page's header: the person's name, and one line of the contact details that are there. Location, email and phone
 * come from the person record; links only from confirmed link records, the first two saved.
 */
function headerOf(records: Rec[]): { name: string; contact: string; headerNeedsConfirm: boolean } {
  const person = live(records, 'person')[0]
  const links = live(records, 'link')
    .filter((l) => l.prov.review === 'confirmed')
    .map((l, i) => ({ l, i }))
    .sort((a, b) => (a.l.updatedAt < b.l.updatedAt ? -1 : a.l.updatedAt > b.l.updatedAt ? 1 : a.i - b.i))
    .slice(0, 2)
    .map(({ l }) => l.url)
  const contact = [person?.location, person?.email, person?.phone, ...links].filter(
    (x): x is string => !!x && x.trim() !== ''
  )
  return {
    name: person?.name.trim() ?? '',
    contact: contact.join(' · '),
    headerNeedsConfirm: person?.prov.review === 'unreviewed'
  }
}

const NOTHING_LEFT_OUT: LeaveOut = { records: [], dates: [] }

/**
 * Which positions print in full, which fold into Earlier Experience, and which are left off: the fold takes the
 * chosen position and every older one, in page order. A choice about a record that is gone or rejected has no effect.
 */
function placePositions(records: Rec[], lo: LeaveOut) {
  const all = positionsOf(records)
  const out = new Set(lo.records)
  const at = lo.foldFrom ? all.findIndex((p) => p.id === lo.foldFrom) : -1
  const kept = all.filter((p) => !out.has(p.id))
  const folded = at < 0 ? [] : all.slice(at).filter((p) => !out.has(p.id))
  const foldedIds = new Set(folded.map((p) => p.id))
  return { all, shown: kept.filter((p) => !foldedIds.has(p.id)), folded, left: all.filter((p) => out.has(p.id)) }
}

/** The document's lines in sections and positions, each checked against the records as they are now. */
export function arrange(doc: ResumeDoc, records: Rec[]): Arranged {
  const lo = doc.leaveOut ?? NOTHING_LEFT_OUT
  const byId = byIdOf(records)
  const judge = (l: ResumeLine): ArrLine => {
    const r = inspectLine(l, byId)
    return r.ok
      ? { line: { ...l, needsConfirm: r.needsConfirm }, problem: null }
      : { line: { ...l, needsConfirm: false }, problem: r.problem, ...(r.term ? { term: r.term } : {}) }
  }
  // Education and credentials are written from the records as they are now; any stored in an older document are ignored.
  const judged: ArrLine[] = [
    ...doc.lines.filter((l) => l.section !== 'education' && l.section !== 'credentials').map(judge),
    ...codeLines(records, lo).map((c) => {
      const r = byId.get(c.restsOn[0])
      const leavable: Leavable | undefined =
        r?.kind === 'education' || r?.kind === 'credential'
          ? {
              id: r.id,
              kind: r.kind,
              hasYear: !!yearOf(r.kind === 'education' ? r.end : r.issued) && !lo.dates.includes(r.id)
            }
          : undefined
      return { ...judge({ ...c, id: `gen_${c.restsOn[0]}` }), generated: true, ...(leavable ? { leavable } : {}) }
    })
  ]
  const { all, shown, folded, left } = placePositions(records, lo)
  // Lines of a position left off or folded are not printed, and are not "lines that can't be sent" either: they stay
  // stored, so they come back with the position.
  const placed = new Set(all.map((p) => p.id))
  const noDates = new Set(lo.dates)
  const sections: ArrSection[] = []
  for (const section of SECTIONS) {
    const mine = judged.filter((j) => j.line.section === section)
    if (section === 'experience') {
      if (shown.length === 0) continue
      const groups = shown.map((p) => {
        const entry = entryOf(p)
        const hidden = noDates.has(p.id)
        return {
          positionId: p.id,
          entry: hidden ? { ...entry, dates: '' } : entry,
          needsConfirm: p.prov.review === 'unreviewed',
          hasDates: !hidden && entry.dates !== '',
          lines: mine.filter((j) => j.line.positionId === p.id)
        }
      })
      sections.push({ section, title: SECTION_TITLES[section], groups })
    } else if (section === 'earlier') {
      if (folded.length === 0) continue
      const lines: ArrLine[] = folded.map((p) => {
        const e = entryOf(p)
        const text = [e.title, e.organization].filter(Boolean).join(', ')
        const line = { id: `fold_${p.id}`, section: 'experience' as const, text, restsOn: [p.id] }
        return { line: { ...line, needsConfirm: p.prov.review === 'unreviewed' }, problem: null, generated: true }
      })
      sections.push({ section, title: SECTION_TITLES[section], groups: [{ lines }] })
    } else if (mine.length > 0) {
      sections.push({ section, title: SECTION_TITLES[section], groups: [{ lines: mine }] })
    }
  }
  const orphans = judged.filter(
    (j) => j.line.section === 'experience' && !(j.line.positionId && placed.has(j.line.positionId))
  )
  return { ...headerOf(records), sections, orphans, leftOut: leftOutOf(records, lo, { all, folded, left }) }
}

const yearOf = (d?: string) => /^\d{4}/.exec(d?.trim() ?? '')?.[0]

/** The person's choices that still have an effect, in page order, each with the record's own words. */
function leftOutOf(
  records: Rec[],
  lo: LeaveOut,
  p: { all: Position[]; folded: Position[]; left: Position[] }
): LeftOutItem[] {
  const out: LeftOutItem[] = []
  const shownLabel = (r: Position) => labelOf(r)
  for (const pos of p.left) out.push({ what: 'record', id: pos.id, kind: 'position', label: shownLabel(pos) })
  const from = p.all.find((x) => x.id === lo.foldFrom)
  if (from && p.folded.length > 0)
    out.push({ what: 'fold', id: from.id, kind: 'position', label: shownLabel(from), count: p.folded.length })
  const folded = new Set(p.folded.map((x) => x.id))
  for (const pos of p.all)
    if (lo.dates.includes(pos.id) && !lo.records.includes(pos.id) && !folded.has(pos.id) && datesOf(pos.start, pos.end))
      out.push({ what: 'dates', id: pos.id, kind: 'position', label: shownLabel(pos) })
  for (const kind of ['education', 'credential'] as const) {
    for (const r of live(records, kind)) {
      if (lo.records.includes(r.id)) out.push({ what: 'record', id: r.id, kind, label: labelOf(r) })
      else if (lo.dates.includes(r.id) && yearOf(r.kind === 'education' ? r.end : r.issued))
        out.push({ what: 'dates', id: r.id, kind, label: labelOf(r) })
    }
  }
  return out
}

/** Drops empty lists, so a resume with nothing left out is stored as it was before leaving out existed. */
function withLeaveOut(doc: ResumeDoc, lo: LeaveOut): ResumeDoc {
  const { leaveOut: _old, ...rest } = doc
  void _old
  const tidy: LeaveOut = { records: [...new Set(lo.records)], dates: [...new Set(lo.dates)] }
  if (lo.foldFrom) tidy.foldFrom = lo.foldFrom
  return tidy.records.length || tidy.dates.length || tidy.foldFrom ? { ...rest, leaveOut: tidy } : rest
}
const leaveOutOf = (doc: ResumeDoc): LeaveOut => doc.leaveOut ?? NOTHING_LEFT_OUT

/** Leaves a position, school or credential off this resume. The record itself is not touched. */
export const leaveOutRecord = (doc: ResumeDoc, id: Id): ResumeDoc => {
  const lo = leaveOutOf(doc)
  return withLeaveOut(doc, { ...lo, records: [...lo.records, id] })
}
/** Prints a position without its dates, or a school or credential without its year. */
export const leaveOutDates = (doc: ResumeDoc, id: Id): ResumeDoc => {
  const lo = leaveOutOf(doc)
  return withLeaveOut(doc, { ...lo, dates: [...lo.dates, id] })
}
/** Folds this position and every older one into Earlier Experience. One fold per resume: a new one replaces it. */
export const foldFrom = (doc: ResumeDoc, positionId: Id): ResumeDoc =>
  withLeaveOut(doc, { ...leaveOutOf(doc), foldFrom: positionId })
/** Undoes one choice: the thing comes back on this resume exactly as the profile has it. */
export function bringBack(doc: ResumeDoc, item: Pick<LeftOutItem, 'what' | 'id'>): ResumeDoc {
  const lo = leaveOutOf(doc)
  if (item.what === 'fold') return withLeaveOut(doc, { records: lo.records, dates: lo.dates })
  const key = item.what === 'record' ? 'records' : 'dates'
  return withLeaveOut(doc, { ...lo, [key]: lo[key].filter((x) => x !== item.id) })
}

export interface ResumePage {
  name: string
  contact: string
  sections: {
    title: string
    style: 'paragraphs' | 'bullets' | 'inline'
    groups: { entry?: Entry; lines: string[] }[]
  }[]
}
const STYLE: Record<PageSection, ResumePage['sections'][number]['style']> = {
  summary: 'paragraphs',
  experience: 'bullets',
  earlier: 'paragraphs',
  skills: 'inline',
  education: 'paragraphs',
  credentials: 'paragraphs'
}

/** What goes into a file: the header, then each section's lines that still rest on the records, empty sections left out. */
export function layout(doc: ResumeDoc, records: Rec[]): ResumePage {
  const a = arrange(doc, records)
  const sections: ResumePage['sections'] = []
  for (const s of a.sections) {
    const groups = s.groups.map((g) => ({
      ...(g.entry ? { entry: g.entry } : {}),
      lines: g.lines.filter((l) => !l.problem).map((l) => l.line.text)
    }))
    if (s.section !== 'experience' && groups.every((g) => g.lines.length === 0)) continue
    sections.push({ title: s.title, style: STYLE[s.section], groups })
  }
  return { name: a.name, contact: a.contact, sections }
}

/** The page as plain text, one string per line in the order the files hold them: for the redline between versions and the preview of what a parser reads. */
export function pageText(page: ResumePage): string {
  const out: string[] = [page.name, page.contact].filter(Boolean)
  for (const s of page.sections) {
    out.push('', s.title)
    for (const g of s.groups) {
      if (g.entry) out.push(...entryLines(g.entry))
      if (s.style === 'inline') out.push(g.lines.join(', '))
      else out.push(...g.lines)
    }
  }
  return out.join('\n')
}

/**
 * How many of the resume's lines rest on something the person has not confirmed, for the count on the screen. A
 * position heading or the header is not a line: each carries its own "Confirm before sending" mark, so neither is
 * counted here. The download still counts them (see needConfirming).
 */
export function unconfirmedLines(doc: ResumeDoc, records: Rec[]): number {
  const groups = arrange(doc, records).sections.flatMap((s) => s.groups)
  return groups.flatMap((g) => g.lines).filter((l) => !l.problem && l.line.needsConfirm).length
}

/**
 * How many lines that will be downloaded rest on something the person has not confirmed: the lines themselves, each
 * position heading built from an unconfirmed position, and the header (one item) when the person record is unconfirmed.
 */
export function needConfirming(doc: ResumeDoc, records: Rec[]): number {
  const a = arrange(doc, records)
  const groups = a.sections.flatMap((s) => s.groups)
  const lines = groups.flatMap((g) => g.lines).filter((l) => !l.problem && l.line.needsConfirm).length
  return lines + groups.filter((g) => g.needsConfirm).length + (a.headerNeedsConfirm ? 1 : 0)
}

/**
 * Education and credentials lines, one per record, written from the record alone. A record the person left off this
 * resume has no line; one whose year they left off has its line without the year.
 * @internal test seam
 */
export function codeLines(records: Rec[], lo: LeaveOut = NOTHING_LEFT_OUT): CheckedLine[] {
  const byId = byIdOf(records)
  const year = yearOf
  const shownYear = (id: Id, d?: string) => (lo.dates.includes(id) ? undefined : year(d))
  const j = (xs: (string | undefined)[]) =>
    xs
      .filter((x): x is string => !!x && x.trim() !== '')
      .map((x) => x.trim())
      .join(', ')
  const newest = <T extends { d?: string }>(xs: T[]) =>
    xs
      .map((x, i) => ({ x, i }))
      .sort((a, b) => (year(b.x.d) ?? '').localeCompare(year(a.x.d) ?? '') || a.i - b.i)
      .map(({ x }) => x)
  const edu = newest(
    live(records, 'education')
      .filter((r) => !lo.records.includes(r.id))
      .map((r) => ({
        d: r.end,
        line: {
          section: 'education' as const,
          text: j([r.degree, r.field, r.school, shownYear(r.id, r.end)]),
          restsOn: [r.id]
        }
      }))
  )
  const cred = newest(
    live(records, 'credential')
      // Only a credential the person holds prints as one; one assessed as equivalent says so (#412, #442).
      .filter((r) => !lo.records.includes(r.id) && printable(r.status))
      .map((r) => ({
        d: r.issued,
        line: {
          section: 'credentials' as const,
          text: j([r.name, r.issuer, shownYear(r.id, r.issued)]) + statusSuffix(r.status),
          restsOn: [r.id]
        }
      }))
  )
  return [...edu, ...cred].flatMap(({ line }) => {
    const r = inspectLine(line, byId)
    return r.ok ? [{ ...line, needsConfirm: r.needsConfirm }] : []
  })
}

/** `<Name>-<Company>-resume.<ext>`: anything outside letters, digits and hyphen becomes a hyphen; empty parts are left out. */
export function fileNameFor(name: string, company: string, ext: 'docx' | 'pdf'): string {
  const part = (s: string) =>
    s
      .replace(/[^A-Za-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
  return `${[part(name), part(company), 'resume'].filter(Boolean).join('-')}.${ext}`
}

/** The versions made for one job, newest first. */
export const versionsFor = (all: ResumeDoc[], targetId: Id): ResumeDoc[] =>
  all
    .filter((d) => d.targetId === targetId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))

export type EditResult = { ok: true; doc: ResumeDoc } | { ok: false; problem: Problem; term?: string }

/** Retypes one line if the new words still rest on its records. The line keeps what it rests on. */
export function applyEdit(doc: ResumeDoc, lineId: Id, text: string, records: Rec[]): EditResult {
  const line = doc.lines.find((l) => l.id === lineId)
  if (!line) return { ok: false, problem: 'gone' }
  if (!EDITABLE.includes(line.section)) return { ok: false, problem: 'locked' }
  const next = text.replace(/\s+/g, ' ').trim()
  if (next === '') return { ok: false, problem: 'empty' }
  const r = inspectLine({ ...line, text: next }, byIdOf(records))
  if (!r.ok) return { ok: false, problem: r.problem, ...(r.term ? { term: r.term } : {}) }
  return {
    ok: true,
    doc: {
      ...doc,
      lines: doc.lines.map((l) => (l.id === lineId ? { ...l, text: next, needsConfirm: r.needsConfirm } : l))
    }
  }
}

export const removeLine = (doc: ResumeDoc, lineId: Id): ResumeDoc => ({
  ...doc,
  lines: doc.lines.filter((l) => l.id !== lineId)
})

/** Swaps a line with its neighbour in the same section (and position). Does nothing at the ends. */
export function moveLine(doc: ResumeDoc, lineId: Id, dir: 'up' | 'down'): ResumeDoc {
  const at = doc.lines.findIndex((l) => l.id === lineId)
  if (at < 0) return doc
  const me = doc.lines[at]
  const step = dir === 'up' ? -1 : 1
  for (let i = at + step; i >= 0 && i < doc.lines.length; i += step) {
    const o = doc.lines[i]
    if (o.section === me.section && o.positionId === me.positionId) {
      const lines = [...doc.lines]
      lines[at] = o
      lines[i] = me
      return { ...doc, lines }
    }
  }
  return doc
}
