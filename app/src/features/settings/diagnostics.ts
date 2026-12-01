import type { Diagnostic, DiagnosticCode } from '../../model/types'
import type { AiReason } from '../../runtime/types'

const WEEK_MS = 7 * 86_400_000

export interface WeekSummary {
  calls: number
  /** How many ended in each code other than ok, with the reason when one was logged (#486), most first. */
  failed: { code: Exclude<DiagnosticCode, 'ok'>; reason?: AiReason; count: number }[]
  /** The three tasks that sent the most prompt bytes, most first. */
  top: { task: string; bytes: number }[]
}

/** The last seven days of the diagnostics log, for Settings (docs/specs/settings.md, Diagnostics). */
export function summarise(entries: readonly Diagnostic[], now: Date): WeekSummary {
  const from = now.getTime() - WEEK_MS
  const week = entries.filter((e) => Date.parse(e.at) > from)
  const failed = new Map<string, { code: Exclude<DiagnosticCode, 'ok'>; reason?: AiReason; count: number }>()
  const sent = new Map<string, number>()
  for (const e of week) {
    if (e.code !== 'ok') {
      const key = e.reason ? `${e.code}:${e.reason}` : e.code
      const f = failed.get(key) ?? { code: e.code, ...(e.reason ? { reason: e.reason } : {}), count: 0 }
      f.count++
      failed.set(key, f)
    }
    sent.set(e.task, (sent.get(e.task) ?? 0) + e.promptBytes)
  }
  const most = <K>(m: Map<K, number>) => [...m].sort((a, b) => b[1] - a[1])
  return {
    // A refused tool call (#331) is logged, but it is not a call to Claude.
    calls: week.filter((e) => e.code !== 'refused').length,
    failed: [...failed.values()].sort((a, b) => b.count - a.count),
    top: most(sent)
      .slice(0, 3)
      .map(([task, bytes]) => ({ task, bytes }))
  }
}

/** What Copy diagnostics copies, exactly as the preview shows it. */
export const diagnosticsJson = (entries: readonly Diagnostic[]) => JSON.stringify(entries, null, 2)

/** The chat turns in the log (#349): numbers only, for the owner to copy next to the phase 0 report. */
export interface TurnSummary {
  turns: number
  /** Claude calls per turn: the chat calls, the second opinion and any wording task in it. */
  medianCalls: number
  maxCalls: number
  medianPromptBytes: number
  /** From the first call's start to the last call's end. */
  medianMs: number
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  if (!s.length) return 0
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2)
}

export function turnSummary(entries: readonly Diagnostic[]): TurnSummary | null {
  const byTurn = new Map<number, Diagnostic[]>()
  for (const e of entries)
    if (e.turn !== undefined && e.code !== 'refused') byTurn.set(e.turn, [...(byTurn.get(e.turn) ?? []), e])
  if (byTurn.size === 0) return null
  const turns = [...byTurn.values()]
  const span = (t: Diagnostic[]) =>
    Math.max(...t.map((e) => Date.parse(e.at) + e.ms)) - Math.min(...t.map((e) => Date.parse(e.at)))
  return {
    turns: turns.length,
    medianCalls: median(turns.map((t) => t.length)),
    maxCalls: Math.max(...turns.map((t) => t.length)),
    medianPromptBytes: median(turns.map((t) => t.reduce((n, e) => n + e.promptBytes, 0))),
    medianMs: median(turns.map(span))
  }
}

/** What "Copy the reply summary" copies, exactly as the preview shows it. */
export const turnSummaryJson = (s: TurnSummary) => JSON.stringify(s, null, 2)
