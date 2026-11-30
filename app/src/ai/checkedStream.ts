/*
 * The spike version of the streamed claim check (PRD 2.1 sections 9.2 and 13, phase 0).
 *
 * Only marked sentences get the line rules: a sentence with `[f:<id>]` markers runs through `checkClaims` against
 * those records, and an unmarked one passes as general. The full PRD 9.2 rules are not here: deciding which
 * sentences are about the person, negation, posting text as evidence, names and aliases, and counts are #328, and the
 * classifier is #329. Callers check `__CHAT__` before calling this, as for any `runtime.ai.chat()` call.
 */
import { checkClaims, type Claim, type LineProblem } from '../honesty/claims'
import type { Rec } from '../model/types'
import type { ChatRequest, ChatResult, Runtime } from '../runtime/types'
import { readMarkers } from './markers'
import { sentenceSplitter } from './sentences'

/** Why a sentence was dropped: a line rule, or `marker` for a malformed marker. */
type StreamProblem = LineProblem | 'marker'

export interface CheckedStream {
  /** The sentences that passed, in order: the ones `onSentence` was given. */
  shown: Claim[]
  /** The rule each dropped sentence failed, never its words. */
  leftOut: { rule: StreamProblem }[]
  /** The answer hit the length limit; its unfinished last sentence is not shown. */
  truncated: boolean
  stop: ChatResult['stop']
  toolCalls: ChatResult['toolCalls']
  /** Milliseconds from the call to the first passing sentence; undefined when none passed. */
  firstShownMs?: number
}

type Checked = { ok: true; claim: Claim } | { ok: false; rule: StreamProblem }

/** Checks one finished sentence: its markers, then the line rules against the records it cites. */
export function checkSentence(sentence: string, records: Rec[]): Checked | undefined {
  const marked = readMarkers(sentence)
  if (!marked.ok) return { ok: false, rule: 'marker' }
  const res = checkClaims([{ text: marked.text, facts: marked.facts }], records)
  if (res.items[0]) return { ok: true, claim: res.items[0] }
  if (res.leftOut[0]) return { ok: false, rule: res.leftOut[0].rule }
  return undefined // nothing left to say once the markers are gone
}

/**
 * Calls `rt.ai.chat` and checks the answer sentence by sentence as it streams. `onSentence` gets only the sentences
 * that pass. On Stop (the request's signal) the sentences already shown stay and nothing more is shown; a truncated
 * or stopped answer's unfinished last sentence is dropped. An `AiError` from the call is thrown as it is.
 */
export async function checkStream(
  rt: Runtime,
  request: Omit<ChatRequest, 'onText'>,
  records: Rec[],
  onSentence: (s: Claim) => void
): Promise<CheckedStream> {
  const started = performance.now()
  const split = sentenceSplitter()
  const shown: Claim[] = []
  const leftOut: { rule: StreamProblem }[] = []
  let firstShownMs: number | undefined
  const take = (sentences: string[]) => {
    for (const s of sentences) {
      if (request.signal?.aborted) return
      const r = checkSentence(s, records)
      if (!r) continue
      if (!r.ok) {
        leftOut.push({ rule: r.rule })
        continue
      }
      firstShownMs ??= performance.now() - started
      shown.push(r.claim)
      onSentence(r.claim)
    }
  }
  const res = await rt.ai.chat({ ...request, onText: (delta) => take(split.push(delta)) })
  if (res.stop === 'end' || res.stop === 'tool') take(split.end())
  return {
    shown,
    leftOut,
    truncated: res.stop === 'truncated',
    stop: res.stop,
    toolCalls: res.toolCalls,
    ...(firstShownMs !== undefined ? { firstShownMs } : {})
  }
}
