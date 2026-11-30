import type { LeftOut } from '../../ai/tasks/writeResume'
import { createStore } from 'zustand'
import { aiNotice } from '../../ai/errors'
import {
  PROBLEM_WORDS,
  applyEdit,
  bringBack,
  foldFrom,
  leaveOutDates,
  leaveOutRecord,
  moveLine,
  removeLine,
  versionsFor,
  wordsFor,
  type LeftOutItem
} from '../../export/resumeModel'
import type { Repo } from '../../model/repo'
import type { CareerBreak, FitRead, Id, Rec, ResumeDoc, Target } from '../../model/types'
import type { Runtime } from '../../runtime/types'
import { FitError } from '../../domain/profile'
import { factDone, logActivity } from '../../state/activity'
import { asyncSlice, runClaude, type AsyncSlice } from '../../state/async'
import { CHANGED_ELSEWHERE, FULL, SAVE_FAILED, STEP_FAILED, WRITING } from '../messages'
import { announceStep } from '../../ui'
import { RESUME_WRITTEN } from './copy'
import { ResumeError, buildResume } from './build'

export interface ResumeState extends AsyncSlice {
  target: Target | null
  fit: FitRead | null
  /** Every record, rejected ones too: they are how a stale line is found. */
  records: Rec[]
  /** The career breaks the person recorded: a gap one covers isn't counted as a thing a reader may ask about. */
  breaks: CareerBreak[]
  /** The latest version, and the one before it. */
  doc: ResumeDoc | null
  previous: ResumeDoc | null
  /** How many lines Claude suggested that the profile does not support, from the last build on this screen. */
  dropped: number | null
  /** The lines Claude suggested that the check left out, with why, from the last build on this screen. */
  left: LeftOut[]
  /** Claude is writing the resume. Line moves, removes, confirms and undo do not set this. */
  writing: boolean
  load(): Promise<void>
  build(): Promise<boolean>
  /** Null when the edit was saved; otherwise the reason, in words. Nothing is saved then. */
  edit(lineId: Id, text: string): Promise<string | null>
  remove(lineId: Id): Promise<void>
  move(lineId: Id, dir: 'up' | 'down'): Promise<void>
  /** Puts the shown version's lines back as they were (undo). */
  restore(lines: ResumeDoc['lines']): Promise<void>
  confirm(recordId: Id): Promise<void>
  /**
   * The person's own choices about this resume: leave a position, school or credential off, leave off its dates or
   * year, fold older roles into Earlier Experience, or bring one back. Stored on this version only; no record changes.
   */
  leaveOut(recordId: Id): Promise<void>
  leaveOutDates(recordId: Id): Promise<void>
  fold(positionId: Id): Promise<void>
  bringBack(item: Pick<LeftOutItem, 'what' | 'id'>): Promise<void>
}

export type ResumeStore = ReturnType<typeof createResumeStore>

export function createResumeStore(repo: Repo, rt: Runtime, targetId: Id) {
  return createStore<ResumeState>()((set, get) => {
    const refresh = async () => {
      const target = await repo.targets.get(targetId)
      const fit = target ? await repo.latestFit(targetId) : null
      const [doc = null, previous = null] = versionsFor(await repo.resumes.all(), targetId)
      const [records, breaks] = await Promise.all([repo.records.all(), repo.careerBreaks.all()])
      set({ target, fit, records, breaks, doc, previous, loaded: true })
    }

    const ctx = { set, refresh, saveFailed: SAVE_FAILED, changedElsewhere: CHANGED_ELSEWHERE, full: FULL, aiNotice }
    /** Runs a change, then reads everything again. A change to the shown version starts from what is stored now. */
    const run = (fn: () => Promise<void>) => runClaude(ctx, fn, [FitError, ResumeError])

    /** Changes the shown version in place, from the copy that is stored now. */
    const change = (fn: (doc: ResumeDoc) => ResumeDoc) =>
      run(async () => {
        const shown = get().doc
        const stored = shown ? await repo.resumes.get(shown.id) : null
        if (stored) await repo.resumes.put(fn(stored))
      })

    return {
      ...asyncSlice(set),
      target: null,
      fit: null,
      records: [],
      breaks: [],
      doc: null,
      previous: null,
      dropped: null,
      left: [],
      writing: false,
      load: refresh,
      build: () =>
        announceStep({ start: WRITING, done: RESUME_WRITTEN, failed: STEP_FAILED }, () =>
          run(async () => {
            set({ writing: true })
            try {
              const r = await buildResume(repo, rt, targetId)
              set({ dropped: r.dropped, left: r.left })
            } finally {
              set({ writing: false })
            }
          })
        ),
      async edit(lineId, text) {
        const shown = get().doc
        try {
          const stored = shown ? await repo.resumes.get(shown.id) : null
          if (!stored) return PROBLEM_WORDS.gone
          const res = applyEdit(stored, lineId, text, await repo.records.all())
          if (!res.ok) return wordsFor(res.problem, res.term)
          await repo.resumes.put(res.doc)
          set({ saveError: null })
          await refresh()
          return null
        } catch {
          return SAVE_FAILED
        }
      },
      remove: async (lineId) => {
        await change((d) => removeLine(d, lineId))
      },
      move: async (lineId, dir) => {
        await change((d) => moveLine(d, lineId, dir))
      },
      restore: async (lines) => {
        await change((d) => ({ ...d, lines }))
      },
      confirm: async (recordId) => {
        await run(async () => {
          await repo.setReview(recordId, 'confirmed')
          await logActivity(repo, factDone('fact-confirmed', recordId))
        })
      },
      leaveOut: async (recordId) => {
        await change((d) => leaveOutRecord(d, recordId))
      },
      leaveOutDates: async (recordId) => {
        await change((d) => leaveOutDates(d, recordId))
      },
      fold: async (positionId) => {
        await change((d) => foldFrom(d, positionId))
      },
      bringBack: async (item) => {
        await change((d) => bringBack(d, item))
      }
    }
  })
}
