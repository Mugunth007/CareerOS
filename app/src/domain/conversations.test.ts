import { describe, expect, it } from 'vitest'
import { exportBackup, importBackup } from '../model/backup'
import { createRepo } from '../model/repo'
import type { Message } from '../model/types'
import { localRuntime } from '../runtime/local'
import { AT, aCoachMessage, aConversation, aFirstWeek, aLearningPlan, aRecord, aTarget } from '../test/builders'
import { deleteAllConversations, deleteConversation, restoreConversation } from './conversations'

const withPlans: Message = {
  id: 'm_plan',
  at: AT,
  from: 'coach',
  coach: 'skill',
  blocks: [
    { kind: 'sentences', items: [{ text: 'A plan.', facts: [] }], leftOut: [], checkedAgainst: [] },
    { kind: 'card', card: { type: 'plan', planId: 'plan_sql' } },
    { kind: 'card', card: { type: 'first-week', planId: 'plan_week' } }
  ]
}
const conv = aConversation({ id: 'c1', title: 'Plans', messages: [aCoachMessage(['Hello.']), withPlans] })
const plans = [
  aLearningPlan({ id: 'plan_sql', targetIds: ['tgt_1'], done: [1], madeIn: { id: 'c1', title: 'Plans' } }),
  aFirstWeek({ id: 'plan_week', madeIn: { id: 'c1', title: 'Plans' } })
]

describe('deleting conversations', () => {
  it('deletes one, keeping its plans and everything else with no kept-plans write, and Undo puts it back', async () => {
    const rt = localRuntime()
    const repo = createRepo(rt.store)
    await repo.records.put(aRecord('skill', { id: 'rec_1', name: 'SQL' }))
    await repo.targets.put(aTarget({ id: 'tgt_1' }))
    for (const p of plans) await repo.plans.put(p)
    await repo.chats.save(conv)
    const put = rt.store.put
    const written: string[] = []
    rt.store.put = ((c: string, id: string, doc: unknown) => {
      written.push(c)
      return put(c, id, doc)
    }) as typeof put
    const d = (await deleteConversation(repo, 'c1'))!
    expect(written).toEqual([])
    expect(await repo.chats.list()).toEqual([])
    expect(await repo.keptPlans.all()).toEqual([])
    expect((await repo.plans.all()).map((p) => p.id)).toEqual(['plan_sql', 'plan_week'])
    expect(await repo.records.all()).toHaveLength(1)
    expect(await repo.targets.all()).toHaveLength(1)
    await restoreConversation(repo, d)
    expect(await repo.chats.get('c1')).toEqual({ ...conv, rev: 1 })
  })

  it('is nothing for a conversation that is not stored', async () => {
    expect(await deleteConversation(createRepo(localRuntime().store), 'nope')).toBeNull()
  })

  it('deletes all, and stops rather than looping when one will not go', async () => {
    const rt = localRuntime()
    const repo = createRepo(rt.store)
    for (const id of ['a', 'b', 'c']) await repo.chats.save(aConversation({ id }))
    expect(await deleteAllConversations(repo)).toBe(3)
    expect(await repo.chats.list()).toEqual([])
    await repo.chats.save(aConversation({ id: 'stuck' }))
    rt.store.remove = async () => {}
    await expect(deleteAllConversations(repo)).rejects.toThrow(/stuck is still there/)
  })

  it('the plans of a deleted conversation and the theme are in a backup, restored, and wiped', async () => {
    const from = createRepo(localRuntime().store)
    for (const p of plans) await from.plans.put(p)
    await from.chats.save(conv)
    await deleteConversation(from, 'c1')
    await from.setPrefs({ theme: 'dark' })
    await from.setPrefs({ showChecks: true })
    expect(await from.prefs()).toEqual({ showChecks: true, theme: 'dark' })
    const to = createRepo(localRuntime().store)
    expect(await importBackup(to, await exportBackup(from))).toEqual({ ok: true })
    expect(await to.plans.all()).toEqual(await from.plans.all())
    expect(await to.prefs()).toEqual({ showChecks: true, theme: 'dark' })
    await to.wipe()
    expect(await to.plans.all()).toEqual([])
    expect(await to.prefs()).toEqual({ showChecks: false })
  })
})
