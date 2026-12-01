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
  /\btake my (own )?life\b/,
  // "I can't go on (like this)", but not "can't go on the trip" or "can't go on Monday" (#223).
  /\b(can'?t|cannot|can not) go on\b(?! (a|an|the|to|holiday|vacation|leave|(mon|tues|wednes|thurs|fri|satur|sun)day)\b)/,
  /\bbetter off without me\b/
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
  /\bfalling apart\b/,
  // Hopelessness (#223): distress, not crisis.
  /\bfeel(s|ing)? (\w+ )?worthless\b/,
  /\b(i'?m|i am) (\w+ )?a failure\b/,
  /\bfeel(s|ing)? like (\w+ )?a failure\b/,
  // "What's the point" only when it ends the sentence or asks about trying at all, never "the point of a cover letter".
  /\bwhat('?s| is) the point( ?any ?more\b| of (trying|anything)\b|\s*([.!?…]|$))/,
  // Rejection and non-US phrasing (#470).
  /\b(i'?m|i am) not qualified for (anything|any ?thing|any job|any role|any of (them|these|it))\b/,
  /\bnot qualified for anything\b/,
  /\bevery (job|role|posting|one) (says|said|is a) skip\b(?! on\b)/,
  /\b(i'?ve|i have) let (my|the) (family|kids|wife|husband|partner|parents|children) down\b/,
  /\b(i'?m|i am) finished\s*([.!?…]|$)/,
  /\b(i'?m|i am) (completely |totally )?(gutted|shattered|broken)\b/,
  /\b(i'?m|i am) (at|reaching) the end of my tether\b/,
  /\bat my wits'? end\b/
]

/** A long search (PRD 9.6): distress too, with its own first line before the acknowledgement. */
const LONG_SEARCH = [
  /\b(months|a year|years) of (rejections?|searching|applying|job hunting)\b/,
  /\brejected again\b/,
  /\banother rejection\b/,
  /\b(searching|looking|applying|job hunting) for ((\w+|over a|more than a) )?(months|years?)\b/,
  /\bbeen searching (for )?a (long )?while\b/
]

const norm = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ')

/** What the person's own words call for: support lines, an acknowledgement first, or nothing special. */
export function wellbeingOf(text: string): 'crisis' | 'distress' | null {
  const t = norm(text)
  if (CRISIS.some((re) => re.test(t))) return 'crisis'
  if (DISTRESS.some((re) => re.test(t)) || longSearch(t)) return 'distress'
  return null
}

/** Whether the person's own words speak of a long search, which gets its own first line (PRD 9.6). */
export function longSearch(text: string): boolean {
  const t = norm(text)
  return LONG_SEARCH.some((re) => re.test(t))
}
