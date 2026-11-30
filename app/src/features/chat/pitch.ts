import { templatePitch } from '../../honesty/pitch'
import type { Direction, Rec, Target } from '../../model/types'
import type { NewDoc } from './engine'

// The pitch in the chat feature (#337). The guided engine, and the store when Claude can't write it, make the pitch
// from the person's confirmed facts by code (honesty/pitch.ts). The tool and Claude's version are in ai/.

/** Words asking for a pitch: "tell me about yourself", "my elevator pitch", "introduce myself". */
const ASKS_PITCH =
  /\b(?:tell me about yourself|elevator pitch|(?:my|a) (?:short )?pitch|introduce myself|talk about myself)\b/i
export const asksForPitch = (text: string) => ASKS_PITCH.test(text)

/** The person's own words for their roles, saved through Bridge wording. */
export const bridgeWords = (records: Rec[]) =>
  records.flatMap((r) => (r.kind === 'achievement' && r.bridgeOf ? [r.text] : []))

/** A new pitch made by code from the confirmed facts, for this conversation's job if it has one; null if none passes. */
export function templatePitchDoc(records: Rec[], direction: Direction | null, job?: Target): NewDoc | null {
  const checked = templatePitch({
    records,
    bridgeTerms: bridgeWords(records),
    wants: direction?.skipped ? '' : (direction?.wants ?? ''),
    ...(job ? { job: { company: job.company, role: job.role } } : {})
  })
  if (!checked.sentences.length) return null
  return {
    kind: 'new-draft',
    draft: {
      kind: 'pitch',
      targetId: job?.id ?? '',
      facts: [...new Set(checked.sentences.flatMap((s) => s.facts))],
      leftOut: [],
      sentences: checked.sentences
    }
  }
}
