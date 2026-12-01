// The Networking coach and outreach plans (#357, docs/specs/networking.md): the way in for each saved job in the PRD's
// order, one step at a time; Done and Not this one saved as a plan; and no contact's name or note ever reaches Claude.
import { describe, expect, it } from 'vitest'
import type { Contact, Target } from '../../model/types'
import { AT, aConversation, aCoachMessage, aTarget, fakeRuntime, seededRepo } from '../../test/builders'
import { RESUME_RECORDS } from '../../test/fixtures/resumeFixtures'
import { DEFINITIONS } from '../coaches'
import { createChatStore } from './chatStore'
import { NETWORKING_HELLO } from './copy'
import { nextStep, outreachJobs, waysIn } from './outreach'

const ACME = aTarget({
  id: 'tgt_acme',
  company: 'Acme',
  role: 'Product Manager',
  status: 'To apply',
  addedAt: '2026-11-02'
})
const GLOBEX = aTarget({
  id: 'tgt_globex',
  company: 'Globex',
  role: 'Analyst',
  status: 'To apply',
  addedAt: '2026-11-01'
})
const DONE = aTarget({ id: 'tgt_done', company: 'Initech', role: 'PM', status: 'Applied', addedAt: '2026-11-03' })
const PRIYA: Contact = {
  id: 'con_priya',
  name: 'Priya Okonkwo',
  company: 'Acme',
  how: 'Worked together',
  note: 'ZEBRA-NOTE',
  addedAt: AT,
  updatedAt: AT
}
const targets = new Map<string, Target>([ACME, GLOBEX, DONE].map((t) => [t.id, t]))

describe('the outreach plan, by code (#357)', () => {
  it('covers the jobs still to apply for, newest first', () => {
    expect(outreachJobs([GLOBEX, DONE, ACME]).map((t) => t.id)).toEqual(['tgt_acme', 'tgt_globex'])
  })
  it('gives the ways in in order: a contact added there, the person’s network, an informational interview, applying', () => {
    expect(waysIn(ACME, [PRIYA], []).map((s) => s.way)).toEqual(['referral', 'network', 'informational', 'apply'])
    expect(waysIn(GLOBEX, [PRIYA], []).map((s) => s.way)).toEqual(['network', 'informational', 'apply'])
  })
  it('shows one step at a time: Done moves to the next job, Not this one to the next way in', () => {
    const ids = ['tgt_acme', 'tgt_globex']
    expect(nextStep(ids, null, targets, [PRIYA], [])).toMatchObject({ targetId: 'tgt_acme', way: 'referral' })
    expect(nextStep(ids, { done: [], passed: ['tgt_acme:referral'] }, targets, [PRIYA], [])).toMatchObject({
      targetId: 'tgt_acme',
      way: 'network'
    })
    expect(nextStep(ids, { done: ['tgt_acme'], passed: [] }, targets, [PRIYA], [])).toMatchObject({
      targetId: 'tgt_globex',
      way: 'network'
    })
    expect(nextStep(ids, { done: ids, passed: [] }, targets, [PRIYA], [])).toBeNull()
  })
})

describe('the Networking coach in a conversation (#357)', () => {
  async function start(chat: unknown[] = []) {
    const rt = fakeRuntime({ ai: { route: { action: 'none' }, secondOpinion: { verdicts: [] } }, chat } as never)
    const repo = await seededRepo(rt, {
      records: RESUME_RECORDS,
      targets: [ACME, GLOBEX, DONE],
      contacts: [PRIYA],
      conversations: [
        aConversation({
          id: 'c1',
          coach: 'networking',
          messages: [aCoachMessage([NETWORKING_HELLO], 'h', 'networking')]
        })
      ]
    } as never)
    const store = createChatStore(repo, rt, { id: 'c1', coach: 'networking', chat: true })
    await store.getState().load()
    return { rt, repo, store }
  }

  it('offers the plan with saveOutreachPlan, and Done saves it as a plan of kind outreach', async () => {
    const { store, repo, rt } = await start([
      [{ toolCall: { name: 'saveOutreachPlan', input: {} } }],
      [{ text: 'Here is a plan, one step at a time.' }]
    ])
    await store.getState().send([{ kind: 'words', text: 'help me reach people at the jobs I saved' }])
    expect(rt.chatCalls[0].tools).toContain('saveOutreachPlan')
    const msg = store
      .getState()
      .conv!.messages.find((m) => m.blocks.some((b) => b.kind === 'card' && b.card.type === 'outreach'))!
    await store.getState().outreachMark(msg.id, { targetId: 'tgt_acme', way: 'referral' }, 'done')
    // Done on an ask moves Acme on to applying; Done on applying finishes it.
    let [plan] = await repo.plans.all()
    expect(plan).toMatchObject({ kind: 'outreach', targetIds: ['tgt_acme', 'tgt_globex'], done: [] })
    await store.getState().outreachMark(msg.id, { targetId: 'tgt_acme', way: 'apply' }, 'done')
    ;[plan] = await repo.plans.all()
    expect(plan).toMatchObject({ done: ['tgt_acme'] })
  })

  it('sends no contact’s name or note to Claude, whatever tools it calls', async () => {
    const { store, rt } = await start([
      [
        { toolCall: { name: 'listContacts', input: {} } },
        { toolCall: { name: 'saveOutreachPlan', input: {} } },
        { toolCall: { name: 'getJob', input: { id: 'tgt_acme' } } }
      ],
      [{ text: 'Ask your contact at Acme.' }]
    ])
    await store.getState().send([{ kind: 'words', text: 'who could I ask about my saved jobs?' }])
    const sent = JSON.stringify(rt.chatCalls)
    expect(sent).not.toContain('Priya')
    expect(sent).not.toContain('Okonkwo')
    expect(sent).not.toContain('ZEBRA-NOTE')
    expect(DEFINITIONS.networking.tools).toEqual(expect.arrayContaining(['listContacts', 'saveOutreachPlan']))
    expect(DEFINITIONS.networking.tools).not.toContain('writeResume')
  })

  it('a reply that names a person the person never added is left out', async () => {
    const { store } = await start([[{ text: 'Ask Sarah Chen at Acme for a referral.' }]])
    await store.getState().send([{ kind: 'words', text: 'who could I ask at Acme?' }])
    expect(JSON.stringify(store.getState().conv!.messages.at(-1))).not.toContain('Sarah Chen')
  })
})
