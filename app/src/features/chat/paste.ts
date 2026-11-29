import { MAX_OWN_WORDS, type Block } from '../../model/types'

/** What pasted material looks like, judged by code alone (PRD 6.3). Nothing is read until the person picks. */
export type PasteKind = 'link' | 'links' | 'posting' | 'resume' | 'other'

const LINK = /^(?:https?:\/\/|www\.)[^\s<>"]+$/i

/** True when the text is one link and nothing else. */
export const isLink = (text: string): boolean => LINK.test(text.trim())

/** The most links read as jobs from one message. */
export const MAX_LINKS = 10

/** A LinkedIn profile: read only through the profile import, which checks it is the person's own, never in a batch. */
export const isLinkedInProfile = (url: string) => /(?:^|\/\/|\.)linkedin\.com\/in\//i.test(url)

/**
 * The links in text that is several links and nothing else (one per line or space apart), or [] when it isn't.
 * LinkedIn profile links are left out: a batch reads jobs.
 */
export function linksIn(text: string): string[] {
  const parts = text.trim().split(/\s+/).filter(Boolean)
  return parts.length > 1 && parts.every((p) => LINK.test(p))
    ? [...new Set(parts)].filter((p) => !isLinkedInProfile(p))
    : []
}

// Words that head the sections of a job posting.
const POSTING_WORDS = [
  /\brequirements\b/i,
  /\bresponsibilities\b/i,
  /\bqualifications\b/i,
  /\bwhat you(?:'|’)ll do\b/i,
  /\bwhat we(?:'|’)re looking for\b/i,
  /\bwe are looking for\b/i,
  /\babout the (?:role|job|team|position)\b/i,
  /\bnice to have\b/i,
  /\bjob description\b/i,
  /\bbenefits\b/i,
  /\byou will\b/i,
  /\bapply\b/i
]
// A first line that reads as a job title.
const TITLE_LINE =
  /^(?:senior |staff |lead |principal |junior |head of )?[\p{L} ,&/-]{0,60}\b(?:engineer|developer|manager|director|designer|analyst|scientist|specialist|coordinator|consultant|nurse|teacher|officer|associate|lead|architect|administrator|accountant|representative|assistant)s?\b[\p{L} ,&()/-]{0,40}$/iu
// Lines that head the sections of a resume.
const RESUME_HEADINGS =
  /^(?:(?:work|professional|relevant) )?(?:experience|employment(?: history)?|education|skills|certifications|summary|profile|projects|achievements)\s*:?$/i
const DATE_RANGE =
  /\b(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]* )?(?:19|20)\d{2}\s*(?:-|–|—|to)\s*(?:(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]* )?(?:19|20)\d{2}|present|current|now)\b/gi
const CONTACT = /[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d ()-]{8,}\d/

/** Sorts pasted text by code heuristics: a link, a job posting, a resume, or other material. */
export function classifyPaste(text: string): PasteKind {
  const t = text.trim()
  if (isLink(t)) return 'link'
  if (linksIn(t).length > 1) return 'links'
  if (t.length < 100) return 'other'
  const lines = t
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const posting = POSTING_WORDS.filter((re) => re.test(t)).length + (TITLE_LINE.test(lines[0] ?? '') ? 1 : 0)
  const resume =
    lines.filter((l) => RESUME_HEADINGS.test(l)).length +
    Math.min(2, (t.match(DATE_RANGE) ?? []).length) +
    (CONTACT.test(t) ? 1 : 0)
  if (posting >= 2 && posting >= resume) return 'posting'
  if (resume >= 3) return 'resume'
  return 'other'
}

/**
 * Splits what is in the composer into the person's own words and what they pasted (PRD 9.3). Text that came in
 * through a paste is material, whatever it says. Typed text of MAX_OWN_WORDS characters or more is treated as
 * pasted, and a message that is only a link is a pasted link. Returns the message's blocks, words first.
 */
export function splitDraft(value: string, pasted: string[]): Block[] {
  let rest = value
  const pastes: string[] = []
  for (const p of pasted) {
    const t = p.trim()
    if (!t) continue
    const i = rest.indexOf(t)
    if (i < 0) continue
    pastes.push(t)
    rest = `${rest.slice(0, i)}\n${rest.slice(i + t.length)}`
  }
  // A paste the person edited is still a paste: if most of its words are still in the message, the whole message
  // is material, so changing one character never turns pasted text into the person's own words (#198).
  for (const p of pasted) {
    const t = p.trim()
    if (t.length < 20 || pastes.includes(t)) continue
    const theirs = new Set(t.toLowerCase().split(/\s+/))
    const left = rest
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => theirs.has(w)).length
    if (left >= theirs.size * 0.5)
      return [{ kind: 'pasted', as: isLink(value.trim()) ? 'link' : 'text', text: value.trim() }]
  }
  let words = rest
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  if (words.length >= MAX_OWN_WORDS || isLink(words)) {
    pastes.unshift(words)
    words = ''
  }
  const blocks: Block[] = []
  if (words) blocks.push({ kind: 'words', text: words })
  for (const p of pastes) blocks.push({ kind: 'pasted', as: isLink(p) ? 'link' : 'text', text: p })
  return blocks
}
