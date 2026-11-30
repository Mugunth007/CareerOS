import { otherForms } from './shortForms'
import type { Rec } from '../model/types'

// How the honesty checks read text. None of this calls Claude.

// Invisible format characters (zero-width spaces and joiners, soft hyphen, word joiner, byte-order mark) are never part of what a reader sees.
export const plain = (s: string): string => s.normalize('NFKC').replace(/\p{Cf}/gu, '')

/**
 * A name as the name checks compare it: accents and other combining marks removed, lower case, so "Nestlé" and
 * "Nestle" are one name (PRD 9.2 item 5). Only for names: figures, role words and dates are compared as written.
 */
export const foldName = (s: string): string => plain(s).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()

// Cyrillic and Greek letters that look like Latin ones (#458). Read as Latin only inside a word that also has Latin
// letters, so "yоu" with a Cyrillic "о" is "you", while a name written wholly in Cyrillic stays as written.
const LOOKALIKE: Record<string, string> = {
  а: 'a',
  в: 'b',
  е: 'e',
  к: 'k',
  м: 'm',
  н: 'h',
  о: 'o',
  р: 'p',
  с: 'c',
  т: 't',
  у: 'y',
  х: 'x',
  і: 'i',
  ј: 'j',
  ѕ: 's',
  ԁ: 'd',
  ԛ: 'q',
  ԝ: 'w',
  А: 'A',
  В: 'B',
  Е: 'E',
  К: 'K',
  М: 'M',
  Н: 'H',
  О: 'O',
  Р: 'P',
  С: 'C',
  Т: 'T',
  У: 'Y',
  Х: 'X',
  І: 'I',
  Ј: 'J',
  Ѕ: 'S',
  α: 'a',
  ο: 'o',
  ρ: 'p',
  ν: 'v',
  τ: 't',
  ι: 'i',
  κ: 'k',
  Α: 'A',
  Β: 'B',
  Ε: 'E',
  Ζ: 'Z',
  Η: 'H',
  Ι: 'I',
  Κ: 'K',
  Μ: 'M',
  Ν: 'N',
  Ο: 'O',
  Ρ: 'P',
  Τ: 'T',
  Υ: 'Y',
  Χ: 'X'
}
/** The text with look-alike letters read as Latin inside words that mix scripts (#458). */
export function foldLookalikes(s: string): string {
  return s.replace(/[\p{L}\p{M}]+/gu, (w) =>
    /\p{Script=Latin}/u.test(w) && /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(w)
      ? [...w].map((c) => LOOKALIKE[c] ?? c).join('')
      : w
  )
}

/**
 * The text without any of `chars` at its end. A loop, because a regex such as /\/+$/ takes quadratic time on a long
 * run of those characters that is not at the end (seconds on page text with a few hundred thousand slashes).
 */
export function trimEndOf(text: string, chars: string): string {
  let end = text.length
  while (end > 0 && chars.includes(text[end - 1])) end--
  return text.slice(0, end)
}

// Only descriptive fields are evidence for figures; dates, phone, email and url never are.
const EVIDENCE_FIELDS: Record<Rec['kind'], string[]> = {
  person: ['name', 'headline', 'location'],
  position: ['organization', 'title', 'location'],
  education: ['school', 'degree', 'field'],
  credential: ['name', 'issuer'],
  skill: ['name'],
  link: ['label'],
  achievement: ['text']
}

// A headline that states a goal ("Aspiring engineering manager") says what the person wants, not what they have done.
const ASPIRATION = /\b(?:aspiring|seeking|future|open to|transitioning|looking for|hoping to|wants? to|wanting to)\b/i

export function recordText(r: Rec): string {
  const rec = r as unknown as Record<string, unknown>
  const parts = EVIDENCE_FIELDS[r.kind]
    .filter((k) => !(r.kind === 'person' && k === 'headline' && ASPIRATION.test(plain(r.headline ?? ''))))
    .map((k) => rec[k])
    .filter((v): v is string => typeof v === 'string')
  if (r.kind === 'achievement') parts.push(...r.numbers)
  // A profession's short forms count as their long forms, and the other way round (#457).
  const more = otherForms(parts.join('\n'))
  return [...parts, ...more].join('\n')
}

// Words as the term and number-word checks read them: lower case, possessive 's removed, dots kept inside (Node.js).
export const WORD = /[\p{L}\p{N}](?:[\p{L}\p{N}.'’]*[\p{L}\p{N}])?/gu
export const bare = (w: string) => w.replace(/['’]s$/i, '')
/** The words of a text, lower case, for whole-word comparison. */
export function wordsOf(text: string): string[] {
  return [...plain(text).matchAll(WORD)].map((m) => bare(m[0]).toLowerCase())
}
