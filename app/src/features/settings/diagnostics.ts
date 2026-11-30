import type { Diagnostic, DiagnosticCode } from '../../model/types'

const WEEK_MS = 7 * 86_400_000

export interface WeekSummary {
  calls: number
  /** How many ended in each code other than ok, most first. */
  failed: { code: Exclude<DiagnosticCode, 'ok'>; count: number }[]
  /** The three tasks that sent the most prompt bytes, most first. */
  top: { task: string; bytes: number }[]
}

/** The last seven days of the diagnostics log, for Settings (docs/specs/settings.md, Diagnostics). */
export function summarise(entries: readonly Diagnostic[], now: Date): WeekSummary {
  const from = now.getTime() - WEEK_MS
  const week = entries.filter((e) => Date.parse(e.at) > from)
  const failed = new Map<Exclude<DiagnosticCode, 'ok'>, number>()
  const sent = new Map<string, number>()
  for (const e of week) {
    if (e.code !== 'ok') failed.set(e.code, (failed.get(e.code) ?? 0) + 1)
    sent.set(e.task, (sent.get(e.task) ?? 0) + e.promptBytes)
  }
  const most = <K>(m: Map<K, number>) => [...m].sort((a, b) => b[1] - a[1])
  return {
    // A refused tool call (#331) is logged, but it is not a call to Claude.
    calls: week.filter((e) => e.code !== 'refused').length,
    failed: most(failed).map(([code, count]) => ({ code, count })),
    top: most(sent)
      .slice(0, 3)
      .map(([task, bytes]) => ({ task, bytes }))
  }
}

/** What Copy diagnostics copies, exactly as the preview shows it. */
export const diagnosticsJson = (entries: readonly Diagnostic[]) => JSON.stringify(entries, null, 2)
