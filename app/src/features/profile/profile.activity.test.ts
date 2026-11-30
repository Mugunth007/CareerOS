// Each fact action appends one entry to the activity log, after its save (docs/specs/model.md, Activity).
import { describe, expect, it } from 'vitest'
import { localRuntime } from '../../runtime/local'
import { expectOnlyIdsAndFixedValues } from '../../test/activity'
import { aRecord, failPuts, seededRepo } from '../../test/builders'
import { createProfileStore } from './profileStore'

async function setup() {
  const rt = localRuntime()
  const repo = await seededRepo(rt, {
    records: [
      aRecord('skill', { id: 'rec_a', name: 'SQL', review: 'unreviewed' }),
      aRecord('skill', { id: 'rec_b', name: 'Go', review: 'unreviewed' })
    ]
  })
  const store = createProfileStore(repo, rt)
  await store.getState().load()
  return { rt, repo, s: store.getState() }
}

describe('the activity log behind Done so far', () => {
  it('confirm, reject, Undo and edit each add one entry with ids and fixed values only', async () => {
    const { repo, s } = await setup()
    await s.confirm(['rec_a', 'rec_b'])
    await s.reject('rec_b')
    await s.restore([{ id: 'rec_b', review: 'confirmed' }])
    await s.save('skill', { name: 'PostgreSQL' }, 'rec_a')
    const log = await repo.activity.since()
    expect(log.map((e) => [e.kind, e.ref.id, e.to])).toEqual([
      ['fact-confirmed', 'rec_a', undefined],
      ['fact-confirmed', 'rec_b', undefined],
      ['fact-rejected', 'rec_b', undefined],
      ['undo', 'rec_b', 'confirmed'],
      ['fact-edited', 'rec_a', undefined]
    ])
    expectOnlyIdsAndFixedValues(log)
    expect(JSON.stringify(log)).not.toContain('PostgreSQL')
  })

  it('a failed append never fails the action, and nothing is shown', async () => {
    const { rt, repo, s } = await setup()
    failPuts(rt, 'activity')
    expect(await s.confirm(['rec_a'])).toBe(true)
    expect((await repo.records.get('rec_a'))!.prov.review).toBe('confirmed')
    expect(await repo.activity.since()).toEqual([])
  })
})
