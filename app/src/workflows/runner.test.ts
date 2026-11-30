// The workflow runner (#286) with the local runtime: steps one at a time, a run document saved after each, Stop, one
// run at a time, the lock and its takeover, continuing after a reload, and runs of an older version.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConflictError } from '../model/errors'
import { createRepo, type Repo } from '../model/repo'
import { recoverRuns } from '../model/runs'
import type { Run } from '../model/types'
import { localRuntime } from '../runtime/local'
import { RUNS } from '../runtime/limits'
import { createRunner } from './runner'
import { StepFailed, type Step, type Workflow } from './workflow'

const T0 = new Date('2026-11-29T12:00:00.000Z')
type Plan = 'ok' | 'fail' | 'hang'

/** A workflow whose steps do what `plan` says: make a document, fail, or wait until stopped. Says what ran. */
function testFlow(version = 1) {
  const ran: string[] = []
  let started: () => void = () => undefined
  const hanging = new Promise<void>((r) => (started = r))
  const flow: Workflow<Plan[]> = {
    id: 'test',
    version,
    plan: (plan) => plan.map((p, i) => ({ key: `s${i}:${p}`, input: { url: `https://jobs.example.test/${i}` } })),
    async runStep(step: Step, _ctx, signal) {
      ran.push(step.key)
      const what = step.key.split(':')[1] as Plan
      if (what === 'fail') throw new StepFailed('rate-limited')
      if (what === 'hang') {
        started()
        await new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))))
      }
      return { resultIds: [`tgt_${step.key.split(':')[0]}`] }
    }
  }
  return { flow, ran, hanging }
}

const tab = (repo: Repo, flow: Workflow<Plan[]>, name: string, now: () => Date = () => T0) =>
  createRunner(repo, [flow as Workflow<unknown>], { tab: name, now })
const fresh = () => createRepo(localRuntime().store)
const only = async (repo: Repo) => (await repo.runs.all())[0]

afterEach(() => vi.useRealTimers())

