import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Shell } from './Shell'
import { setDiagnosticsSink } from './ai/diagnostics'
import { migrateStore, pending } from './model/migrate'
import { createRepo, type Repo } from './model/repo'
import { tidyRuns } from './model/runs'
import { getRuntime, type Runtime } from './runtime'
import { Announcer, Button, Empty, ToastHost, announce } from './ui'
import { watchStore } from './watchStore'
import {
  TRY_AGAIN,
  UPDATE_DONE,
  UPDATE_FAILED,
  UPDATING,
  UPDATING_STARTED,
  updatingProgress
} from './features/messages'

type Boot =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'updating'; done: number; total: number }
  | { status: 'update-failed' }
  | { status: 'ready'; rt: Runtime; repo: Repo }

/**
 * Opens the runtime once for the whole app. If it, or the store behind it, cannot be reached, says so and offers
 * another try. Before any screen reads data, it brings older stored data up to this version (model/migrate.ts),
 * showing how far it is; if that does not finish, the app does not open on half-updated data, and Try again resumes.
 * Then it recovers runs left by a closed tab (model/runs.ts).
 */
export function App({ boot = getRuntime }: { boot?: () => Promise<Runtime> }) {
  const [state, setState] = useState<Boot>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const listeners = useRef(new Set<() => void>())
  const onWrite = useCallback((fn: () => void) => {
    listeners.current.add(fn)
    return () => {
      listeners.current.delete(fn)
    }
  }, [])

  useEffect(() => {
    let alive = true
    setState({ status: 'loading' })
    void (async () => {
      try {
        const rt = watchStore(await boot(), () => listeners.current.forEach((fn) => fn()))
        const repo = createRepo(rt.store)
        await repo.direction() // a first read: if the store cannot be reached, it fails here and not on some screen
        const todo = await pending(rt.store)
        if (todo.length === 0) {
          await migrateStore(repo, rt.store) // marks an empty store current, so data added later is not taken for 1.x
        } else {
          // A screen reader hears that it started and how it ended, not every step on the way.
          announce(UPDATING_STARTED)
          if (alive) setState({ status: 'updating', done: 0, total: todo.length })
          try {
            await migrateStore(repo, rt.store, (done, total) => {
              if (alive) setState({ status: 'updating', done, total })
            })
          } catch {
            announce(UPDATE_FAILED)
            if (alive) setState({ status: 'update-failed' })
            return
          }
          announce(UPDATE_DONE)
        }
        // Housekeeping: a run left by a closed tab waits for Continue, old ended runs go. It never stops the app opening.
        await tidyRuns(repo).catch(() => undefined)
        // Every Claude call from here on adds a content-free entry to the diagnostics log (ai/diagnostics.ts).
        if (alive) setDiagnosticsSink((d) => repo.diagnostics.append(d))
        if (alive) setState({ status: 'ready', rt, repo })
      } catch {
        if (alive) setState({ status: 'failed' })
      }
    })()
    return () => {
      alive = false
      setDiagnosticsSink(null)
    }
  }, [attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  const body = useMemo(() => {
    if (state.status === 'ready') return <Shell rt={state.rt} repo={state.repo} onWrite={onWrite} />
    if (state.status === 'failed') {
      return (
        <main className="page boot">
          <Empty
            title="CareerOS can't reach your saved data here. Open it in the Claude app and try again."
            action={
              <Button variant="primary" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </Button>
            }
          />
        </main>
      )
    }
    if (state.status === 'update-failed') {
      return (
        <main className="page boot">
          <Empty
            title={UPDATE_FAILED}
            action={
              <Button variant="primary" onClick={() => setAttempt((n) => n + 1)}>
                {TRY_AGAIN}
              </Button>
            }
          />
        </main>
      )
    }
    if (state.status === 'updating') {
      return (
        <main className="page boot">
          <div className="stack-tight">
            <p>{UPDATING}</p>
            <p>{updatingProgress(state.done, state.total)}</p>
          </div>
        </main>
      )
    }
    return (
      <main className="page boot">
        <p role="status">Opening CareerOS…</p>
      </main>
    )
  }, [state, onWrite])

  return (
    <>
      {body}
      <ToastHost />
      <Announcer />
    </>
  )
}
