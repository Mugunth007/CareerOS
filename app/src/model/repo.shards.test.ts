import { afterEach, describe, expect, it } from 'vitest'
import { localRuntime } from '../runtime/local'
import { CAPS, LIST_LIMIT, SHARDS, SHARD_CAP, listFull, resetListFull } from '../runtime/limits'
import { exportBackup, importBackup } from './backup'
import { FullError } from './errors'
import { migrateStore } from './migrate'
import { STEPS } from './migrations'
import { SHARDED, baseOf, bucketName, createRepo, shardOf } from './repo'
import type { Rec, Source } from './types'

// Split collections (#283, docs/specs/model.md "Reading and size limits"), on a local store whose list stops at
// LIST_LIMIT, as the artifact's does.

afterEach(resetListFull)

const T = '2026-11-01T00:00:00.000Z'
const rec = (i: number): Rec => ({
  id: `rec_${i}`,
  kind: 'skill',
  name: `Skill ${i}`,
  updatedAt: T,
  prov: { sourceId: 's1', quote: `Skill ${i}`, review: 'confirmed' }
})
const src = (i: number): Source => ({ id: `src_${i}`, kind: 'typed', name: `s${i}`, text: 't', addedAt: T })
const capped = () => localRuntime({ capList: true })
const MANY = 1500

describe('buckets', () => {
  it('spreads ids over every bucket, and the same id always goes to the same one', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 200; i++) seen.add(shardOf(`rec_${i}`))
    expect(seen.size).toBe(SHARDS)
    expect(shardOf('rec_7')).toBe(shardOf('rec_7'))
    expect(bucketName('records', 3)).toBe('records_3')
    expect(baseOf('records_3')).toBe('records')
    expect(baseOf('records')).toBe('records')
    expect(baseOf('contacts')).toBe('contacts')
  })

  it(`round-trips ${MANY} records through all() with no list-full banner, and get finds each`, async () => {
    const rt = capped()
    const repo = createRepo(rt.store)
    for (let i = 0; i < MANY; i++) await repo.records.put(rec(i))
    const all = await repo.records.all()
    expect(all).toHaveLength(MANY)
    expect(listFull()).toBe(false)
    for (let i = 0; i < MANY; i++) expect(await repo.records.get(`rec_${i}`)).toMatchObject({ id: `rec_${i}`, rev: 1 })
    for (let n = 0; n < SHARDS; n++)
      expect((await rt.store.list(bucketName('records', n))).length).toBeLessThan(LIST_LIMIT)
    expect(await rt.store.list('records')).toEqual([])
    expect(repo.counts()).toMatchObject({ records: MANY })
  })

  it('still shows the banner when one bucket is listed full', async () => {
    const rt = capped()
    for (let i = 0; i < LIST_LIMIT; i++) await rt.store.put('records_0', `r${i}`, { id: `r${i}` })
    await createRepo(rt.store).records.all()
    expect(listFull()).toBe(true)
  })
})

describe('caps', () => {
  it('refuses a new source past the cap with FullError and writes nothing, but saves an existing one', async () => {
    const rt = localRuntime()
    const repo = createRepo(rt.store)
    for (let i = 0; i < CAPS.sources; i++) {
      const s = src(i)
      await rt.store.put(bucketName('sources', shardOf(s.id)), s.id, { ...s, rev: 1 })
    }
    await repo.sources.all()
    expect(repo.counts().sources).toBe(CAPS.sources)
    const err = await repo.sources.put(src(CAPS.sources)).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(FullError)
    expect((err as FullError).collection).toBe('sources')
    expect(await repo.sources.get(src(CAPS.sources).id)).toBeNull()
    expect(await repo.sources.put({ ...src(0), name: 'changed', rev: 1 })).toBe(2)
    // Removing one leaves room again.
    await repo.sources.remove(src(1).id)
    expect(await repo.sources.put(src(CAPS.sources))).toBe(1)
  })

  it('refuses a new document whose bucket holds SHARD_CAP', async () => {
    const rt = localRuntime()
    const repo = createRepo(rt.store)
    const ids: string[] = []
    for (let i = 0; ids.length <= SHARD_CAP; i++) if (shardOf(`rec_${i}`) === 0) ids.push(`rec_${i}`)
    for (const id of ids.slice(0, SHARD_CAP)) await rt.store.put('records_0', id, { ...rec(0), id, rev: 1 })
    await repo.records.all()
    await expect(repo.records.put({ ...rec(0), id: ids[SHARD_CAP] })).rejects.toBeInstanceOf(FullError)
  })

  it('does not refuse before the first full read', async () => {
    const repo = createRepo(localRuntime().store)
    expect(repo.counts()).toEqual({})
    expect(await repo.records.put(rec(1))).toBe(1)
  })
})