describe('the workflow runner', () => {
  it('runs every step in order, saving the run after each; a failed step keeps its code and the rest go on', async () => {
    const repo = fresh()
    const { flow, ran } = testFlow()
    const runner = tab(repo, flow, 'tab_a')
    const seen: Run[] = []
    runner.subscribe((r) => seen.push(r))
    const out = await runner.start(flow, ['ok', 'fail', 'ok'], 'conv_1')
    expect(out.kind).toBe('ended')
    expect(ran).toEqual(['s0:ok', 's1:fail', 's2:ok'])
    const run = await only(repo)
    expect(run).toMatchObject({ status: 'done', done: 2, total: 3, conversationId: 'conv_1', workflow: 'test' })
    expect(run.lock).toBeUndefined()
    expect(run.steps.map((s) => [s.status, s.resultIds, s.error])).toEqual([
      ['done', ['tgt_s0'], undefined],
      ['failed', [], 'rate-limited'],
      ['done', ['tgt_s2'], undefined]
    ])
    // Ended runs drop their steps' inputs (compaction).
    expect(run.steps.every((s) => s.input === undefined)).toBe(true)
    // Saved as each step starts and ends, so a reload never repeats one that finished.
    expect(seen.filter((r) => r.steps[0].status === 'done' && r.steps[1].status === 'running')).toHaveLength(1)
    expect(seen.at(-1)?.rev).toBe(run.rev)
  })

  it('Stop aborts the step running, keeps the finished ones and ends the run as stopped', async () => {
    const repo = fresh()
    const { flow, ran, hanging } = testFlow()
    const runner = tab(repo, flow, 'tab_a')
    const going = runner.start(flow, ['ok', 'hang', 'ok'])
    await hanging
    runner.stop((await only(repo)).id)
    const out = await going
    expect(out.kind).toBe('ended')
    expect(ran).toEqual(['s0:ok', 's1:hang'])
    const run = await only(repo)
    expect(run.status).toBe('stopped')
    expect(run.steps.map((s) => s.status)).toEqual(['done', 'pending', 'pending'])
    expect(run.steps[0].resultIds).toEqual(['tgt_s0'])
  })

  it('continues after a reload without repeating the steps that finished', async () => {
    const repo = fresh()
    const { flow, ran, hanging } = testFlow()
    const before = tab(repo, flow, 'tab_a')
    const going = before.start(flow, ['ok', 'hang', 'ok'])
    await hanging
    // The page closes partway: two minutes on, a new page recovers the run and the person presses Continue.
    const later = new Date(T0.getTime() + 2 * 60_000)
    const [paused] = await recoverRuns(repo, later)
    expect(paused).toMatchObject({ status: 'paused', done: 1 })
    const { flow: again, ran: ranAgain } = testFlow()
    // In the new page, the step that hung reads at once.
    again.runStep = async (step) => {
      ranAgain.push(step.key)
      return { resultIds: [`tgt_${step.key.split(':')[0]}`] }
    }
    const out = await tab(repo, again, 'tab_b', () => later).continue(paused.id)
    expect(out.kind).toBe('ended')
    expect(ranAgain).toEqual(['s1:hang', 's2:ok'])
    const run = await only(repo)
    expect(run).toMatchObject({ status: 'done', done: 3 })
    expect(run.steps.flatMap((s) => s.resultIds)).toEqual(['tgt_s0', 'tgt_s1', 'tgt_s2'])
    // The old page, if it was still there, finds the run taken and stops working on it.
    before.stop(paused.id)
    expect((await going).kind).toBe('lost')
    expect(ran).toEqual(['s0:ok', 's1:hang'])
  })

  it('refuses a second run while one is running, in this tab or another', async () => {
    const repo = fresh()
    const { flow, hanging } = testFlow()
    const a = tab(repo, flow, 'tab_a')
    const going = a.start(flow, ['hang'])
    await hanging
    expect(await a.start(flow, ['ok'])).toEqual({ kind: 'busy' })
    expect(await tab(repo, flow, 'tab_b').start(flow, ['ok'])).toEqual({ kind: 'busy' })
    a.stop((await only(repo)).id)
    await going
    expect((await tab(repo, flow, 'tab_b').start(flow, ['ok'])).kind).toBe('ended')
  })

  it('takes over a run whose lock is stale, and not one whose lock is fresh', async () => {
    const repo = fresh()
    const { flow, ran } = testFlow()
    const run: Run = {
      id: 'run_1',
      workflow: 'test',
      version: 1,
      status: 'running',
      steps: [
        { key: 's0:ok', status: 'done', resultIds: ['tgt_s0'] },
        { key: 's1:ok', status: 'running', input: { url: 'https://jobs.example.test/1' }, resultIds: [] }
      ],
      done: 1,
      total: 2,
      lock: { tab: 'tab_a', heartbeatAt: new Date(T0.getTime() - 10_000).toISOString() },
      createdAt: T0.toISOString(),
      updatedAt: T0.toISOString()
    }
    await repo.runs.put(run)
    expect(await tab(repo, flow, 'tab_b').continue('run_1')).toEqual({ kind: 'busy' })
    expect(ran).toEqual([])
    const stale = () => new Date(T0.getTime() + RUNS.stale + 1)
    const out = await tab(repo, flow, 'tab_b', stale).continue('run_1')
    expect(out.kind).toBe('ended')
    expect(ran).toEqual(['s1:ok'])
  })

  it('beats every 15 seconds, and a save from a rev another tab moved on is refused', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    const repo = fresh()
    const { flow, hanging } = testFlow()
    let now = T0
    const a = tab(repo, flow, 'tab_a', () => now)
    const going = a.start(flow, ['hang'])
    await hanging
    now = new Date(T0.getTime() + RUNS.heartbeat)
    await vi.advanceTimersByTimeAsync(RUNS.heartbeat)
    await vi.waitFor(async () => expect((await only(repo)).lock?.heartbeatAt).toBe(now.toISOString()))
    // A tab that saves from the rev it read before the beat is refused, so two tabs can't take the same run.
    const old = { ...(await only(repo)), rev: 1 }
    await expect(repo.runs.put(old)).rejects.toBeInstanceOf(ConflictError)
    a.stop((await only(repo)).id)
    await going
  })

  it('marks a run of an older version to start again, keeping its finished results', async () => {
    const repo = fresh()
    const { hanging, flow } = testFlow(1)
    const runner1 = tab(repo, flow, 'tab_a')
    const going = runner1.start(flow, ['ok', 'hang'])
    await hanging
    const later = new Date(T0.getTime() + 2 * 60_000)
    const [paused] = await recoverRuns(repo, later)
    const { flow: v2, ran } = testFlow(2)
    const runner2 = tab(repo, v2, 'tab_b', () => later)
    const out = await runner2.continue(paused.id)
    expect(out.kind).toBe('outdated')
    expect(ran).toEqual([])
    expect((await only(repo)).steps[0]).toMatchObject({ status: 'done', resultIds: ['tgt_s0'] })
    // Leave it ends it where it was.
    expect(await runner2.leave(paused.id)).toMatchObject({ status: 'stopped', done: 1 })
    runner1.stop(paused.id)
    await going
  })
})
