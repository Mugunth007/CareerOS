import type { Runtime } from '../runtime/types'
import { exportBackup } from './backup'
import { STEPS, currentSchema, type Step } from './migrations'
import { COLLECTIONS, baseOf, type Repo } from './repo'
import { SCHEMA_VERSION, type Id, type SchemaDoc } from './types'

type Store = Runtime['store']

/**
 * The collections whose documents a step's `doc` sees, by the kind's name (`records` for each of its buckets). Each is
 * read with one list: a bucket holds at most SHARD_CAP, under LIST_LIMIT. Meta documents change in `after`; backups
 * and the diagnostics log never change, and neither counts as data on its own.
 */
const NOT_DATA = ['backups', 'backupPages', 'diagnostics']
const MIGRATED = COLLECTIONS.filter((c) => c !== 'meta' && !NOT_DATA.includes(c))

/** The version of data with these steps applied: just below the first step still to run, if any. */
function versionOf(applied: string[], steps: Step[]): number {
  const next = steps.find((s) => !applied.includes(s.id))
  return next ? next.to - 1 : (steps.at(-1)?.to ?? SCHEMA_VERSION)
}

async function hasData(store: Store): Promise<boolean> {
  for (const name of COLLECTIONS) {
    if (NOT_DATA.includes(name)) continue
    if ((await store.list(name)).length > 0) return true
  }
  return false
}

/** The stored schema document; with data and none stored, schema 1 with no steps run; null for an empty store. */
async function stored(store: Store): Promise<SchemaDoc | null> {
  const doc = await store.get<SchemaDoc>('meta', 'schema')
  if (doc) return doc
  return (await hasData(store)) ? { id: 'schema', version: 1, steps: [], history: [] } : null
}

/** The steps still to run on the stored data, in order. An empty store has none. */
export async function pending(store: Store, steps: Step[] = STEPS): Promise<Step[]> {
  const doc = await stored(store)
  return doc ? steps.filter((s) => !doc.steps.includes(s.id)) : []
}

/**
 * Brings the stored data to SCHEMA_VERSION. An empty store is marked current at once, with no backup. Otherwise the
 * store is backed up in the account first (if that fails, nothing changes and it throws), then each pending step runs
 * over every document, writing only those that change, and is recorded in meta `schema` before the next starts, so a
 * run that stops resumes at the next step. Steps are idempotent, so two tabs running it at once end the same.
 * `onProgress(done, total)` counts steps: 0 first, then after each one.
 */
export async function migrateStore(
  repo: Repo,
  store: Store,
  onProgress?: (done: number, total: number) => void,
  steps: Step[] = STEPS
): Promise<void> {
  const doc = await stored(store)
  if (!doc) {
    await store.put('meta', 'schema', currentSchema([], steps))
    return
  }
  const todo = steps.filter((s) => !doc.steps.includes(s.id))
  if (todo.length === 0) return
  await repo.backups.save(await exportBackup(repo, doc.version))
  onProgress?.(0, todo.length)
  const applied = [...doc.steps]
  const history = [...doc.history]
  for (const [i, step] of todo.entries()) {
    if (step.doc)
      for (const name of MIGRATED)
        for (const d of await store.list<{ id?: Id }>(name)) {
          if (!d.id) continue
          const next = step.doc(baseOf(name), d)
          if (next !== null) await store.put(name, d.id, next)
        }
    await step.after?.(repo)
    applied.push(step.id)
    history.push({ step: step.id, at: new Date().toISOString() })
    await store.put<SchemaDoc>('meta', 'schema', {
      id: 'schema',
      version: versionOf(applied, steps),
      steps: applied,
      history
    })
    onProgress?.(i + 1, todo.length)
  }
}
