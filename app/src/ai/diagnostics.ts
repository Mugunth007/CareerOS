import type { Diagnostic } from '../model/types'

type Sink = (d: Diagnostic) => Promise<unknown> | unknown

let sink: Sink | null = null

/** Where entries go: App.tsx sets it to the repo's diagnostics log once the store is open; null stops it. */
export function setDiagnosticsSink(fn: Sink | null): void {
  sink = fn
}

let turn: number | null = null
let lastTurn = 0

/**
 * Runs one chat turn (#349): every entry reported while it runs carries the turn's id, its start time in ms, so
 * Settings can count calls, bytes and time per turn with no text. One turn runs at a time.
 */
export async function inTurn<T>(fn: () => Promise<T>): Promise<T> {
  const outer = turn
  turn = outer ?? (lastTurn = Math.max(Date.now(), lastTurn + 1))
  try {
    return await fn()
  } finally {
    turn = outer
  }
}

/**
 * Hands one entry to the sink (docs/specs/model.md, Diagnostics). A failed write never affects the call it describes:
 * nothing is thrown and nothing waits for it.
 */
export function report(d: Diagnostic): void {
  if (!sink) return
  const entry = turn !== null && d.turn === undefined ? { ...d, turn } : d
  try {
    void Promise.resolve(sink(entry)).catch(() => undefined)
  } catch {
    /* the call itself goes on */
  }
}