describe('migration step 2-shards', () => {
  const flat = async (rt: ReturnType<typeof capped>, n: number) => {
    for (let i = 0; i < n; i++) await rt.store.put('records', `rec_${i}`, { ...rec(i), rev: 3 })
    // Data in schema 2 from before this step.
    await rt.store.put('meta', 'schema', {
      id: 'schema',
      version: 2,
      steps: ['2-schema', '2-upgrade-backup'],
      history: []
    })
  }

  it(`moves ${MANY} flat records into their buckets, leaves the flat collection empty, and does nothing again`, async () => {
    const rt = capped()
    await flat(rt, MANY)
    const repo = createRepo(rt.store)
    await migrateStore(repo, rt.store)
    expect(await rt.store.list('records')).toEqual([])
    const all = await createRepo(rt.store).records.all()
    expect(all).toHaveLength(MANY)
    // Moved as they are: the rev is left alone.
    expect(all.every((r) => r.rev === 3)).toBe(true)
    for (let n = 0; n < SHARDS; n++)
      for (const d of await rt.store.list<{ id: string }>(bucketName('records', n))) expect(shardOf(d.id)).toBe(n)
    expect(await rt.store.get('meta', 'schema')).toMatchObject({ steps: STEPS.map((s) => s.id) })

    let puts = 0
    const put = rt.store.put
    rt.store.put = (async (c: string, id: string, doc: unknown) => {
      puts++
      return put(c, id, doc)
    }) as typeof put
    await createRepo(rt.store).splitFlat()
    await migrateStore(createRepo(rt.store), rt.store)
    expect(puts).toBe(0)
  })

  it('after a run that stopped between the two writes, keeps the copy in the bucket and removes the old one', async () => {
    const rt = capped()
    await flat(rt, 3)
    const b = bucketName('records', shardOf('rec_1'))
    await rt.store.put(b, 'rec_1', { ...rec(1), name: 'Saved since', rev: 4 })
    await createRepo(rt.store).splitFlat()
    expect(await rt.store.list('records')).toEqual([])
    expect(await createRepo(rt.store).records.get('rec_1')).toMatchObject({ name: 'Saved since', rev: 4 })
  })

  it('lists flat documents in all() until they are moved, so the backup before it is whole', async () => {
    const rt = localRuntime()
    await flat(rt, 5)
    const repo = createRepo(rt.store)
    expect(await repo.records.all()).toHaveLength(5)
    expect(JSON.parse(await exportBackup(repo)).records).toHaveLength(5)
  })

  it("passes each bucket's documents to a step's doc under the kind's name", async () => {
    const rt = localRuntime()
    const repo = createRepo(rt.store)
    await rt.store.put('meta', 'schema', { id: 'schema', version: 2, steps: STEPS.map((s) => s.id), history: [] })
    await repo.records.put(rec(1))
    const seen: string[] = []
    const step = {
      id: 'test-doc',
      to: 2,
      doc: (c: string, d: unknown) => {
        seen.push(c)
        return c === 'records' ? { ...(d as Rec), name: 'Renamed' } : null
      }
    }
    await migrateStore(repo, rt.store, undefined, [...STEPS, step])
    expect(seen).toContain('records')
    expect(seen.some((c) => /_\d+$/.test(c))).toBe(false)
    expect(await repo.records.get('rec_1')).toMatchObject({ name: 'Renamed' })
  })
})

describe('wipe and backup cover every bucket', () => {
  it(`deletes and restores ${MANY} records and 100 sources across the buckets`, async () => {
    const rt = capped()
    const repo = createRepo(rt.store)
    for (let i = 0; i < MANY; i++) await repo.records.put(rec(i))
    for (let i = 0; i < 100; i++) await repo.sources.put(src(i))
    const json = await exportBackup(repo)
    expect(JSON.parse(json).records).toHaveLength(MANY)
    await repo.wipe()
    for (const name of SHARDED)
      for (let n = 0; n < SHARDS; n++) expect(await rt.store.list(bucketName(name, n))).toEqual([])
    expect(await importBackup(repo, json)).toEqual({ ok: true })
    expect(await repo.records.all()).toHaveLength(MANY)
    expect(await repo.sources.all()).toHaveLength(100)
    expect(listFull()).toBe(false)
  })
})
