import { useEffect, useSyncExternalStore } from 'react'

// One polite live region for the whole app. It is always on the page, so a screen reader hears a message even when
// the part of the screen that started the work is drawn again or goes away. Each message is a new node, so the same
// words said twice are read twice.
type Said = { id: number; message: string }
let said: Said | null = null
let seq = 0
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const snapshot = () => said

// Messages said in one burst (the same task, such as held sentences released together) are joined into one, so a
// screen reader hears all of them rather than only the last (#463).
let burst = false

/** Says a message to screen readers, politely: after what they are reading now. */
export function announce(message: string): void {
  const m = spoken(message)
  if (!m) return
  said = { id: ++seq, message: burst && said ? `${said.message} ${m}` : m }
  if (!burst) {
    burst = true
    queueMicrotask(() => {
      burst = false
    })
  }
  listeners.forEach((l) => l())
}

/** Text as a screen reader should hear it: no markdown marks, no list bullets (#463). */
export function spoken(text: string): string {
  return text
    .replace(/\*\*|__/g, '')
    .replace(/(^|\s)[*_](?=\S)|(?<=\S)[*_](?=\s|$)/g, '$1')
    .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** What a long step says when it starts, when it is done and when it did not finish. */
export interface StepWords {
  start: string
  /** A function when the words depend on what the step found. */
  done: string | (() => string)
  failed: string
}

/** Says `start`, runs the step, then says `done` when it returns true and `failed` when it returns false or throws. */
export async function announceStep(words: StepWords, run: () => Promise<boolean>): Promise<boolean> {
  announce(words.start)
  let ok = false
  try {
    ok = await run()
  } finally {
    announce(ok ? (typeof words.done === 'function' ? words.done() : words.done) : words.failed)
  }
  return ok
}

/** The live region. The app frame renders it once, beside the toast host. */
export function Announcer() {
  const current = useSyncExternalStore(subscribe, snapshot)
  // What was said belongs to the region that said it: when it goes, so does the message.
  useEffect(
    () => () => {
      said = null
    },
    []
  )
  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true" data-testid="announcer">
      {current && <span key={current.id}>{current.message}</span>}
    </div>
  )
}
