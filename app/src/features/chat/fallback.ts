import { needsFallback, type TurnOutcome } from '../../ai/chat'
import type { ReplyMode } from '../../honesty/claims'
import type { Block } from '../../model/types'
import { FALLBACK, NARROWER } from './copy'

/**
 * The blocks a Claude-written coach message is stored as (#330). Usually its checked sentences, with the rule of each
 * dropped one. When it was cut off, or more than half its sentences failed, the whole message is replaced: "I couldn't
 * answer that fully from your records" and up to three narrower questions, chosen by code from the conversation type.
 * The failed sentences' rule codes are still stored, never their text, and the left-out line is not shown. A distress
 * reply never falls back and never shows the left-out line: its comfort sentences stand.
 */
export function storedBlocks(
  o: Pick<TurnOutcome, 'shown' | 'leftOut' | 'truncated'>,
  type: 'topic' | 'job',
  mode?: ReplyMode
): Block[] {
  if (needsFallback(o, mode))
    return [
      {
        kind: 'sentences',
        items: [{ text: FALLBACK, facts: [] }],
        leftOut: o.leftOut.map((l) => ({ rule: l.rule })),
        checkedAgainst: [],
        quiet: true
      },
      { kind: 'replies', options: NARROWER[type].slice(0, 3) }
    ]
  return [
    {
      kind: 'sentences',
      items: o.shown.map((s) => ({ text: s.text, facts: s.facts })),
      leftOut: o.leftOut.map((l) => ({ rule: l.rule })),
      checkedAgainst: [...new Set(o.shown.flatMap((s) => s.facts))],
      ...(mode === 'distress' ? { quiet: true as const } : {})
    }
  ]
}
