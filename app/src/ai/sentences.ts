/**
 * Splits streamed text into sentences as they finish. `push(delta)` returns the sentences finished so far; `end()`
 * returns the rest. A sentence ends at `.`, `!` or `?` followed by a space, a newline or the end of the text, or at a
 * blank line. A stop with nothing after it yet waits for the next delta, so a decimal (`3.5`), a URL or a marker cut
 * across two deltas is never split. A common abbreviation (`e.g.`, `Dr.`, `U.S.`) is not a stop, and a record marker
 * just after the stop (`It grew. [f:rec_1]` or `It grew.[f:rec_1]`) belongs to that sentence. So a sentence whose
 * stop and space end a delta is returned by the next push, once the text after it shows no marker follows.
 */
export interface SentenceSplitter {
  push(delta: string): string[]
  end(): string[]
}

const ABBREVIATIONS = new Set([
  'e.g.',
  'i.e.',
  'dr.',
  'mr.',
  'mrs.',
  'ms.',
  'prof.',
  'inc.',
  'ltd.',
  'corp.',
  'co.',
  'jr.',
  'sr.',
  'st.',
  'vs.',
  'approx.'
])
/** Letters each followed by a dot: `U.S.`, `U.K.`, and initials such as `J.` in `J. Rivera`. */
const INITIALS = /^(?:\p{L}\.)+$/u
const STOPS = '.!?'
/** Closing quotes and brackets that stay with the sentence after its stop. */
const CLOSERS = '"\')]’”'
/** A record marker, or something that starts like one, is never longer than this. */
const MARKER_MAX = 80

/** Where a marker-like `[f…]` starting at `i` ends, `'wait'` if it may still close, or -1 if it is not one. */
function markerEnd(buf: string, i: number, final: boolean): number | 'wait' {
  if (buf[i] !== '[') return -1
  if (i + 1 === buf.length) return final ? -1 : 'wait'
  if (buf[i + 1] !== 'f' && buf[i + 1] !== 'F') return -1
  for (let j = i + 2; j < buf.length && j - i <= MARKER_MAX; j++) {
    if (buf[j] === ']') return j + 1
    if (buf[j] === '\n' || buf[j] === '[') return -1
  }
  return !final && buf.length - i <= MARKER_MAX ? 'wait' : -1
}

/** The word that ends at `end` (the stop included), without leading brackets or quotes. */
function wordBefore(buf: string, end: number): string {
  let s = end
  while (s > 0 && !/\s/.test(buf[s - 1])) s--
  return buf.slice(s, end).replace(/^[("'‘“[]+/, '')
}

const isSpace = (c: string | undefined) => c === ' ' || c === '\t' || c === '\n' || c === '\r'

/**
 * Finds the first sentence end in `buf`: the index where the sentence's text stops and the index where the next one
 * starts. Undefined when there is none yet (or, unless `final`, when the next delta could still change the answer).
 */
function nextBreak(buf: string, final: boolean): { cut: number; next: number } | undefined {
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i]
    if (c === '[') {
      const m = markerEnd(buf, i, final)
      if (m === 'wait') return undefined
      if (m > 0) i = m - 1
      continue
    }
    if (c === '\n') {
      let j = i + 1
      while (j < buf.length && (buf[j] === ' ' || buf[j] === '\t' || buf[j] === '\r')) j++
      if (j === buf.length && !final) return undefined
      if (buf[j] === '\n') {
        while (j < buf.length && isSpace(buf[j])) j++
        return { cut: i, next: j }
      }
      continue
    }
    if (!STOPS.includes(c)) continue
    let j = i + 1
    while (j < buf.length && (STOPS.includes(buf[j]) || CLOSERS.includes(buf[j]))) j++
    if (j === buf.length) return final ? { cut: j, next: j } : undefined
    const touching = buf[j] === '['
    if (!isSpace(buf[j]) && !touching) {
      i = j - 1
      continue
    }
    if (c === '.' && !touching) {
      const word = wordBefore(buf, i + 1).toLowerCase()
      if (ABBREVIATIONS.has(word) || INITIALS.test(word)) {
        i = j - 1
        continue
      }
    }
    // Markers just after the stop belong to this sentence.
    let cut = j
    let k = j
    for (;;) {
      while (k < buf.length && (buf[k] === ' ' || buf[k] === '\t')) k++
      if (k === buf.length) {
        if (!final) return undefined
        break
      }
      const m = markerEnd(buf, k, final)
      if (m === 'wait') return undefined
      if (m < 0) break
      cut = k = m
    }
    // A stop with a marker against it ends the sentence only if the marker is followed by a space or the end.
    if (touching && (cut === j || !(cut === buf.length || isSpace(buf[cut])))) {
      i = j - 1
      continue
    }
    let next = cut
    while (next < buf.length && isSpace(buf[next])) next++
    return { cut, next }
  }
  return undefined
}

export function sentenceSplitter(): SentenceSplitter {
  let buf = ''
  const drain = (final: boolean) => {
    const out: string[] = []
    for (let b = nextBreak(buf, final); b; b = nextBreak(buf, final)) {
      const s = buf.slice(0, b.cut).trim()
      if (s) out.push(s)
      buf = buf.slice(b.next)
    }
    return out
  }
  return {
    push(delta) {
      buf += delta
      return drain(false)
    },
    end() {
      const out = drain(true)
      const rest = buf.trim()
      buf = ''
      return rest ? [...out, rest] : out
    }
  }
}
