// Run documents for resumable workflows (#285): the repo collection, the recovery rule at load, compaction, and
// that runs are working state (Delete everything removes them, backups leave them out).
import { describe, expect, it } from 'vitest'
import { localRuntime } from '../runtime/local'
import { AT } from '../test/builders'
import { exportBackup, importBackup } from './backup'
import { ConflictError } from './errors'
import { createRepo } from './repo'
import { ended, pruneRuns, recoverRuns, recovered, tidyRuns, toPrune } from './runs'
import { RunSchema } from './schemas'
import type { Run } from './types'

const NOW = new Date('2026-11-29T12:00:00.000Z')
const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString()
const DAY = 24 * 60 * 60 * 1000

const aRun = (over: Partial<Run> = {}): Run => ({
  id: 'run_1',
  workflow: 'readJobs',
  version: 1,
  status: 'running',
  steps: [
    { key: 'h1:readPosting@1', status: 'done', input: { url: 'https://jobs.example.com/1' }, resultIds: ['tgt_1'] },
    { key: 'h2:readPosting@1', status: 'running', input: { messageId: 'msg_p', block: 0 }, resultIds: [] },
    { key: 'h3:readPosting@1', status: 'pending', input: { url: 'https://jobs.example.com/3' }, resultIds: [] }
  ],
  done: 1,
  total: 3,
  conversationId: 'conv_1',
  lock: { tab: 'tab_a', heartbeatAt: ago(5 * 60_000) },
  createdAt: AT,
  updatedAt: AT,
  ...over
})
const fresh = () => createRepo(localRuntime().store)

describe('runs', () => {
  it('round-trip through the repo, and unfinished() lists only those not ended', async () => {
    const repo = fresh()
    const run = aRun()
    const rev = await repo.runs.put(run)
    expect(await repo.runs.get('run_1')).toEqual({ ...run, rev })
    for (const status of ['pending', 'waiting', 'paused', 'done', 'stopped', 'failed'] as const)
      await repo.runs.put(aRun({ id: `run_${status}`, status }))
    expect((await repo.runs.unfinished()).map((r) => r.status).sort()).toEqual([
      'paused',
      'pending',
      'running',
      'waiting'
    ])
    await repo.runs.remove('run_1')
    expect(await repo.runs.get('run_1')).toBeNull()
  })

  it('a save over a run another tab saved since is a conflict, so two tabs cannot both take it', async () => {
    const repo = fresh()
    const rev = await repo.runs.put(aRun())
    const mine = { ...aRun(), rev, lock: { tab: 'tab_a', heartbeatAt: NOW.toISOString() } }
    await repo.runs.put({ ...aRun(), rev, lock: { tab: 'tab_b', heartbeatAt: NOW.toISOString() } })
    await expect(repo.runs.put(mine)).rejects.toBeInstanceOf(ConflictError)
    expect((await repo.runs.get('run_1'))!.lock!.tab).toBe('tab_b')
  })

  it('a 10-step run with 10 link inputs is well under the 256 KiB document limit', () => {
    const url = `https://jobs.example.com/${'x'.repeat(2000 - 26)}`
    const run = aRun({
      steps: Array.from({ length: 10 }, (_, i) => ({
        key: `${'f'.repeat(64)}:readPosting@1`,
        status: 'done' as const,
        input: { url },
        resultIds: [`tgt_${'a'.repeat(20)}${i}`, `fit_${'b'.repeat(20)}${i}`],
        error: 'rate-limited'
      })),
      total: 10
    })
    expect(RunSchema.safeParse(run).success).toBe(true)
    expect(new TextEncoder().encode(JSON.stringify(run)).length).toBeLessThan(32 * 1024)
  })

  it('the schema keeps inputs small and errors as codes', () => {
    const step = aRun().steps[0]
    expect(RunSchema.safeParse(aRun({ steps: [{ ...step, error: "Claude couldn't read it" }] })).success).toBe(false)
    expect(RunSchema.safeParse(aRun({ steps: [{ ...step, input: { url: 'x'.repeat(2001) } }] })).success).toBe(false)
    expect(RunSchema.safeParse(aRun({ steps: [{ ...step, error: 'too-long' }] })).success).toBe(true)
  })
})

