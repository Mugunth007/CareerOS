import type { Repo } from '../repo'
import type { Activity } from '../types'

// Migration step `2-activity-seed` (docs/specs/model.md, Activity): Done so far reads the activity log, so a profile
// from before the log gets entries for what is already true, under the day the step runs, so its counts don't drop.

/** Seeded entries are written this many to a save, so each save stays well under a page. */
const CHUNK = 500

/** The same thing done to the same document, so a run again finds what an earlier run wrote. */
const keyOf = (e: Activity) => `${e.kind}|${e.ref.collection}|${e.ref.id}|${e.ref.part ?? ''}|${e.to ?? ''}`

/**
 * Entries for the confirmed facts, the jobs and each one's status past "To apply", the copied drafts and the ticked
 * plan steps, marked `seeded`. One already in the log from an earlier run (one that stopped partway) is not written
 * again, so a run again adds nothing.
 */
export async function seedActivity(repo: Repo, now: Date = new Date()): Promise<void> {
  const at = now.toISOString()
  const entry = (e: Omit<Activity, 'at' | 'seeded'>): Activity => ({ ...e, at, seeded: true })
  const want: Activity[] = []
  for (const r of await repo.records.all())
    if (r.prov.review === 'confirmed')
      want.push(entry({ kind: 'fact-confirmed', ref: { collection: 'records', id: r.id } }))
  for (const t of await repo.targets.all()) {
    const ref = { collection: 'targets' as const, id: t.id }
    want.push(entry({ kind: 'job-added', ref }))
    if (t.status !== 'To apply') want.push(entry({ kind: 'job-status', ref, to: t.status }))
  }
  for (const d of await repo.drafts.all())
    if (d.copiedOn) want.push(entry({ kind: 'draft-copied', ref: { collection: 'drafts', id: d.id } }))
  for (const p of await repo.plans.all())
    for (const part of p.done)
      want.push(entry({ kind: 'plan-step-done', ref: { collection: 'plans', id: p.id, part: String(part) } }))
  const had = new Set((await repo.activity.since()).filter((e) => e.seeded).map(keyOf))
  const todo = want.filter((e) => !had.has(keyOf(e)))
  for (let i = 0; i < todo.length; i += CHUNK) await repo.activity.append(...todo.slice(i, i + CHUNK))
}
