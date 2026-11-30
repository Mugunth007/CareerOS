import { describe, expect, it } from 'vitest'
import { localRuntime } from '../runtime/local'
import { DIAGNOSTICS_KEEP, PAGE_BYTES } from '../runtime/limits'
import { aRecord, seededRepo } from '../test/builders'
import { exportBackup, importBackup } from './backup'
import { migrateStore, pending } from './migrate'
import { createRepo } from './repo'
import type { Diagnostic } from './types'

const entry = (at: string, over: Partial<Diagnostic> = {}): Diagnostic => ({
  at,
  task: 'readResume',
  version: 1,
  tier: 'default',
  attempt: 1,
  promptBytes: 100,
  answerBytes: 50,
  ms: 900,
  code: 'ok',
  ...over
})
const dayAt = (d: number) => new Date(Date.UTC(2026, 9, 1 + d, 10)).toISOString()
const many = (n: number, at: string) => Array.from({ length: n }, () => entry(at))

describe('diagnostics log', () => {
  it('keeps one document a day, and all() gives every entry oldest first', async () => {
    const rt = localRuntime()
    const repo = createRepo(rt.store)
    await repo.diagnostics.append(entry('2026-11-28T10:00:00.000Z', { task: 'b' }))
    await repo.diagnostics.append(entry('2026-11-27T10:00:00.000Z', { task: 'a' }))
    await repo.diagnostics.append(entry('2026-11-28T11:00:00.000Z', { task: 'c' }))
    expect((await rt.store.list<{ id: string }>('diagnostics')).map((d) => d.id).sort()).toEqual([
      '2026-11-27',
      '2026-11-28'
    ])
    expect((await repo.diagnostics.all()).map((e) => e.task)).toEqual(['a', 'b', 'c'])
  })

  it('keeps both entries when two windows append to the same day at once', async () => {
    const rt = localRuntime()
    const a = createRepo(rt.store)
    const at = '2026-11-28T10:00:00.000Z'
    await a.diagnostics.append(entry(at, { task: 'first' }))
    const get = rt.store.get
    let raced = false
    const b = createRepo({
      ...rt.store,
      get: (async (c: string, id: string) => {
        const doc = await get(c, id)
        if (c === 'diagnostics' && !raced) {
          raced = true
          await a.diagnostics.append(entry(at, { task: 'from-a' }))
        }
        return doc
      }) as typeof rt.store.get
    })
    await b.diagnostics.append(entry(at, { task: 'from-b' }))
    expect((await a.diagnostics.all()).map((e) => e.task).sort()).toEqual(['first', 'from-a', 'from-b'])
  })

  it('holds about DIAGNOSTICS_KEEP entries, removing the oldest days first', async () => {
    const repo = createRepo(localRuntime().store)
    // 30 days of 100 entries each: 3,000 in all.
    for (let d = 0; d < 30; d++) await repo.diagnostics.append(...many(100, dayAt(d)))
    const kept = await repo.diagnostics.all()
    expect(kept.length).toBeLessThanOrEqual(DIAGNOSTICS_KEEP)
    expect(kept.length).toBeGreaterThan(DIAGNOSTICS_KEEP - 100)
    expect(kept[0].at).toBe(dayAt(10))
    expect(kept.at(-1)?.at).toBe(dayAt(29))
  })

  it('keeps a busy day under a page, its oldest entries going first', async () => {
    const rt = localRuntime()
    const repo = createRepo(rt.store)
    const at = '2026-11-28T10:00:00.000Z'
    const perPage = Math.ceil(PAGE_BYTES / JSON.stringify(entry(at)).length)
    await repo.diagnostics.append(...many(perPage - 5, at))
    await repo.diagnostics.append(...many(20, at).map((e) => ({ ...e, task: 'latest' })))
    const doc = await rt.store.get('diagnostics', '2026-11-28')
    expect(new TextEncoder().encode(JSON.stringify(doc)).length).toBeLessThanOrEqual(PAGE_BYTES + 100)
    expect((await repo.diagnostics.all()).filter((e) => e.task === 'latest')).toHaveLength(20)
  })

  it('clear() empties it', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.diagnostics.append(entry(dayAt(0)))
    await repo.diagnostics.append(entry(dayAt(1)))
    await repo.diagnostics.clear()
    expect(await repo.diagnostics.all()).toEqual([])
  })

  it('is never in a backup, a restore keeps it, and Delete everything removes it', async () => {
    const repo = await seededRepo(localRuntime(), { records: [aRecord('skill', { id: 'rec_a', name: 'SQL' })] })
    await repo.diagnostics.append(entry(dayAt(0)))
    const json = await exportBackup(repo)
    expect(json).not.toContain('diagnostics')
    expect(json).not.toContain('readResume')
    expect(await importBackup(repo, json)).toEqual({ ok: true })
    expect(await repo.diagnostics.all()).toHaveLength(1)
    await repo.wipe()
    expect(await repo.diagnostics.all()).toEqual([])
  })

  it('a store holding only diagnostics counts as empty for migrations', async () => {
    const rt = localRuntime()
    const repo = createRepo(rt.store)
    await repo.diagnostics.append(entry(dayAt(0)))
    expect(await pending(rt.store)).toEqual([])
    await migrateStore(repo, rt.store)
    expect(await repo.diagnostics.all()).toHaveLength(1)
  })
})
