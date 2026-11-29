import { PAGE_BYTES } from '../runtime/limits'
import type { Runtime } from '../runtime/types'
import type {
  CareerBreak,
  Contact,
  Conversation,
  ConversationHead,
  Direction,
  EligibilityAnswer,
  FitRead,
  Id,
  KeptPlans,
  Message,
  Prefs,
  Rec,
  Review,
  ResumeDoc,
  Source,
  Target
} from './types'

interface Col<T> {
  all(): Promise<T[]>
  get(id: Id): Promise<T | null>
  put(doc: T): Promise<void>
  remove(id: Id): Promise<void>
}

/** The conversations, each saved as its head and its messages in pages (see PAGE_BYTES). */
interface Chats {
  /** Every conversation's head, without its messages. */
  list(): Promise<ConversationHead[]>
  get(id: Id): Promise<Conversation | null>
  /** Saves the whole conversation: its pages first, then its head, then it removes pages it no longer needs. */
  save(conv: Conversation): Promise<void>
  /** Removes the head first, so a delete that fails partway never lists a conversation with missing messages. */
  remove(id: Id): Promise<void>
}

export interface Repo {
  sources: Col<Source>
  records: Col<Rec>
  targets: Col<Target>
  fitReads: Col<FitRead>
  resumes: Col<ResumeDoc>
  /** The contacts the person added (docs/specs/chat.md). */
  contacts: Col<Contact>
  /** Career breaks the person added (PRD 6.5). */
  careerBreaks: Col<CareerBreak>
  /** Small single documents the app keeps by name (the LinkedIn snapshot and its edits). */
  meta: { get<T>(id: Id): Promise<T | null>; put<T>(id: Id, doc: T): Promise<void>; remove(id: Id): Promise<void> }
  chats: Chats
  /** The plans of deleted conversations (see KeptPlans), which Today still lists. */
  keptPlans: Col<KeptPlans>
  /** The person's display choices; the defaults when none are saved. */
  prefs(): Promise<Prefs>
  /** Changes only the choices given, keeping the rest. */
  setPrefs(p: Partial<Prefs>): Promise<void>
  direction(): Promise<Direction | null>
  setDirection(d: Direction): Promise<void>
  /** What the person said about must-haves (see EligibilityAnswer). */
  answers(): Promise<EligibilityAnswer[]>
  /** Saves an answer, replacing any with the same key. */
  setAnswer(a: EligibilityAnswer): Promise<void>
  removeAnswer(key: string): Promise<void>
  setReview(recordId: Id, review: Review): Promise<void>
  /**
   * Also removes the records that came from it, and the LinkedIn snapshot and edits read from it. The source goes last,
   * so after a failed write it is still there and removing it again finishes the job.
   */
  removeSource(sourceId: Id): Promise<void>
  latestFit(targetId: Id): Promise<FitRead | null>
  /** Keeps only the latest five fit reads and the latest five resumes for one job. */
  pruneVersions(targetId: Id): Promise<void>
  /**
   * Removes everything, reading each collection again until it is empty, then checks that nothing is left (it throws
   * if anything is). `onProgress(done, total)` is called first with 0, then after each removal; `total` can grow.
   */
  wipe(onProgress?: (done: number, total: number) => void): Promise<void>
}

// The small named documents the app keeps; `setup` remembers that first-run setup was skipped.
const META_KEYS = ['direction', 'linkedin', 'linkedinEdits', 'setup', 'eligibility', 'prefs', 'upgrade']
const KEEP_VERSIONS = 5
const COLLECTIONS = [
  'sources',
  'records',
  'targets',
  'fitReads',
  'resumes',
  'contacts',
  'careerBreaks',
  'conversations',
  'messages',
  'keptPlans',
  'meta'
] as const
const DEFAULT_PREFS: Prefs = { showChecks: false }

