import { createStore } from 'zustand'
import { aiNotice } from '../../ai/errors'
import type { Repo } from '../../model/repo'
import type { Contact, Direction, EligibilityAnswer, FitRead, Id, Rec, ResumeDoc, Target } from '../../model/types'
import type { Runtime } from '../../runtime/types'
import type { Where } from '../../domain/country'
import { asyncSlice, runSave, withLoad, type AsyncSlice } from '../../state/async'
import { CHANGED_ELSEWHERE, FULL, READING, SAVE_FAILED, STEP_FAILED } from '../messages'
import { announceStep } from '../../ui'
import { JOB_ADDED } from './copy'
import {
  NeedsDetails,
  TargetError,
  addTarget,
  editTarget,
  removeTarget,
  sortTargets,
  type TargetEdit,
  type TargetInput
} from './targetLogic'

export interface Notice {
  tone: 'info' | 'error'
  text: string
}
/** Claude could not read a posting: the text is kept so the person can add the job by company and role. */
export interface Pending {
  text: string
  url?: string
}
export interface TargetsState extends AsyncSlice<Notice | null> {
  targets: Target[]
  /** What each job's verdict is drawn from (domain/dealBreakers.ts jobVerdict): the latest fit read of each job, ... */
  fits: Map<Id, FitRead>
  /** ... the records, the person's answers and direction, and their contacts (for the contact at each company). */
  records: Rec[]
  answers: EligibilityAnswer[]
  direction: Direction | null
  /** Where the person is searching: the pay deal-breaker reads its currency. */
  where: Where
  contacts: Contact[]
  /** The resumes, so the suggestions above the table can count the facts each relies on (domain/nextActions.ts). */
  resumes: ResumeDoc[]
  /** The first read failed: the screen says so and offers to try again. */
  loadError: boolean
  /** Claude is reading a posting. Row edits do not set this. */
  reading: boolean
  /** The row whose edit is being saved. */
  savingId: Id | null
  pending: Pending | null
  load(): Promise<void>
  addLink(url: string): Promise<boolean>
  addText(text: string): Promise<boolean>
  saveDetails(company: string, role: string): Promise<boolean>
  cancelDetails(): void
  edit(id: Id, edit: TargetEdit): Promise<boolean>
  remove(id: Id): Promise<boolean>
}

export function createTargetsStore(repo: Repo, rt: Runtime) {
  return createStore<TargetsState>()((set, get) => {
    const refresh = async () => {
      const [targets, reads, records, answers, direction, contacts, prefs, resumes] = await Promise.all([
        repo.targets.all(),
        repo.fitReads.all(),
        repo.records.all(),
        repo.answers(),
        repo.direction(),
        repo.contacts.all(),
        repo.prefs(),
        repo.resumes.all()
      ])
      const fits = new Map<Id, FitRead>()
      for (const f of reads) {
        const had = fits.get(f.targetId)
        if (!had || f.createdAt > had.createdAt) fits.set(f.targetId, f)
      }
      set({
        targets: sortTargets(targets),
        fits,
        records,
        answers,
        direction,
        where: { searching: prefs.searching, notice: prefs.notice },
        contacts,
        resumes,
        loaded: true,
        loadError: false
      })
    }

    const ctx = { set, refresh, saveFailed: SAVE_FAILED, changedElsewhere: CHANGED_ELSEWHERE, full: FULL }
    // Runs a write. A failed save says so, and the screen is re-read so it matches what is stored.
    const write = (fn: () => Promise<void>, opts: { rowId?: Id; handle?: (e: unknown) => boolean } = {}) =>
      runSave(ctx, fn, { start: { savingId: opts.rowId ?? null }, end: { savingId: null }, handle: opts.handle })

    function add(input: TargetInput): Promise<boolean> {
      set({ notice: null, reading: true })
      return announceStep({ start: READING, done: JOB_ADDED, failed: STEP_FAILED }, () =>
        write(
          async () => {
            try {
              await addTarget(repo, rt, input)
              set({ pending: null })
            } finally {
              set({ reading: false })
            }
          },
          {
            handle(e) {
              if (e instanceof TargetError) set({ notice: { tone: 'error', text: e.message } })
              else if (e instanceof NeedsDetails)
                set({
                  pending: { text: e.text, url: e.url },
                  notice: aiNotice(e.code) ? { tone: 'error', text: aiNotice(e.code) as string } : null
                })
              else return false
              return true
            }
          }
        )
      )
    }

    return {
      ...asyncSlice(set),
      targets: [],
      fits: new Map(),
      records: [],
      answers: [],
      direction: null,
      where: {},
      contacts: [],
      resumes: [],
      loadError: false,
      reading: false,
      savingId: null,
      pending: null,
      load: withLoad(ctx),
      addLink: (url) => add({ url }),
      addText: (text) => add({ text }),
      saveDetails(company, role) {
        const p = get().pending
        return p ? add({ ...p, company, role }) : Promise.resolve(false)
      },
      cancelDetails: () => set({ pending: null, notice: null }),
      edit: (id, edit) => write(() => editTarget(repo, id, edit), { rowId: id }),
      remove: (id) => write(() => removeTarget(repo, id), { rowId: id })
    }
  })
}
