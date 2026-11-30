import type { Diagnostic } from '../model/types'

type Sink = (d: Diagnostic) => Promise<unknown> | unknown

let sink: Sink | null = null

/** Where entries go: App.tsx sets it to the repo's diagnostics log once the store is open; null stops it. */
export function setDiagnosticsSink(fn: Sink | null): void {
  sink = fn
}

/**
 * Hands one entry to the sink (docs/specs/model.md, Diagnostics). A failed write never affects the call it describes:
 * nothing is thrown and nothing waits for it.
 */
export function report(d: Diagnostic): void {
  if (!sink) return
  try {
    void Promise.resolve(sink(d)).catch(() => undefined)
  } catch {
    /* the call itself goes on */
  }
}
