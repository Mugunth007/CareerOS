import { describe, expect, it } from 'vitest'
import { exportBackup, importBackup } from '../model/backup'
import { createRepo } from '../model/repo'
import type { Message } from '../model/types'
import { localRuntime } from '../runtime/local'
import { AT, aCoachMessage, aConversation, aRecord, aTarget } from '../test/builders'
import { deleteAllConversations, deleteConversation, keptPlansOf, restoreConversation } from './conversations'

const withPlans: Message = {
  id: 'm_plan',
  at: AT,
  from: 'coach',
  coach: 'skill',
  blocks: [
    { kind: 'sentences', items: [{ text: 'A plan.', facts: [] }], leftOut: [], checkedAgainst: [] },
    { kind: 'card', card: { type: 'plan', gap: 'SQL', targetIds: ['tgt_1'], done: [1] } },
    { kind: 'card', card: { type: 'plan', gap: 'Go', targetIds: [], done: [], removed: true } },
    { kind: 'card', card: { type: 'first-week', done: [] } }
  ]
}
const conv = aConversation({ id: 'c1', title: 'Plans', messages: [aCoachMessage(['Hello.']), withPlans] })

describe('keptPlansOf', () => {
  it('keeps only the plan cards a person has not removed, in messages that hold one, under the new id', () => {
    const kept = keptPlansOf(conv, 'kept_1')!
    expect(kept.id).toBe('kept_1')
    expect(kept.title).toBe('Plans')
    expect(kept.messages.map((m) => m.id)).toEqual(['m_plan'])
    expect(kept.messages[0].blocks.map((b) => (b.kind === 'card' ? b.card.type : b.kind))).toEqual([
      'plan',
      'first-week'
    ])
  })
  it('is null for a conversation with no plan', () => {
    expect(keptPlansOf(aConversation({ messages: [aCoachMessage(['Hi.'])] }), 'k')).toBeNull()
  })
})

describe('deleting conversations', () => {
  it('deletes one, keeping its plans and everything else, and Undo puts it back as it was', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.records.put(aRecord('skill', { id: 'rec_1', name: 'SQL' }))
    await repo.targets.put(aTarget({ id: 'tgt_1' }))
    await repo.chats.save(conv)
    const d = (await deleteConversation(repo, 'c1'))!
    expect(await repo.chats.list()).toEqual([])
    expect((await repo.keptPlans.all()).map((k) => k.id)).toEqual([d.keptId])
    expect(await repo.records.all()).toHaveLength(1)
    expect(await repo.targets.all()).toHaveLength(1)
    await restoreConversation(repo, d)
    expect(await repo.chats.get('c1')).toEqual({ ...conv, rev: 1 })
    expect(await repo.keptPlans.all()).toEqual([])
  })

  it('is nothing for a conversation that is not stored', async () => {
    expect(await deleteConversation(createRepo(localRuntime().store), 'nope')).toBeNull()
  })

  it('keeps the plans of a conversation deleted twice under the same id (Getting started) apart', async () => {
    const repo = createRepo(localRuntime().store)
    await repo.chats.save(conv)
    await deleteConversation(repo, 'c1')
    await repo.chats.save(conv)
    await deleteConversation(repo, 'c1')
    expect(new Set((await repo.keptPlans.all()).map((k) => k.id)).size).toBe(2)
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

  it('kept plans and the theme are in a backup, restored, and wiped', async () => {
    const from = createRepo(localRuntime().store)
    await from.chats.save(conv)
    await deleteConversation(from, 'c1')
    await from.setPrefs({ theme: 'dark' })
    await from.setPrefs({ showChecks: true })
    expect(await from.prefs()).toEqual({ showChecks: true, theme: 'dark' })
    const to = createRepo(localRuntime().store)
    expect(await importBackup(to, await exportBackup(from))).toEqual({ ok: true })
    expect(await to.keptPlans.all()).toEqual(await from.keptPlans.all())
    expect(await to.prefs()).toEqual({ showChecks: true, theme: 'dark' })
    await to.wipe()
    expect(await to.keptPlans.all()).toEqual([])
    expect(await to.prefs()).toEqual({ showChecks: false })
  })
})
