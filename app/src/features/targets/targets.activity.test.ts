// Adding, removing and changing the status of a job each append one entry (docs/specs/model.md, Activity).
import { expect, it } from 'vitest'
import { localRuntime } from '../../runtime/local'
import { expectOnlyIdsAndFixedValues } from '../../test/activity'
import { aTarget, fakeRuntime, seededRepo } from '../../test/builders'
import { ACME, acme } from '../../test/screens/targets'
import { addTarget, editTarget, removeTarget } from './targetLogic'

it('add, status and remove each add one entry, with the statuses as from and to', async () => {
  const repo = await seededRepo(localRuntime(), { targets: [aTarget({ id: 'tgt_1' })] })
  await editTarget(repo, 'tgt_1', { status: 'Applied' })
  await editTarget(repo, 'tgt_1', { reason: 'Close to home' })
  await removeTarget(repo, 'tgt_1')
  const log = await repo.activity.since()
  expect(log.map((e) => [e.kind, e.ref.id, e.from, e.to])).toEqual([
    ['job-status', 'tgt_1', 'To apply', 'Applied'],
    ['job-removed', 'tgt_1', undefined, undefined]
  ])
  expectOnlyIdsAndFixedValues(log)
})

it('a job read from a posting adds job-added, with no words from the posting', async () => {
  const rt = fakeRuntime({ ai: { readPosting: acme } })
  const repo = await seededRepo(rt)
  const t = await addTarget(repo, rt, { text: ACME })
  const log = await repo.activity.since()
  expect(log).toMatchObject([{ kind: 'job-added', ref: { collection: 'targets', id: t.id } }])
  expectOnlyIdsAndFixedValues(log)
  expect(JSON.stringify(log)).not.toContain('Acme')
})
