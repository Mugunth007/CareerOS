import { createStore } from 'zustand/vanilla'
import { checkClaims } from '../../honesty/claims'
import { newId } from '../../model/ids'
import type { Repo } from '../../model/repo'
import type {
  Block,
  CoachId,
  Conversation,
  Direction,
  FirstWeekItem,
  Id,
  Message,
  Rec,
  ReplyId
} from '../../model/types'
import { MAX_CONVERSATIONS, MAX_MESSAGES, MAX_PASTE_BYTES } from '../../runtime/limits'
import type { Runtime } from '../../runtime/types'
import { asyncSlice, runSave, withLoad, type AsyncSlice } from '../../state/async'
import { SAVE_FAILED } from '../messages'
import { createProfileStore } from '../profile'
import {
  GETTING_STARTED,
  NEW_CONVERSATION,
  PASTE_TOO_LONG,
  PASTED_LINK_TITLE,
  PASTED_TEXT_TITLE,
  READING_LINK,
  READING_PASTE,
  REPLY_WORDS,
  TOO_MANY_CONVERSATIONS,
  TOO_MANY_MESSAGES,
  reading
} from './copy'
import { START_ID, guidedEngine, type CoachEngine, type ReadRequest, type ReadResult, type Turn } from './engine'

export interface ChatState extends AsyncSlice {
  /** The conversation shown. A new one is a draft that is saved with the first thing the person does. */
  conv: Conversation | null
  saved: boolean
  /** The address named a conversation that isn't stored. */
  missing: boolean
  loadError: boolean
  records: Rec[]
  /** The name of each source, for the cards that point at one. */
  sources: Map<string, string>
  showChecks: boolean
  /** What the person said they want and won't accept, as the fit read uses it; null until answered or skipped. */
  direction: Direction | null
  /** The step a read is on, for the status line; null when no read is running. */
  step: string | null
  /** A read that can be stopped is running. */
  stoppable: boolean
  load(): Promise<void>
  /** Reads the records again, so chips show what is stored now. */
  reloadRecords(): Promise<void>
  /** Sends what the person wrote: their own words and anything pasted. False when it was not sent. */
  send(blocks: Block[]): Promise<boolean>
  /** Sends a suggested message. */
  ask(id: ReplyId): Promise<void>
  pick(messageId: string, reply: ReplyId): Promise<void>
  attach(file: File): Promise<void>
  switchCoach(coach: CoachId): Promise<void>
  rename(title: string): Promise<boolean>
  setShowChecks(on: boolean): Promise<void>
  /** Facts found: confirm, reject, or bring back rejected facts (as unconfirmed). They save as on Profile. */
  confirmFacts(ids: Id[]): Promise<void>
  rejectFact(id: Id): Promise<void>
  bringBack(ids: Id[]): Promise<void>
  /** Ticks or unticks an item of the First-week plan in this message; the tick is saved with the conversation. */
  setPlanItem(messageId: Id, item: FirstWeekItem, done: boolean): Promise<void>
  /** "I'm safe": the support card in this message folds away; its lines stay reachable. */
  dismissWellbeing(messageId: Id): Promise<void>
  saveDirection(d: Direction): Promise<boolean>
  stop(): void
  /** What the coach's first message would be, for a conversation that has none yet. */
  welcome(): Block[]
  /** The starter prompts for a conversation that has none yet. */
  suggestions(): ReplyId[]
}

export interface ChatOptions {
  /** A conversation id, or null for a new one. */
  id: string | null
  /** Getting started: the first-run conversation, stored under START_ID. `id` is not used. */
  start?: boolean
  /** Who a new conversation starts with. */
  coach: CoachId
  engine?: CoachEngine
  /** Called once a new conversation is first saved, so the address can name it. */
  onCreated?: (id: string) => void
  /** Opens another screen. */
  go?: (hash: string) => void
  /** Puts the person in the composer. */
  focus?: () => void
}

const now = () => new Date().toISOString()
const bytes = (t: string) => new TextEncoder().encode(t).length

