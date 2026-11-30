import type { Repo } from '../model/repo'
import type { Activity } from '../model/types'

/** An entry as a store gives it; its time is added here. */
export type Done = Omit<Activity, 'at'>

/**
 * Adds entries to the activity log after a save that worked (docs/specs/model.md, Activity). A failed append never
 * fails the action, and nothing is shown: the log is for Done so far only.
 */
export async function logActivity(repo: Repo, ...done: Done[]): Promise<void> {
  if (done.length === 0) return
  const at = new Date().toISOString()
  try {
    await repo.activity.append(...done.map((d) => ({ ...d, at })))
  } catch {
    /* the action itself was saved */
  }
}

/**
 * Runs `each` over the items in turn, then logs an entry for each one that was saved, even when a later one failed
 * (its error is thrown on after the log).
 */
export async function eachLogged<T>(
  repo: Repo,
  items: readonly T[],
  each: (x: T) => Promise<unknown>,
  entry: (x: T) => Done
): Promise<void> {
  const saved: T[] = []
  try {
    for (const x of items) {
      await each(x)
      saved.push(x)
    }
  } finally {
    await logActivity(repo, ...saved.map(entry))
  }
}

/** The entry for a fact. */
export const factDone = (kind: 'fact-confirmed' | 'fact-rejected' | 'fact-edited', id: string): Done => ({
  kind,
  ref: { collection: 'records', id }
})
