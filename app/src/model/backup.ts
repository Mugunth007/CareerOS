import type { z } from 'zod'
import type { Repo } from './repo'
import { BackupSchema } from './schemas'
import { SCHEMA_VERSION } from './types'

type Backup = z.infer<typeof BackupSchema>

const SETUP_ID = 'setup'

/** Everything that is stored, as a backup holds it. */
async function snapshot(repo: Repo): Promise<Backup> {
  const snap = await repo.meta.get<Backup['linkedin']>('linkedin')
  const edits = await repo.meta.get<Backup['linkedinEdits']>('linkedinEdits')
  const setup = await repo.meta.get<{ dismissed?: unknown }>(SETUP_ID)
  const answers = await repo.answers()
  const conversations = []
  for (const head of await repo.chats.list()) {
    const conv = await repo.chats.get(head.id)
    if (conv) conversations.push(conv)
  }
  const prefs = await repo.meta.get<Backup['prefs']>('prefs')
  const contacts = await repo.contacts.all()
  const careerBreaks = await repo.careerBreaks.all()
  const keptPlans = await repo.keptPlans.all()
  return {
    app: 'careeros',
    schema: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    sources: await repo.sources.all(),
    records: await repo.records.all(),
    targets: await repo.targets.all(),
    fitReads: await repo.fitReads.all(),
    resumes: await repo.resumes.all(),
    direction: await repo.direction(),
    ...(snap ? { linkedin: snap } : {}),
    ...(edits ? { linkedinEdits: edits } : {}),
    ...(answers.length ? { eligibility: { answers } } : {}),
    ...(setup?.dismissed === true ? { setup: { dismissed: true } } : {}),
    ...(conversations.length ? { conversations } : {}),
    ...(prefs ? { prefs } : {}),
    ...(contacts.length ? { contacts } : {}),
    ...(careerBreaks.length ? { careerBreaks } : {}),
    ...(keptPlans.length ? { keptPlans } : {})
  }
}

export async function exportBackup(repo: Repo): Promise<string> {
  return JSON.stringify(await snapshot(repo))
}

type Refused = { ok: false; reason: 'not-careeros' | 'newer-schema' | 'bad-json' }

function parseBackup(json: string): { ok: true; data: ReturnType<typeof BackupSchema.parse> } | Refused {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    return { ok: false, reason: 'bad-json' }
  }
  if (typeof raw !== 'object' || raw === null || (raw as { app?: unknown }).app !== 'careeros') {
    return { ok: false, reason: 'not-careeros' }
  }
  const schema = (raw as { schema?: unknown }).schema
  if (typeof schema === 'number' && schema > SCHEMA_VERSION) return { ok: false, reason: 'newer-schema' }
  const parsed = BackupSchema.safeParse(raw)
  return parsed.success ? { ok: true, data: parsed.data } : { ok: false, reason: 'bad-json' }
}

/** Whether a file is a backup this version can restore. Reads nothing that is stored. */
export function checkBackup(json: string): { ok: true } | Refused {
  const r = parseBackup(json)
  return r.ok ? { ok: true } : r
}

/**
 * A restore that did not finish. `undone` is true when what was here before was put back, so nothing changed; false
 * when putting it back failed too, so what is here is partial (restoring the same file again ends in exactly the backup).
 */
export class RestoreError extends Error {
  constructor(public undone: boolean) {
    super(undone ? 'restore-undone' : 'restore-partial')
  }
}

/** A wipe, then every write of `d`. */
async function replaceWith(repo: Repo, d: Backup, onProgress?: (done: number, total: number) => void): Promise<void> {
  const extra = [d.direction, d.linkedin, d.linkedinEdits, d.eligibility, d.setup, d.prefs].filter(Boolean).length
  const conversations = d.conversations ?? []
  const contacts = d.contacts ?? []
  const careerBreaks = d.careerBreaks ?? []
  const keptPlans = d.keptPlans ?? []
  const writes =
    d.sources.length +
    d.records.length +
    d.targets.length +
    d.fitReads.length +
    d.resumes.length +
    conversations.length +
    contacts.length +
    careerBreaks.length +
    keptPlans.length +
    extra
  let wiped = 0
  await repo.wipe((done, total) => {
    wiped = total
    onProgress?.(done, total + writes)
  })
  let written = 0
  const step = async (put: Promise<void>) => {
    await put
    onProgress?.(wiped + ++written, wiped + writes)
  }
  for (const x of d.sources) await step(repo.sources.put(x))
  for (const x of d.records) await step(repo.records.put(x))
  for (const x of d.targets) await step(repo.targets.put(x))
  for (const x of d.fitReads) await step(repo.fitReads.put(x))
  for (const x of d.resumes) await step(repo.resumes.put(x))
  if (d.direction) await step(repo.setDirection(d.direction))
  if (d.linkedin) await step(repo.meta.put('linkedin', d.linkedin))
  if (d.linkedinEdits) await step(repo.meta.put('linkedinEdits', d.linkedinEdits))
  if (d.eligibility) await step(repo.meta.put('eligibility', d.eligibility))
  if (d.setup) await step(repo.meta.put(SETUP_ID, { id: SETUP_ID, dismissed: d.setup.dismissed }))
  for (const c of contacts) await step(repo.contacts.put(c))
  for (const b of careerBreaks) await step(repo.careerBreaks.put(b))
  for (const c of conversations) await step(repo.chats.save(c))
  for (const k of keptPlans) await step(repo.keptPlans.put(k))
  if (d.prefs) await step(repo.setPrefs(d.prefs))
}

/**
 * Replaces everything with the backup: a wipe, then every write. What is here is read first; if a write fails, it is
 * put back and RestoreError(true) is thrown, so nothing changed. If putting it back fails too, RestoreError(false):
 * what is here is partial, and running it again with the same file ends in exactly the backup's contents.
 */
export async function importBackup(
  repo: Repo,
  json: string,
  onProgress?: (done: number, total: number) => void
): Promise<{ ok: true } | Refused> {
  const r = parseBackup(json)
  if (!r.ok) return r
  let before: Backup
  try {
    before = await snapshot(repo)
  } catch {
    throw new RestoreError(true)
  }
  try {
    await replaceWith(repo, r.data, onProgress)
  } catch {
    try {
      await replaceWith(repo, before)
    } catch {
      throw new RestoreError(false)
    }
    throw new RestoreError(true)
  }
  return { ok: true }
}
