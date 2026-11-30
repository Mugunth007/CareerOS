import { describe, expect, it } from 'vitest'
import { doneCounts } from '../features/today/done'
import { localRuntime } from '../runtime/local'
import { PAGE_BYTES } from '../runtime/limits'
import { aDraft, aFirstWeek, aRecord, aTarget, seededRepo } from '../test/builders'
import { expectOnlyIdsAndFixedValues } from '../test/activity'
import { exportBackup, importBackup } from './backup'
import { migrateStore } from './migrate'
import { seedActivity } from './migrations/activity'
import { createRepo } from './repo'
import type { Activity } from './types'

const entry = (at: string, id = 'rec_1', over: Partial<Activity> = {}): Activity => ({
  at,
  kind: 'fact-confirmed',
  ref: { collection: 'records', id },
  ...over
})

describe('activity log', () => {
  it('keeps one document a day, and since(day) gives the entries from that day on, oldest first', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.activity.append(entry('2026-11-27T10:00:00.000Z', 'a'))
    await repo.activity.append(entry('2026-11-28T10:00:00.000Z', 'b'))
    await repo.activity.append(entry('2026-11-28T11:00:00.000Z', 'c'))
    expect((await repo.activity.days()).map((d) => d.id)).toEqual(['2026-11-27', '2026-11-28'])
    expect((await repo.activity.since()).map((e) => e.ref.id)).toEqual(['a', 'b', 'c'])
    expect((await repo.activity.since('2026-11-28')).map((e) => e.ref.id)).toEqual(['b', 'c'])
  })

  it('keeps both entries when two windows append to the same day at once', async () => {
    const rt = localRuntime()
    const a = createRepo(rt.store)
    const at = '2026-11-28T10:00:00.000Z'
    await a.activity.append(entry(at, 'first'))
    // Window B reads the day, then window A saves to it before B writes: B's save conflicts, reads again, and retries.
    const get = rt.store.get
    let raced = false
    const b = createRepo({
      ...rt.store,
      get: (async (c: string, id: string) => {
        const doc = await get(c, id)
        if (c === 'activity' && !raced) {
          raced = true
          await a.activity.append(entry(at, 'from-a'))
        }
        return doc
      }) as typeof rt.store.get
    })
    await b.activity.append(entry(at, 'from-b'))
    expect((await a.activity.since()).map((e) => e.ref.id).sort()).toEqual(['first', 'from-a', 'from-b'])
  })

  it('goes on in another document once a day holds a page of entries', async () => {
    const repo = createRepo(localRuntime().store)
    const at = '2026-11-28T10:00:00.000Z'
    const many = (n: number, from: number) => Array.from({ length: n }, (_, i) => entry(at, `rec_${from + i}`))
    const perPage = Math.ceil(PAGE_BYTES / JSON.stringify(entry(at, 'rec_0000')).length)
    await repo.activity.append(...many(perPage - 10, 0))
    await repo.activity.append(...many(20, perPage))
    expect((await repo.activity.days()).map((d) => d.id)).toEqual(['2026-11-28', '2026-11-28:1'])
    expect(await repo.activity.since('2026-11-28')).toHaveLength(perPage + 10)
  })

  it('removes days older than 730 when a new day starts', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.activity.append(entry('2024-11-01T10:00:00.000Z', 'old'))
    await repo.activity.append(entry('2024-12-15T10:00:00.000Z', 'kept'))
    await repo.activity.append(entry('2026-11-28T10:00:00.000Z', 'new'))
    expect((await repo.activity.days()).map((d) => d.id)).toEqual(['2024-12-15', '2026-11-28'])
  })

  it('is in backups and gone after Delete everything', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.activity.append(entry('2026-11-28T10:00:00.000Z'))
    const json = await exportBackup(repo)
    expect(JSON.parse(json).activity).toHaveLength(1)
    const other = createRepo(localRuntime().store)
    expect(await importBackup(other, json)).toEqual({ ok: true })
    expect(await other.activity.since()).toEqual(await repo.activity.since())
    await repo.wipe()
    expect(await repo.activity.since()).toEqual([])
  })
})

describe('step 2-activity-seed', () => {
  const data = () => ({
    records: [
      aRecord('skill', { id: 'rec_a', name: 'SQL' }),
      aRecord('skill', { id: 'rec_b', name: 'Go', review: 'unreviewed' }),
      aRecord('skill', { id: 'rec_c', name: 'Rust', review: 'rejected' })
    ],
    targets: [
      aTarget({ id: 'tgt_1' }),
      aTarget({ id: 'tgt_2', status: 'Applied' }),
      aTarget({ id: 'tgt_3', status: 'Interviewing' }),
      aTarget({ id: 'tgt_4', status: 'Rejected' })
    ],
    drafts: [aDraft({ id: 'draft_1', copiedOn: '2026-11-20' }), aDraft({ id: 'draft_2' })],
    plans: [aFirstWeek({ id: 'plan_week', done: ['tell', 'job'] })]
  })

  it('gives a 1.x profile the counts it had, and run again adds nothing', async () => {
    const rt = localRuntime()
    const repo = await seededRepo(rt, data())
    await repo.meta.remove('schema')
    await migrateStore(repo, rt.store)
    const log = await repo.activity.since()
    expect(log.every((e) => e.seeded)).toBe(true)
    expectOnlyIdsAndFixedValues(log)
    expect(doneCounts(log)).toEqual({ confirmed: 1, copied: 1, steps: 2, applied: 3, replied: 2, screens: 1 })
    await seedActivity(repo)
    expect(await repo.activity.since()).toEqual(log)
  })

  it('a removed job still counts as applied', async () => {
    const repo = await seededRepo(localRuntime(), data())
    await seedActivity(repo)
    await repo.targets.remove('tgt_2')
    expect(doneCounts(await repo.activity.since()).applied).toBe(3)
  })
})