describe('recovery on load', () => {
  it('a stale running step goes back to pending and the run is paused, with its lock gone', async () => {
    const repo = fresh()
    await repo.runs.put(aRun())
    const changed = await recoverRuns(repo, NOW)
    const run = (await repo.runs.get('run_1'))!
    expect(changed).toEqual([run])
    expect(run.status).toBe('paused')
    expect(run.steps.map((s) => s.status)).toEqual(['done', 'pending', 'pending'])
    expect(run.lock).toBeUndefined()
    expect(run.updatedAt).toBe(NOW.toISOString())
    expect(run.steps[1].input).toEqual({ messageId: 'msg_p', block: 0 })
  })

  it('leaves a run whose tab said so within 60 seconds alone', async () => {
    const repo = fresh()
    const run = aRun({ lock: { tab: 'tab_a', heartbeatAt: ago(59_000) } })
    const rev = await repo.runs.put(run)
    expect(await recoverRuns(repo, NOW)).toEqual([])
    expect(await repo.runs.get('run_1')).toEqual({ ...run, rev })
  })

  it('a run with no lock is paused; a waiting run stays waiting; an ended run and a paused one are left alone', () => {
    expect(recovered(aRun({ status: 'pending', lock: undefined }), NOW)!.status).toBe('paused')
    const waiting = recovered(aRun({ status: 'waiting' }), NOW)!
    expect(waiting.status).toBe('waiting')
    expect(waiting.steps[1].status).toBe('pending')
    expect(recovered(aRun({ status: 'done' }), NOW)).toBeNull()
    const paused = aRun({ status: 'paused', lock: undefined, steps: [{ ...aRun().steps[2] }] })
    expect(recovered(paused, NOW)).toBeNull()
  })

  it('leaves a run another tab saved meanwhile, and a document it cannot read', async () => {
    const repo = fresh()
    await repo.runs.put(aRun())
    await repo.runs.put(aRun({ id: 'run_bad', steps: [{ ...aRun().steps[1], error: 'Some words' }] }))
    const put = repo.runs.put
    repo.runs.put = (doc) => (doc.id === 'run_1' ? Promise.reject(new ConflictError('runs', doc.id)) : put(doc))
    expect(await recoverRuns(repo, NOW)).toEqual([])
    repo.runs.put = put
    expect((await repo.runs.get('run_bad'))!.status).toBe('running')
  })
})

describe('compaction', () => {
  it('a run that ends drops each step input and keeps result ids and errors', () => {
    const run = aRun({
      steps: [...aRun().steps.slice(0, 2), { ...aRun().steps[2], status: 'failed', error: 'rate-limited' }]
    })
    const out = ended(run, 'stopped', NOW)
    expect(out.status).toBe('stopped')
    expect(out.lock).toBeUndefined()
    expect(out.updatedAt).toBe(NOW.toISOString())
    expect(out.steps).toEqual([
      { key: 'h1:readPosting@1', status: 'done', resultIds: ['tgt_1'] },
      { key: 'h2:readPosting@1', status: 'running', resultIds: [] },
      { key: 'h3:readPosting@1', status: 'failed', resultIds: [], error: 'rate-limited' }
    ])
    expect(RunSchema.safeParse(out).success).toBe(true)
  })

  it('removes ended runs older than 30 days, keeps at most 50, and never removes an unfinished one', async () => {
    const repo = fresh()
    await repo.runs.put(aRun({ id: 'run_old', status: 'done', updatedAt: ago(31 * DAY) }))
    await repo.runs.put(aRun({ id: 'run_old_paused', status: 'paused', updatedAt: ago(90 * DAY) }))
    for (let i = 0; i < 52; i++)
      await repo.runs.put(aRun({ id: `run_${String(i).padStart(2, '0')}`, status: 'done', updatedAt: ago(i * 1000) }))
    await pruneRuns(repo, NOW)
    const left = (await repo.runs.all()).map((r) => r.id)
    expect(left).toHaveLength(51)
    expect(left).toContain('run_old_paused')
    expect(left).not.toContain('run_old')
    expect(left).not.toContain('run_50')
    expect(left).not.toContain('run_51')
    expect(left).toContain('run_49')
  })

  it('keeps an ended run from 29 days ago', () => {
    expect(toPrune([aRun({ status: 'failed', updatedAt: ago(29 * DAY) })], NOW)).toEqual([])
  })

  it('tidyRuns recovers and prunes in one go', async () => {
    const repo = fresh()
    await repo.runs.put(aRun())
    await repo.runs.put(aRun({ id: 'run_old', status: 'done', updatedAt: ago(40 * DAY) }))
    await tidyRuns(repo, NOW)
    expect((await repo.runs.all()).map((r) => [r.id, r.status])).toEqual([['run_1', 'paused']])
  })
})

describe('runs are working state', () => {
  it('Delete everything empties runs', async () => {
    const repo = fresh()
    await repo.runs.put(aRun())
    await repo.runs.put(aRun({ id: 'run_2', status: 'done' }))
    await repo.wipe()
    expect(await repo.runs.all()).toEqual([])
  })

  it('a backup does not include them', async () => {
    const repo = fresh()
    await repo.runs.put(aRun())
    const json = await exportBackup(repo)
    expect(Object.keys(JSON.parse(json))).not.toContain('runs')
    expect(json).not.toContain('run_1')
    // Restoring a file starts from an empty store, so a run there goes too.
    const to = fresh()
    await to.runs.put(aRun({ id: 'run_9' }))
    expect(await importBackup(to, json)).toEqual({ ok: true })
    expect(await to.runs.all()).toEqual([])
  })
})
