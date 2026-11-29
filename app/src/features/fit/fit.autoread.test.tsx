import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { createRepo } from '../../model/repo'
import { localRuntime, type LocalSeed } from '../../runtime/local'
import { TargetScreen } from './index'

// Moved from the 1.x first-run tests (#162): the fit read that starts by itself is TargetScreen's own behaviour.
afterEach(cleanup)

describe('a job opened right after it was added (firstRun)', () => {
  const answers = (calls: { fit: number }): LocalSeed['ai'] => ({
    assessFit: (prompt: string) => {
      calls.fit++
      const ids = [...prompt.matchAll(/^\[(req_[^\]]+)\]/gm)].map((m) => m[1])
      const rec = /^\[(rec_[^\]]+)\] skill: SQL$/m.exec(prompt)![1]
      return {
        items: ids.map((requirementId) => ({
          requirementId,
          result: 'met',
          recordIds: [rec],
          note: 'SQL is on your skills list.'
        })),
        gaps: [],
        verdict: 'apply',
        reason: 'You have the background for this.',
        nextStep: 'Tailor your resume and apply'
      }
    }
  })
  async function seeded(calls: { fit: number }) {
    const rt = localRuntime({ ai: answers(calls) })
    const repo = createRepo(rt.store)
    await repo.records.put({
      id: 'rec_sql',
      kind: 'skill',
      name: 'SQL',
      updatedAt: 'x',
      prov: { sourceId: 's', quote: 'SQL', review: 'confirmed' }
    })
    await repo.targets.put({
      id: 'tgt_1',
      sourceId: 's2',
      company: 'Acme',
      role: 'Product lead',
      requirements: [{ id: 'req_1', text: 'Comfort with SQL', tier: 'core', quote: 'SQL' }],
      knockouts: [],
      tier: 3,
      tierSetBy: 'app',
      reason: '',
      nextStep: 'Read the fit',
      status: 'To apply',
      addedAt: 'x'
    })
    return { rt, repo }
  }

  it('starts the fit read by itself, once, and offers "Write resume"', async () => {
    const calls = { fit: 0 }
    const { rt, repo } = await seeded(calls)
    const { rerender } = render(<TargetScreen repo={repo} rt={rt} targetId="tgt_1" firstRun />)
    expect(await screen.findByRole('button', { name: 'Write resume' })).toBeTruthy()
    expect(calls.fit).toBe(1)
    rerender(<TargetScreen repo={repo} rt={rt} targetId="tgt_1" firstRun />)
    await new Promise((r) => setTimeout(r, 30))
    expect(calls.fit).toBe(1)
  })

  it('does not read by itself when asked for nothing', async () => {
    const calls = { fit: 0 }
    const { rt, repo } = await seeded(calls)
    render(<TargetScreen repo={repo} rt={rt} targetId="tgt_1" />)
    expect(await screen.findByRole('button', { name: 'Read the fit' })).toBeTruthy()
    await new Promise((r) => setTimeout(r, 30))
    expect(calls.fit).toBe(0)
  })

  it('does not read when there is no profile to read against', async () => {
    const calls = { fit: 0 }
    const { rt, repo } = await seeded(calls)
    await repo.records.remove('rec_sql')
    render(<TargetScreen repo={repo} rt={rt} targetId="tgt_1" firstRun />)
    await screen.findByText(/Add your resume first/)
    expect(calls.fit).toBe(0)
  })
})
