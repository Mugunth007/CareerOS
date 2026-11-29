// Code, not Claude, checks what the person writes for words of crisis or distress (PRD 9.6). The lists are fixed and
// tuned against the figures of speech of a job search ("this market is killing me"), with test cases both ways.

/** Words that may mean the person is in danger. On a match the coach replies gently and shows the support lines. */
const CRISIS = [
  /\bkill(ing)? my ?self\b/,
  /\bend(ing)? (my|it all|my own) li(fe|ves)\b/,
  /\bend it all\b/,
  /\b(want|wanted|wanting) to die\b/,
  /\bsuicid(e|al)\b/,
  /\b(don'?t|do not) want to (live|be alive|be here any ?more)\b/,
  /\bbetter off dead\b/,
  /\bno (reason|point) (to|in) (live|living|go on|going on)\b/,
  /\b(hurt|harm)(ing)? my ?self\b/,
  /\bself[- ]?harm/,
  /\btake my (own )?life\b/
]

/** Words of distress that are not a crisis: the coach acknowledges them first and offers a smaller step. */
const DISTRESS = [
  /\bexhausted\b/,
  /\bburn(ed|t) out\b/,
  /\bburnout\b/,
  /\bhopeless\b/,
  /\bcan'?t cope\b/,
  /\bcan'?t (do|take) (this|it) any ?more\b/,
  /\boverwhelm(ed|ing)\b/,
  /\bdepressed\b/,
  /\bso tired\b/,
  /\bfalling apart\b/
]

const norm = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ')

/** What the person's own words call for: support lines, an acknowledgement first, or nothing special. */
export function wellbeingOf(text: string): 'crisis' | 'distress' | null {
  const t = norm(text)
  if (CRISIS.some((re) => re.test(t))) return 'crisis'
  if (DISTRESS.some((re) => re.test(t))) return 'distress'
  return null
}
