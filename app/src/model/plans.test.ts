// Plans, drafts and aliases as their own collections (#284): backup, restore, Delete everything, and migration steps
// 2-plans and 2-drafts, which turn the plan and draft cards that held them into documents the cards point at.
import { describe, expect, it } from 'vitest'
import { localRuntime } from '../runtime/local'
import { AT, aConversation, aDraft, aFirstWeek, aLearningPlan } from '../test/builders'
import { exportBackup, importBackup } from './backup'
import { migrateStore } from './migrate'
import { STEPS } from './migrations'
import { docIdAt } from './migrations/cards'
import { createRepo, type Repo } from './repo'
import type { Alias, Block, Conversation } from './types'

const alias: Alias = {
  id: 'alias_1',
  name: 'Northwind Labs',
  other: ['Northwind', 'NWL'],
  kind: 'organisation',
  addedAt: AT,
  updatedAt: AT
}

async function seeded() {
  const repo = createRepo(localRuntime().store)
  await repo.plans.put(aFirstWeek({ id: 'plan_a', done: ['tell'] }))
  await repo.plans.put(aLearningPlan({ id: 'plan_b', targetIds: ['tgt_1'], done: [0, 2] }))
  await repo.drafts.put(aDraft({ copiedOn: '2026-11-02', edited: 'Hi Sam,\n\nThanks.' }))
  await repo.aliases.put(alias)
  return repo
}
const dump = async (r: Repo) => ({ p: await r.plans.all(), d: await r.drafts.all(), a: await r.aliases.all() })

describe('plans, drafts and aliases', () => {
  it('round-trip through a backup and restore', async () => {
    const from = await seeded()
    const json = await exportBackup(from)
    expect(Object.keys(JSON.parse(json))).toEqual(expect.arrayContaining(['plans', 'drafts', 'aliases']))
    const to = createRepo(localRuntime().store)
    expect(await importBackup(to, json)).toEqual({ ok: true })
    expect(await dump(to)).toEqual(await dump(from))
  })

  it('a backup without them restores none', async () => {
    const to = await seeded()
    expect(await importBackup(to, await exportBackup(createRepo(localRuntime().store)))).toEqual({ ok: true })
    expect(await dump(to)).toEqual({ p: [], d: [], a: [] })
  })

  it('Delete everything empties them', async () => {
    const repo = await seeded()
    await repo.wipe()
    expect(await dump(repo)).toEqual({ p: [], d: [], a: [] })
  })

  it('refuses a backup whose alias does not fit', async () => {
    const repo = await seeded()
    const bad = JSON.parse(await exportBackup(repo))
    bad.aliases[0].kind = 'person'
    expect(await importBackup(createRepo(localRuntime().store), JSON.stringify(bad))).toEqual({
      ok: false,
      reason: 'bad-json'
    })
  })
})

// Cards as stored before 2-plans and 2-drafts, holding the plan or draft itself.
const oldCard = (card: unknown) => ({ kind: 'card', card }) as Block
const oldConv: Conversation = aConversation({
  id: 'c1',
  title: 'Acme',
  messages: [
    {
      id: 'm1',
      at: '2026-11-03T00:00:00.000Z',
      from: 'coach',
      coach: 'skill',
      blocks: [
        { kind: 'sentences', items: [{ text: 'A plan.', facts: [] }], leftOut: [], checkedAgainst: [] },
        oldCard({ type: 'plan', gap: 'SQL', targetIds: ['tgt_1'], done: [1], removed: true })
      ]
    },
    {
      id: 'm2',
      at: '2026-11-04T00:00:00.000Z',
      from: 'coach',
      coach: 'career',
      blocks: [
        oldCard({
          type: 'draft',
          kind: 'follow-up',
          targetId: 'tgt_1',
          facts: ['rec_1'],
          leftOut: ['k'],
          appliedOn: '2026-11-01',
          copiedOn: '2026-11-04'
        })
      ]
    }
  ]
})
const oldKept: Conversation = aConversation({
  id: 'kept_c0_x',
  title: 'Old chat',
  messages: [
    {
      id: 'm9',
      at: '2026-10-01T00:00:00.000Z',
      from: 'coach',
      coach: 'career',
      blocks: [oldCard({ type: 'first-week', done: ['tell', 'job'] })]
    }
  ]
})

