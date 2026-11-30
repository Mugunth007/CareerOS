// The workflow runner (docs/specs/model.md, "Runs"): starts, steps, stops and continues the runs of workflows, one at a
// time across the app. Each step's outcome is saved to the run before the next starts, so a reload continues from there.
import { ConflictError } from '../model/errors'
import { newId } from '../model/ids'
import type { Repo } from '../model/repo'
import { ended } from '../model/runs'
import { ENDED, type Id, type Run } from '../model/types'
import { RUNS } from '../runtime/limits'
import { StepFailed, type Workflow } from './workflow'

/** The code a run keeps for a step that failed: a StepFailed's, or `failed`. */
const CODE = /^[a-z0-9-]{1,40}$/
/** This page: a reload is another tab, as far as locks go. */
const TAB = newId('tab')

export type Outcome =
  /** It ran to its end (`done`), or was stopped (`stopped`). */
  | { kind: 'ended'; run: Run }
  /** A step waits on the person; continue it once they answer. */
  | { kind: 'waiting'; run: Run }
  /** Another run is going, in this tab or one whose heartbeat is fresh. Nothing was started. */
  | { kind: 'busy' }
  /** Started by another version of its workflow, so it can't be continued: start it again. */
  | { kind: 'outdated'; run: Run }
  /** No such run, it has ended, or no workflow here runs it. */
  | { kind: 'gone' }
  /** Another tab took the run over (its save came first); this tab stopped working on it. */
  | { kind: 'lost' }

export interface Runner {
  /** Plans and runs a new run; resolves when it ends, waits, or can't start. */
  start<I>(workflow: Workflow<I>, input: I, conversationId?: Id): Promise<Outcome>
  /** Takes a paused or waiting run (or one whose tab is gone) and runs its steps that aren't finished. */
  continue(runId: Id): Promise<Outcome>
  /** Aborts the step running and ends the run as `stopped`; finished steps keep their results. */
  stop(runId: Id): void
  /** Ends a run that isn't running as `stopped`, as "Leave it" does. Null when it is running or gone. */
  leave(runId: Id): Promise<Run | null>
  /** Called with the run each time it is saved. */
  subscribe(fn: (run: Run) => void): () => void
}

export interface RunnerOptions {
  /** Which tab this is, for the lock; tests give each simulated tab its own. */
  tab?: string
  now?: () => Date
}

type RunStep = Run['steps'][number]
const withStep = (run: Run, i: number, change: Partial<RunStep>): Run => ({
  ...run,
  steps: run.steps.map((s, j) => {
    if (j !== i) return s
    const { error: _error, ...rest } = s
    return { ...rest, ...change }
  })
})
const doneCount = (run: Run) => run.steps.filter((s) => s.status === 'done').length

