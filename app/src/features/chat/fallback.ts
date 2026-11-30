import { needsFallback, type TurnOutcome } from '../../ai/chat'
import type { ReplyMode } from '../../honesty/claims'
import type { Block } from '../../model/types'
import { CUT_OFF, FALLBACK, FALLBACK_NEXT, FALLBACK_RETURNER, NARROWER } from './copy'

/**
 * The blocks a Claude-written coach message is stored as (#330). Usually its checked sentences, with the rule of each
 * dropped one. When it was cut off, or more than half its sentences failed, the whole message is replaced: "I couldn't
 * answer that fully from your facts" and up to three narrower questions, chosen by code from the conversation type.
 * The failed sentences' rule codes are still stored, never their text, and the left-out line is not shown. A distress
 * reply never falls back and never shows the left-out line: its comfort sentences stand.
 */
export function storedBlocks(
  o: Pick<TurnOutcome, 'shown' | 'leftOut' | 'truncated'>,
  type: 'topic' | 'job',
  mode?: ReplyMode,
  returner = false
): Block[] {
  if (needsFallback(o, mode)) {
    // A cut-off answer says so; a returner's says nothing about thin facts (#455).
    const lead = o.truncated ? CUT_OFF : returner && type === 'topic' ? FALLBACK_RETURNER : FALLBACK
    const options = NARROWER[returner && type === 'topic' ? 'returner' : type]
    return [
      {
        kind: 'sentences',
        items: [
          { text: lead, facts: [] },
          { text: FALLBACK_NEXT, facts: [] }
        ],
        leftOut: o.leftOut.map((l) => ({ rule: l.rule })),
        checkedAgainst: [],
        quiet: true
      },
      { kind: 'replies', options: options.slice(0, 3) }
    ]
  }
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
