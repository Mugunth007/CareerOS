import { NOT_BENEFITS_ADVICE, NOT_FOR_SEVERANCE, NOT_LEGAL_ADVICE, NOT_TAX_ADVICE, NOT_VISA_ADVICE } from './copy'

// Legal, severance, benefits, visa and tax topics with the Offer coach (#360, PRD 9.8): code, not Claude, adds the
// line that it is general information, not advice, with the kind of professional to ask. Claude can't leave it out.
// Code reads both the person's words and Claude's reply, so a point Claude raises on its own gets the line too.

// The person's own exit terms: the Offer coach is for new offers, not for reviewing a severance deal.
const SEVERANCE =
  /\b(?:severance|let go|laid off|lay-?offs?|made redundant|redundan\w+|exit (?:package|deal|terms|pay)|separation (?:agreements?|package|pay|deal)|release agreements?|terminat\w+|fired|garden leave|unemployment|sign(?:ing)? away)\b/i
const LEGAL =
  /\b(?:legal|lawyers?|attorneys?|solicitors?|contracts?|non-?competes?|non-?solicits?|clawbacks?|change[- ]of[- ]control|notice period|at-will|arbitration|discriminat\w+)\b/i
const BENEFITS =
  /\b(?:cobra|health (?:insurance|cover|coverage|plan)|medical (?:insurance|cover|coverage)|life insurance|disability (?:insurance|cover)|insurance|benefits continuation|continu\w+ (?:of )?(?:your |my )?(?:benefits|cover|coverage))\b/i
const VISA =
  /\b(?:visas?|h-?1b|green cards?|work permits?|immigration|sponsor(?:ship|ed|ing)?|work authori[sz]ation|right to work)\b/i
const TAX =
  /\b(?:tax(?:es|ed|able)?|withholding|irs|hmrc|amt|capital gains?|83\(b\)|iso|isos|nso|nsos|stock options?|share options?|exercis\w+ (?:my |your |the )?options|pension|401\(?k\)?|national insurance|tds)\b/i

/**
 * The "not advice" lines for a turn: the person's words and Claude's reply. A severance or exit question gets the
 * scope line (an employment lawyer, and the benefits or HR contact) in place of the legal and benefits lines.
 */
export function notAdviceFor(words: string, reply = ''): string[] {
  const text = `${words}\n${reply}`
  const exit = SEVERANCE.test(text)
  return [
    ...(exit ? [NOT_FOR_SEVERANCE] : LEGAL.test(text) ? [NOT_LEGAL_ADVICE] : []),
    ...(!exit && BENEFITS.test(text) ? [NOT_BENEFITS_ADVICE] : []),
    ...(VISA.test(text) || /\b(?:STEM )?OPT\b/.test(text) ? [NOT_VISA_ADVICE] : []),
    ...(TAX.test(text) ? [NOT_TAX_ADVICE] : [])
  ]
}
