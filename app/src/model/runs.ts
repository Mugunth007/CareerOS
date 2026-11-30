// Runs (docs/specs/model.md, "Runs"): the recovery rule at load, and compaction when a run ends. The runner that
// starts, steps and continues runs is workflows/runner.ts.
import { RUNS } from '../runtime/limits'
import { ConflictError } from './errors'
import type { Repo } from './repo'
import { RunSchema } from './schemas'
import { ENDED, type Run, type RunStatus } from './types'

const DAY = 24 * 60 * 60 * 1000

/** No tab has said it is running this run within RUNS.stale (or none ever took it), so that tab is gone. */
const isStale = (run: Run, now: Date): boolean =>
  !run.lock || now.getTime() - Date.parse(run.lock.heartbeatAt) > RUNS.stale

/**
 * The run as it is once the tab running it is gone: its `running` steps go back to `pending`, its lock goes, and a
 * pending or running run becomes `paused`. A waiting run stays waiting, as its question card still answers it. Null
 * when nothing changes.
 */
export function recovered(run: Run, now: Date): Run | null {
  if (ENDED.includes(run.status) || !isStale(run, now)) return null
  const running = run.steps.some((s) => s.status === 'running')
  const status: RunStatus = run.status === 'pending' || run.status === 'running' ? 'paused' : run.status
  if (!running && !run.lock && status === run.status) return null
  const { lock: _lock, ...rest } = run
  return {
    ...rest,
    status,
    steps: run.steps.map((s) => (s.status === 'running' ? { ...s, status: 'pending' } : s)),
    updatedAt: now.toISOString()
  }
}

/**
 * At load: every unfinished run whose tab is gone is recovered (see `recovered`). Nothing runs again by itself; the
 * person presses Continue (#286). A run another tab saved meanwhile is that tab's, so it is left alone, and so is a
 * document this version can't read. Says the runs it changed.
 */
export async function recoverRuns(repo: Repo, now: Date = new Date()): Promise<Run[]> {
  const out: Run[] = []
  for (const run of await repo.runs.unfinished()) {
    if (!RunSchema.safeParse(run).success) continue
    const next = recovered(run, now)
    if (!next) continue
    try {
      out.push({ ...next, rev: await repo.runs.put(next) })
    } catch (e) {
      if (!(e instanceof ConflictError)) throw e
    }
  }
  return out
}

/**
 * The run as it ends (`done`, `stopped` or `failed`): each step keeps its status, `resultIds` and `error`, and drops
 * its `input`; the lock goes. The caller saves it.
 */
export function ended(run: Run, status: 'done' | 'stopped' | 'failed', now: Date = new Date()): Run {
  const { lock: _lock, ...rest } = run
  return {
    ...rest,
    status,
    steps: run.steps.map(({ input: _input, ...s }) => s),
    updatedAt: now.toISOString()
  }
}

/** The ended runs to remove: those last changed over RUNS.keepDays ago, and past the newest RUNS.keep. */
export function toPrune(runs: Run[], now: Date): Run[] {
  const over = now.getTime() - RUNS.keepDays * DAY
  const done = runs
    .filter((r) => ENDED.includes(r.status))
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0))
  return done.filter((r, i) => i >= RUNS.keep || Date.parse(r.updatedAt) < over)
}

/** Removes the ended runs `toPrune` names. */
export async function pruneRuns(repo: Repo, now: Date = new Date()): Promise<void> {
  for (const r of toPrune(await repo.runs.all(), now)) await repo.runs.remove(r.id)
}

/** At start-up, after migration: recovers runs whose tab is gone, then removes old ended ones. */
export async function tidyRuns(repo: Repo, now: Date = new Date()): Promise<void> {
  await recoverRuns(repo, now)
  await pruneRuns(repo, now)
}