type StoredHead = ConversationHead & { pages: number }
interface Page {
  id: Id
  conversationId: Id
  page: number
  messages: Message[]
}
const bytes = (x: unknown) => new TextEncoder().encode(JSON.stringify(x)).length
const pageId = (conversationId: Id, n: number) => `${conversationId}:${n}`

/**
 * Splits messages into pages of at most PAGE_BYTES, in order. A message that is bigger than a page on its own gets a
 * page of its own (the chat feature keeps every message well under a page, see MAX_PASTE_BYTES).
 * @internal test seam
 */
export function paginate(messages: Message[]): Message[][] {
  const pages: Message[][] = []
  let cur: Message[] = []
  let size = 0
  for (const m of messages) {
    const b = bytes(m) + 1
    if (cur.length && size + b > PAGE_BYTES) {
      pages.push(cur)
      cur = []
      size = 0
    }
    cur.push(m)
    size += b
  }
  if (cur.length) pages.push(cur)
  return pages
}

export function createRepo(store: Runtime['store']): Repo {
  const col = <T extends { id: Id }>(name: string): Col<T> => ({
    all: () => store.list<T>(name),
    get: (id) => store.get<T>(name, id),
    put: (doc) => store.put(name, doc.id, doc),
    remove: (id) => store.remove(name, id)
  })
  const sources = col<Source>('sources')
  const records = col<Rec>('records')
  const targets = col<Target>('targets')
  const fitReads = col<FitRead>('fitReads')
  const resumes = col<ResumeDoc>('resumes')
  const contacts = col<Contact>('contacts')
  const careerBreaks = col<CareerBreak>('careerBreaks')
  const keptPlans = col<KeptPlans>('keptPlans')
  const chats: Chats = {
    async list() {
      const heads = await store.list<StoredHead>('conversations')
      return heads.map(({ pages: _pages, ...head }) => head)
    },
    async get(id) {
      const head = await store.get<StoredHead>('conversations', id)
      if (!head) return null
      const { pages, ...rest } = head
      const messages: Message[] = []
      for (let n = 0; n < pages; n++) {
        const page = await store.get<Page>('messages', pageId(id, n))
        if (!page) throw new Error(`Conversation ${id}: page ${n} is missing`)
        messages.push(...page.messages)
      }
      return { ...rest, messages }
    },
    async save(conv) {
      const { messages, ...head } = conv
      const before = await store.get<StoredHead>('conversations', conv.id)
      const pages = paginate(messages)
      for (const [n, msgs] of pages.entries())
        await store.put<Page>('messages', pageId(conv.id, n), {
          id: pageId(conv.id, n),
          conversationId: conv.id,
          page: n,
          messages: msgs
        })
      await store.put<StoredHead>('conversations', conv.id, { ...head, pages: pages.length })
      for (let n = pages.length; n < (before?.pages ?? 0); n++) await store.remove('messages', pageId(conv.id, n))
    },
    async remove(id) {
      const head = await store.get<StoredHead>('conversations', id)
      if (!head) return
      await store.remove('conversations', id)
      for (let n = 0; n < head.pages; n++) await store.remove('messages', pageId(id, n))
    }
  }
  const answersOf = async () =>
    (await store.get<{ answers: EligibilityAnswer[] }>('meta', 'eligibility'))?.answers ?? []

  const prefs = async (): Promise<Prefs> => ({
    ...DEFAULT_PREFS,
    ...(await store.get<Partial<Prefs>>('meta', 'prefs'))
  })

  return {
    sources,
    records,
    targets,
    fitReads,
    resumes,
    contacts,
    careerBreaks,
    chats,
    keptPlans,
    prefs,
    async setPrefs(p) {
      await store.put('meta', 'prefs', { ...(await prefs()), ...p })
    },
    meta: {
      get: <T>(id: Id) => store.get<T>('meta', id),
      put: <T>(id: Id, doc: T) => store.put('meta', id, doc),
      remove: (id: Id) => store.remove('meta', id)
    },
    direction: () => store.get<Direction>('meta', 'direction'),
    setDirection: (d) => store.put('meta', 'direction', d),
    answers: answersOf,
    async setAnswer(a) {
      const rest = (await answersOf()).filter((x) => x.key !== a.key)
      await store.put('meta', 'eligibility', { answers: [...rest, a] })
    },
    async removeAnswer(key) {
      await store.put('meta', 'eligibility', { answers: (await answersOf()).filter((x) => x.key !== key) })
    },
    async setReview(recordId, review) {
      const rec = await records.get(recordId)
      if (!rec) return
      await records.put({ ...rec, updatedAt: new Date().toISOString(), prov: { ...rec.prov, review } })
    },
    async removeSource(sourceId) {
      // What points at something goes before what it points at, and the source goes last, so a write that fails
      // partway leaves nothing pointing at a removed document, and removing the source again finishes the job.
      // The LinkedIn text kept for edits goes with the source it was read from; its edits rest on its records.
      const snap = await store.get<{ sourceId?: string }>('meta', 'linkedin')
      if (snap && snap.sourceId === sourceId) {
        await store.remove('meta', 'linkedinEdits')
        await store.remove('meta', 'linkedin')
      }
      const mine = (await records.all()).filter((r) => r.prov.sourceId === sourceId)
      // An achievement points at its position, and "your words" at the fact it describes.
      const pointsAt = (r: Rec) => r.kind === 'achievement' && (r.positionId !== undefined || r.bridgeOf !== undefined)
      for (const r of mine) if (pointsAt(r)) await records.remove(r.id)
      for (const r of mine) if (!pointsAt(r)) await records.remove(r.id)
      await sources.remove(sourceId)
    },
    async latestFit(targetId) {
      const mine = (await fitReads.all()).filter((f) => f.targetId === targetId)
      if (mine.length === 0) return null
      return mine.reduce((a, b) => (b.createdAt > a.createdAt ? b : a))
    },
    async pruneVersions(targetId) {
      const prune = async <T extends { id: Id; targetId: Id; createdAt: string }>(c: Col<T>) => {
        const mine = (await c.all())
          .filter((d) => d.targetId === targetId)
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))
        for (const old of mine.slice(KEEP_VERSIONS)) await c.remove(old.id)
      }
      await prune(fitReads)
      await prune(resumes)
    },
    async wipe(onProgress) {
      // One read returns at most LIST_LIMIT items (runtime/limits.ts), so each collection is read again after its
      // items are removed, until it comes back empty. The total grows as later reads find more.
      const read = async () => {
        const docs: [string, Id][] = []
        for (const name of COLLECTIONS) {
          if (name === 'meta') continue
          for (const d of await store.list<{ id?: Id }>(name)) if (d.id) docs.push([name, d.id])
        }
        return docs
      }
      let docs = await read()
      let total = docs.length + META_KEYS.length
      let done = 0
      onProgress?.(0, total)
      const removed = new Set<string>()
      while (docs.length > 0) {
        for (const [name, id] of docs) {
          const key = `${name}/${id}`
          // A document that is still listed after it was removed would loop for ever: stop and say so.
          if (removed.has(key)) throw new Error(`Delete everything: ${key} is still there after it was removed`)
          removed.add(key)
          await store.remove(name, id)
          onProgress?.(++done, total)
        }
        docs = await read()
        total += docs.length
      }
      for (const id of META_KEYS) {
        await store.remove('meta', id)
        onProgress?.(++done, total)
      }
      // Check the result before anyone is told it worked.
      for (const name of COLLECTIONS) {
        if (name === 'meta') continue
        if ((await store.list(name)).length > 0) throw new Error(`Delete everything: ${name} is not empty`)
      }
      for (const id of META_KEYS)
        if ((await store.get('meta', id)) !== null) throw new Error(`Delete everything: meta/${id} is still there`)
    }
  }
}