export function createRunner(repo: Repo, workflows: Workflow<unknown>[], opts: RunnerOptions = {}): Runner {
  const tab = opts.tab ?? TAB
  const now = opts.now ?? (() => new Date())
  const iso = () => now().toISOString()
  const fresh = (run: Run) => !!run.lock && now().getTime() - Date.parse(run.lock.heartbeatAt) <= RUNS.stale
  const active = new Map<Id, AbortController>()
  const listeners = new Set<(run: Run) => void>()
  const emit = (run: Run) => {
    for (const fn of listeners) fn(run)
  }

  /** Another run is going: one this tab is running, or a running one whose tab said so within RUNS.stale. */
  async function busy(except?: Id): Promise<boolean> {
    if ([...active.keys()].some((id) => id !== except)) return true
    return (await repo.runs.unfinished()).some((r) => r.id !== except && r.status === 'running' && fresh(r))
  }

  async function drive(run: Run, wf: Workflow<unknown>): Promise<Outcome> {
    const ctl = new AbortController()
    active.set(run.id, ctl)
    let cur = run
    let lost = false
    // Saves one after another, so the heartbeat and the steps never save from the same rev.
    let chain: Promise<unknown> = Promise.resolve()
    const write = (change: (r: Run) => Run): Promise<void> => {
      const p = chain.then(async () => {
        if (lost) return
        const next = { ...change(cur), updatedAt: iso() }
        try {
          cur = { ...next, rev: await repo.runs.put(next) }
        } catch (e) {
          if (!(e instanceof ConflictError)) throw e
          lost = true
          ctl.abort()
          return
        }
        emit(cur)
      })
      chain = p.catch(() => undefined)
      return p
    }
    const beat = setInterval(() => {
      write((r) => ({ ...r, lock: { tab, heartbeatAt: iso() } })).catch(() => undefined)
    }, RUNS.heartbeat)
    emit(cur)
    try {
      for (let i = 0; i < cur.steps.length; i++) {
        const s = cur.steps[i]
        // A finished step (done, failed or skipped) never runs again.
        if (s.status !== 'pending' && s.status !== 'running') continue
        if (ctl.signal.aborted) break
        await write((r) => withStep(r, i, { status: 'running' }))
        if (lost) break
        let result
        try {
          result = await wf.runStep(
            { key: s.key, input: s.input },
            { run: cur, conversationId: cur.conversationId },
            ctl.signal
          )
        } catch (e) {
          if (ctl.signal.aborted) {
            await write((r) => withStep(r, i, { status: 'pending' }))
            break
          }
          const error = e instanceof StepFailed && CODE.test(e.code) ? e.code : 'failed'
          await write((r) => withStep(r, i, { status: 'failed', error }))
          continue
        }
        if ('waiting' in result) {
          await write((r) => {
            const { lock: _lock, ...rest } = withStep(r, i, { status: 'pending' })
            return { ...rest, status: 'waiting' }
          })
          return lost ? { kind: 'lost' } : { kind: 'waiting', run: cur }
        }
        const { resultIds } = result
        await write((r) => {
          const next = withStep(r, i, { status: 'done', resultIds })
          return { ...next, done: doneCount(next) }
        })
      }
      if (!lost) await write((r) => ended(r, ctl.signal.aborted ? 'stopped' : 'done', now()))
      return lost ? { kind: 'lost' } : { kind: 'ended', run: cur }
    } finally {
      clearInterval(beat)
      active.delete(run.id)
    }
  }

  return {
    async start(workflow, input, conversationId) {
      if (await busy()) return { kind: 'busy' }
      const at = iso()
      const seen = new Set<string>()
      const steps = workflow.plan(input).filter((s) => !seen.has(s.key) && !!seen.add(s.key))
      const run: Run = {
        id: newId('run'),
        workflow: workflow.id,
        version: workflow.version,
        status: 'running',
        steps: steps.map((s) => ({
          key: s.key,
          status: 'pending',
          resultIds: [],
          ...(s.input ? { input: s.input } : {})
        })),
        done: 0,
        total: steps.length,
        ...(conversationId ? { conversationId } : {}),
        lock: { tab, heartbeatAt: at },
        createdAt: at,
        updatedAt: at
      }
      const rev = await repo.runs.put(run)
      return drive({ ...run, rev }, workflow as Workflow<unknown>)
    },

    async continue(runId) {
      const run = await repo.runs.get(runId)
      const wf = run && workflows.find((w) => w.id === run.workflow)
      if (!run || !wf || ENDED.includes(run.status)) return { kind: 'gone' }
      if (run.version !== wf.version) return { kind: 'outdated', run }
      if (active.has(runId) || (run.lock && run.lock.tab !== tab && fresh(run)) || (await busy(runId)))
        return { kind: 'busy' }
      // Taking it is a checked save: if another tab took it first, this one is refused.
      const next: Run = { ...run, status: 'running', lock: { tab, heartbeatAt: iso() }, updatedAt: iso() }
      try {
        return await drive({ ...next, rev: await repo.runs.put(next) }, wf)
      } catch (e) {
        if (e instanceof ConflictError) return { kind: 'busy' }
        throw e
      }
    },

    stop(runId) {
      active.get(runId)?.abort()
    },

    async leave(runId) {
      const run = await repo.runs.get(runId)
      if (!run || ENDED.includes(run.status) || active.has(runId) || (run.lock && fresh(run))) return null
      const next = ended(run, 'stopped', now())
      try {
        const left = { ...next, rev: await repo.runs.put(next) }
        emit(left)
        return left
      } catch (e) {
        if (e instanceof ConflictError) return null
        throw e
      }
    },

    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    }
  }
}