/** A store from before the steps: data, no schema document, old cards. */
async function before() {
  const rt = localRuntime()
  const repo = createRepo(rt.store)
  await repo.chats.save(oldConv)
  await repo.keptPlans.put(oldKept)
  return { rt, repo }
}
const cards = (c: Conversation | null) =>
  (c?.messages ?? []).flatMap((m) => m.blocks.flatMap((b) => (b.kind === 'card' ? [b.card] : [])))

describe('steps 2-plans and 2-drafts', () => {
  it('make a document from each card in conversations and kept plans, and point the card at it', async () => {
    const { rt, repo: r } = await before()
    await migrateStore(r, rt.store)
    const plan = docIdAt('plan', 'c1', 'm1', 1)
    const draft = docIdAt('draft', 'c1', 'm2', 0)
    const week = docIdAt('plan', 'kept_c0_x', 'm9', 0)
    expect(cards(await r.chats.get('c1'))).toEqual([
      { type: 'plan', planId: plan },
      { type: 'draft', draftId: draft }
    ])
    expect(cards((await r.keptPlans.all())[0])).toEqual([{ type: 'first-week', planId: week }])
    expect(await r.plans.all()).toEqual([
      {
        id: plan,
        kind: 'learning',
        gap: 'SQL',
        targetIds: ['tgt_1'],
        done: [1],
        removed: true,
        madeIn: { id: 'c1', title: 'Acme' },
        createdAt: '2026-11-03T00:00:00.000Z',
        updatedAt: '2026-11-03T00:00:00.000Z',
        rev: 1
      },
      {
        id: week,
        kind: 'first-week',
        targetIds: [],
        done: ['tell', 'job'],
        madeIn: { id: 'kept_c0_x', title: 'Old chat' },
        createdAt: '2026-10-01T00:00:00.000Z',
        updatedAt: '2026-10-01T00:00:00.000Z',
        rev: 1
      }
    ])
    expect(await r.drafts.all()).toEqual([
      {
        id: draft,
        kind: 'follow-up',
        targetId: 'tgt_1',
        facts: ['rec_1'],
        leftOut: ['k'],
        appliedOn: '2026-11-01',
        copiedOn: '2026-11-04',
        madeIn: { id: 'c1', title: 'Acme' },
        createdAt: '2026-11-04T00:00:00.000Z',
        updatedAt: '2026-11-04T00:00:00.000Z',
        rev: 1
      }
    ])
  })

  it('running them again changes nothing', async () => {
    const { rt, repo } = await before()
    await migrateStore(repo, rt.store)
    const snap = async () => ({ c: await repo.chats.get('c1'), k: await repo.keptPlans.all(), ...(await dump(repo)) })
    const once = await snap()
    for (const id of ['2-plans', '2-drafts']) await STEPS.find((s) => s.id === id)!.after!(repo)
    expect(await snap()).toEqual(once)
  })

  it('after a stop between a document and its card, keep the document and point the card at it', async () => {
    const { repo } = await before()
    const id = docIdAt('draft', 'c1', 'm2', 0)
    await repo.drafts.put(aDraft({ id, copiedOn: '2026-11-20' }))
    await STEPS.find((s) => s.id === '2-drafts')!.after!(repo)
    expect(cards(await repo.chats.get('c1'))[1]).toEqual({ type: 'draft', draftId: id })
    expect((await repo.drafts.all()).map((d) => [d.id, d.copiedOn, d.rev])).toEqual([[id, '2026-11-20', 1]])
  })

  it('run on a restored file from before them', async () => {
    const { repo } = await before()
    const file = await exportBackup(repo, 1)
    const to = createRepo(localRuntime().store)
    expect(await importBackup(to, file)).toEqual({ ok: true })
    expect(cards(await to.chats.get('c1')).map((c) => c.type)).toEqual(['plan', 'draft'])
    expect((await to.plans.all()).map((p) => p.kind)).toEqual(['learning', 'first-week'])
    expect((await to.drafts.all()).map((d) => d.copiedOn)).toEqual(['2026-11-04'])
  })
})