/** A title made by code from the first thing the person sent: their first words, the file's name, or the kind of paste. */
function titleFrom(blocks: Block[]): string | null {
  for (const b of blocks) {
    if (b.kind === 'words') {
      const one = b.text.replace(/\s+/g, ' ').trim()
      if (one.length <= 48) return one
      const cut = one.slice(0, 48)
      return `${cut.slice(0, cut.lastIndexOf(' ') > 20 ? cut.lastIndexOf(' ') : 48)}…`
    }
    if (b.kind === 'file') return b.name
    if (b.kind === 'pasted') return b.as === 'link' ? PASTED_LINK_TITLE : PASTED_TEXT_TITLE
  }
  return null
}

export function createChatStore(repo: Repo, rt: Runtime, opts: ChatOptions) {
  const engine = opts.engine ?? guidedEngine
  let reader: ReturnType<typeof createProfileStore> | null = null
  const id = opts.start ? START_ID : opts.id

  return createStore<ChatState>()((set, get) => {
    const readRecords = async () => {
      const [records, sources] = await Promise.all([repo.records.all(), repo.sources.all()])
      set({ records, sources: new Map(sources.map((x) => [x.id, x.name])) })
    }
    const refresh = async () => {
      const [prefs, direction] = await Promise.all([repo.prefs(), repo.direction(), readRecords()])
      set({ showChecks: prefs.showChecks, direction })
    }
    const ctx = { set, refresh, saveFailed: SAVE_FAILED }
    const engineCtx = () => ({ coach: get().conv?.coach ?? opts.coach, records: get().records, conv: get().conv })

    /** A coach message, with every sentence run through the claim check before it can be stored. */
    const fromCoach = (coach: CoachId, blocks: Block[]): Message => {
      const records = get().records
      return {
        id: newId('msg'),
        at: now(),
        from: 'coach',
        coach,
        blocks: blocks.flatMap((b): Block[] => {
          if (b.kind !== 'sentences') return [b]
          const checked = checkClaims(b.items, records)
          if (!checked.items.length && !checked.leftOut.length) return []
          return [{ kind: 'sentences', ...checked }]
        })
      }
    }

    /**
     * Saves the conversation with these messages added. A new conversation is saved first with the coach's welcome,
     * within the limits on conversations and messages. False when it was not saved (the notice or banner says why).
     */
    async function append(...msgs: Message[]): Promise<boolean> {
      const { conv, saved } = get()
      if (!conv) return false
      if (!saved && !(await roomForOne())) return false
      // Getting started holds its welcome already, so its replies can be picked before it is saved.
      const head = saved || conv.messages.length ? [] : [fromCoach(conv.coach, engine.welcome(engineCtx()))]
      const messages = [...conv.messages, ...head, ...msgs]
      if (messages.length > MAX_MESSAGES) {
        set({ notice: TOO_MANY_MESSAGES })
        return false
      }
      const firstFromPerson = !saved || !conv.messages.some((m) => m.from === 'person')
      const person = msgs.find((m) => m.from === 'person')
      const title =
        conv.titleBy === 'app' && conv.id !== START_ID && firstFromPerson && person
          ? (titleFrom(person.blocks) ?? conv.title)
          : conv.title
      const next: Conversation = { ...conv, title, messages, updatedAt: now() }
      return commit(next)
    }

    async function roomForOne(): Promise<boolean> {
      if ((await repo.chats.list()).length < MAX_CONVERSATIONS) return true
      set({ notice: TOO_MANY_CONVERSATIONS })
      return false
    }

    /** Saves the conversation with one card block changed, in the message that holds it. */
    async function changeCard(messageId: Id, change: (card: Block & { kind: 'card' }) => Block | null) {
      const conv = get().conv
      if (!conv || !get().saved) return
      let changed = false
      const messages = conv.messages.map((m) =>
        m.id !== messageId
          ? m
          : {
              ...m,
              blocks: m.blocks.map((b) => {
                if (b.kind !== 'card') return b
                const next = change(b)
                if (!next) return b
                changed = true
                return next
              })
            }
      )
      if (!changed) return
      // Shown at once, so a ticked box stays ticked while it saves; put back if the save fails.
      set({ conv: { ...conv, messages } })
      if (!(await commit({ ...conv, messages, updatedAt: now() }))) set({ conv })
    }

    /** Writes to the records, then reads them again so every chip and card shows what is stored. */
    async function review(fn: () => Promise<void>) {
      await runSave(ctx, fn)
      await get().reloadRecords()
    }

    async function commit(next: Conversation): Promise<boolean> {
      const wasSaved = get().saved
      const ok = await runSave(ctx, async () => {
        await repo.chats.save(next)
        set({ conv: next, saved: true, notice: null })
      })
      if (ok && !wasSaved) opts.onCreated?.(next.id)
      return ok
    }

    async function runRead(read: ReadRequest | { kind: 'file'; file: File }): Promise<ReadResult> {
      // Quiet: the status line says the step and the log says what was found, so a screen reader hears each once.
      const profile = createProfileStore(repo, rt, { quiet: true })
      reader = profile
      set({
        step: read.kind === 'file' ? reading(read.file.name) : read.kind === 'link' ? READING_LINK : READING_PASTE,
        stoppable: read.kind === 'link'
      })
      try {
        const before = new Set((await repo.sources.all()).map((s) => s.id))
        const p = profile.getState()
        const ok =
          read.kind === 'file'
            ? await p.addFile(read.file)
            : read.kind === 'text'
              ? await p.addText(read.text)
              : await p.addLink(read.url)
        const after = profile.getState()
        if (!ok) {
          const text = after.notice?.text ?? null
          return text ? { text } : { text: null, stopped: true }
        }
        const added = (await repo.sources.all()).find((s) => !before.has(s.id))
        return { text: after.summary, ...(added ? { sourceId: added.id } : {}) }
      } catch {
        return { text: SAVE_FAILED }
      } finally {
        reader = null
        set({ step: null, stoppable: false })
      }
    }

    /** After a read: the records are read again, then the coach says what came of it, in one save. */
    async function finishRead(result: ReadResult): Promise<void> {
      await get().reloadRecords()
      const coach = get().conv?.coach ?? opts.coach
      await append(...engine.afterRead(result, engineCtx()).map((blocks) => fromCoach(coach, blocks)))
    }

    async function play(turn: Turn): Promise<void> {
      const coach = get().conv?.coach ?? opts.coach
      if (turn.kind === 'go') {
        opts.go?.(turn.hash)
        return
      }
      if (turn.kind === 'say') {
        if (!(await append(fromCoach(coach, turn.blocks)))) return
        if (turn.after && 'go' in turn.after) opts.go?.(turn.after.go)
        else if (turn.after) opts.focus?.()
        return
      }
      await finishRead(await runRead(turn.read))
    }

    const fromPerson = (blocks: Block[]): Message => ({ id: newId('msg'), at: now(), from: 'person', blocks })

    return {
      ...asyncSlice(set),
      conv: null,
      saved: false,
      missing: false,
      loadError: false,
      records: [],
      sources: new Map(),
      showChecks: false,
      direction: null,
      step: null,
      stoppable: false,
      load: withLoad({
        set,
        refresh: async () => {
          await refresh()
          const stored = id ? await repo.chats.get(id) : null
          if (stored) {
            set({ conv: stored, saved: true, missing: false })
            // Getting started has one address once it is saved.
            if (opts.start) opts.onCreated?.(stored.id)
          } else if (id && !opts.start) {
            set({ conv: null, saved: false, missing: true })
          } else {
            const at = now()
            const draft: Conversation = {
              id: id ?? newId('conv'),
              title: opts.start ? GETTING_STARTED : NEW_CONVERSATION,
              titleBy: 'app',
              topic: { kind: 'topic' },
              coach: opts.start ? 'career' : opts.coach,
              createdAt: at,
              updatedAt: at,
              messages: []
            }
            set({ conv: draft, saved: false, missing: false })
            // Getting started opens on its welcome, whose replies can be picked before anything is saved.
            if (opts.start) set({ conv: { ...draft, messages: [fromCoach('career', engine.welcome(engineCtx()))] } })
          }
          set({ loaded: true, loadError: false })
        }
      }),
      async reloadRecords() {
        try {
          await readRecords()
        } catch {
          /* the chips keep what they showed */
        }
      },
      async send(blocks) {
        if (!blocks.length || get().busy || get().step) return false
        if (blocks.some((b) => b.kind === 'pasted' && bytes(b.text) > MAX_PASTE_BYTES)) {
          set({ notice: PASTE_TOO_LONG })
          return false
        }
        const msg = fromPerson(blocks)
        if (!(await append(msg))) return false
        await play(engine.answer(msg, engineCtx()))
        return true
      },
      async ask(id) {
        if (get().busy || get().step) return
        if (!(await append(fromPerson([{ kind: 'words', text: REPLY_WORDS[id] }])))) return
        await play(engine.pick(id, undefined, engineCtx()))
      },
      async pick(messageId, reply) {
        const conv = get().conv
        if (!conv || get().busy || get().step) return
        const msg = conv.messages.find((m) => m.id === messageId)
        const block = msg?.blocks.find((b) => b.kind === 'replies')
        if (!msg || block?.kind !== 'replies' || block.picked || !block.options.includes(reply)) return
        if (!get().saved && !(await roomForOne())) return
        const locked: Conversation = {
          ...conv,
          messages: conv.messages.map((m) =>
            m.id !== messageId
              ? m
              : { ...m, blocks: m.blocks.map((b) => (b.kind === 'replies' ? { ...b, picked: reply } : b)) }
          ),
          updatedAt: now()
        }
        if (!(await commit(locked))) return
        const about = block.about ? conv.messages.find((m) => m.id === block.about) : undefined
        await play(engine.pick(reply, about, engineCtx()))
      },
      async attach(file) {
        if (get().busy || get().step) return
        if (!(await append(fromPerson([{ kind: 'file', name: file.name, size: file.size }])))) return
        await finishRead(await runRead({ kind: 'file', file }))
      },
      async switchCoach(coach) {
        const { conv, saved } = get()
        if (!conv || conv.coach === coach || get().busy || get().step) return
        if (!saved) {
          set({ conv: { ...conv, coach } })
          return
        }
        await commit({
          ...conv,
          coach,
          messages: [...conv.messages, fromCoach(coach, engine.joined(coach, { ...engineCtx(), coach }))],
          updatedAt: now()
        })
      },
      async rename(title) {
        const conv = get().conv
        const t = title.replace(/\s+/g, ' ').trim().slice(0, 120)
        if (!conv || !t) return false
        if (!get().saved) {
          set({ conv: { ...conv, title: t, titleBy: 'person' } })
          return true
        }
        return commit({ ...conv, title: t, titleBy: 'person', updatedAt: now() })
      },
      async setShowChecks(on) {
        set({ showChecks: on })
        await runSave(ctx, () => repo.setPrefs({ showChecks: on }))
      },
      confirmFacts: (ids) =>
        review(async () => {
          for (const fid of ids) await repo.setReview(fid, 'confirmed')
        }),
      rejectFact: (fid) => review(() => repo.setReview(fid, 'rejected')),
      bringBack: (ids) =>
        review(async () => {
          for (const fid of ids) await repo.setReview(fid, 'unreviewed')
        }),
      setPlanItem: (messageId, item, done) =>
        changeCard(messageId, (b) => {
          if (b.card.type !== 'first-week') return null
          const rest = b.card.done.filter((d) => d !== item)
          return { kind: 'card', card: { type: 'first-week', done: done ? [...rest, item] : rest } }
        }),
      dismissWellbeing: (messageId) =>
        changeCard(messageId, (b) =>
          b.card.type === 'wellbeing' ? { kind: 'card', card: { type: 'wellbeing', dismissed: true } } : null
        ),
      async saveDirection(d) {
        const ok = await runSave(ctx, () => repo.setDirection(d))
        if (ok) set({ direction: d })
        return ok
      },
      stop() {
        reader?.getState().cancelImport()
      },
      welcome() {
        const conv = get().conv
        return conv ? fromCoach(conv.coach, engine.welcome(engineCtx())).blocks : []
      },
      suggestions: () => (get().saved || get().conv?.messages.length ? [] : engine.suggestions(engineCtx()).slice(0, 3))
    }
  })
}
