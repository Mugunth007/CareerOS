import { CONTACT_LIMITS } from '../../runtime/limits'
import { HOW_KNOWN } from '../../domain/contacts'

// Contacts come only from the person's own typed words (PRD 9.3, 11.1): code reads a few plain ways of naming someone,
// and proposes a Contact card that quotes those words. Nothing is read from a paste, a page or LinkedIn, and nothing is
// guessed: no pattern, no card.

/** What code read from the person's words: who, where, and, when they said so, their role and how they know them. */
export interface ProposedContact {
  name: string
  company: string
  role?: string
  how?: string
  /** The sentence the contact was read from, as the person typed it. */
  quote: string
}

// A name: one to three capitalised words ("Priya", "Priya Shah", "Mary-Jane O'Neil").
const NAME = "[A-Z][\\p{L}'’-]+(?: [A-Z][\\p{L}'’-]+){0,2}"
// A company: one to four words, each starting with a capital or digit ("Acme", "Northwind Labs", "3M").
const WORD = "[A-Z0-9](?:[\\p{L}\\p{N}&'’-]|\\.(?=\\p{L}))*"
const COMPANY = `${WORD}(?: (?:&|of|and|${WORD})){0,3}`
const ROLE = '(?:a|an|the|our) ([\\p{L} -]{2,60}?)'
const PATTERNS: { re: RegExp; introduced?: true }[] = [
  // "Sam put me in touch with Priya Shah, a platform engineer at Acme" / "Sam introduced me to Priya at Acme"
  {
    re: new RegExp(
      `\\b(${NAME}) (?:put me in touch with|introduced me to|connected me with) (${NAME})(?:,? ${ROLE})? (?:at|from) (${COMPANY})`,
      'u'
    ),
    introduced: true
  },
  // "Priya Shah works at Acme" / "Priya is a platform engineer at Acme"
  { re: new RegExp(`\\b(${NAME}) (?:works|is working) (?:at|for) (${COMPANY})`, 'u') },
  { re: new RegExp(`\\b(${NAME}) is ${ROLE} (?:at|with) (${COMPANY})`, 'u') },
  // "I know Priya Shah at Acme" / "I know Priya from Acme"
  { re: new RegExp(`\\bI know (${NAME}) (?:at|from) (${COMPANY})`, 'u') }
]

// Capitalised words that start a sentence but are not names.
const NOT_NAMES = new Set(
  'I We You They He She It My Our Your Their His Her The A An This That Someone Somebody Anyone Nobody Everyone Who What Where Maybe Also And But So Then Yes No Hi Hello Thanks'.split(
    ' '
  )
)

const cut = (s: string, n: number) => s.trim().slice(0, n)
const tidy = (s: string) => s.replace(/[.,;:!?'’]+$/, '').trim()

/** The sentence in `text` around position `at`, as typed. */
function sentenceAt(text: string, at: number): string {
  const start = Math.max(text.lastIndexOf('.', at - 1), text.lastIndexOf('!', at - 1), text.lastIndexOf('?', at - 1))
  const ends = ['.', '!', '?'].map((c) => text.indexOf(c, at)).filter((i) => i >= 0)
  const end = ends.length ? Math.min(...ends) + 1 : text.length
  return text.slice(start + 1, end).trim()
}

/**
 * The contact the person named in their own words, or null when they named nobody in a way code can read. The first
 * pattern that matches wins; a "name" that is an ordinary sentence opener ("Someone", "My") is not a name.
 */
export function proposeContact(words: string): ProposedContact | null {
  const text = words.replace(/\s+/g, ' ').trim()
  for (const { re, introduced } of PATTERNS) {
    const m = re.exec(text)
    if (!m) continue
    const groups = m.slice(1)
    // The patterns hold: [introducer,] name, [role,] company.
    const intro = introduced ? groups[0] : undefined
    const rest = introduced ? groups.slice(1) : groups
    const [name, a, b] = rest
    const role = b !== undefined ? a : undefined
    const company = b !== undefined ? b : a
    if (!name || !company) continue
    const firstWord = name.split(' ')[0]
    if (NOT_NAMES.has(firstWord) || (intro && NOT_NAMES.has(intro.split(' ')[0]))) continue
    const c = tidy(company)
    if (!c) continue
    // Introduced by someone is one of the fixed answers; who introduced them isn't kept (PRD 11.1).
    const how = intro ? HOW_KNOWN[4] : undefined
    return {
      name: cut(tidy(name), CONTACT_LIMITS.name),
      company: cut(c, CONTACT_LIMITS.company),
      ...(role?.trim() ? { role: cut(tidy(role), CONTACT_LIMITS.role) } : {}),
      ...(how ? { how: cut(how, CONTACT_LIMITS.how) } : {}),
      quote: sentenceAt(text, m.index)
    }
  }
  return null
}
