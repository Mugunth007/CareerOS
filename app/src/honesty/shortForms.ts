// Short forms a profession writes for its own titles and licences (#457): "RN" is "Registered Nurse", "NCO" is a
// "noncommissioned officer". A record that has one counts as having the other, so a true sentence in the other form
// passes. Only forms with one meaning in a career are listed; "CA" (California, or a chartered accountant) is not.
const PAIRS: [string, string][] = [
  ['RN', 'registered nurse'],
  ['LPN', 'licensed practical nurse'],
  ['NP', 'nurse practitioner'],
  ['BSN', 'bachelor of science in nursing'],
  ['MSN', 'master of science in nursing'],
  ['ICU', 'intensive care unit'],
  ['EHR', 'electronic health record'],
  ['NCOIC', 'noncommissioned officer in charge'],
  ['NCO', 'noncommissioned officer'],
  ['NCO', 'non-commissioned officer'],
  ['PBO', 'property book officer'],
  ['XO', 'executive officer'],
  ['MOS', 'military occupational specialty'],
  ['CPA', 'certified public accountant'],
  ['PMP', 'project management professional'],
  ['MBA', 'master of business administration'],
  ['SHRM-CP', 'shrm certified professional']
]

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const word = (w: string, flags: string) => new RegExp(`(?<![\\p{L}\\p{N}])${esc(w)}(?![\\p{L}\\p{N}])`, flags)
const RULES = PAIRS.map(([short, long]) => ({ short, long, s: word(short, 'u'), l: word(long, 'iu') }))

/** The other forms of any short form or long form in `text`, to add beside it: none when it has neither. */
export function otherForms(text: string): string[] {
  const out = new Set<string>()
  for (const r of RULES) {
    if (r.s.test(text)) out.add(r.long)
    if (r.l.test(text)) out.add(r.short)
  }
  return [...out]
}
