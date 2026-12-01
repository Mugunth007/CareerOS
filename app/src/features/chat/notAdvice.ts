import { NOT_LEGAL_ADVICE, NOT_TAX_ADVICE } from './copy'

// Legal, tax and severance questions to the Offer coach (#360, PRD 9.8): code, not Claude, adds the line that it is
// general information, not advice, with the kind of professional to ask. Claude can't leave it out.

const LEGAL =
  /\b(?:legal|lawyers?|attorneys?|solicitors?|contracts?|severance|non-?competes?|non-?solicits?|clawbacks?|change[- ]of[- ]control|notice period|garden leave|terminat\w+|fired|redundan\w+|lay-?offs?|laid off|release agreements?|sign(?:ing)? away)\b/i
const TAX =
  /\b(?:tax(?:es|ed|able)?|withholding|irs|hmrc|amt|capital gains?|83\(b\)|iso|isos|nso|nsos|pension|401\(?k\)?|national insurance|tds)\b/i

/** The "not advice" lines for the person's words: one for legal or severance questions, one for tax. */
export function notAdviceFor(words: string): string[] {
  return [...(LEGAL.test(words) ? [NOT_LEGAL_ADVICE] : []), ...(TAX.test(words) ? [NOT_TAX_ADVICE] : [])]
}
