import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useStore } from 'zustand'
import {
  EDITABLE,
  arrange,
  layout,
  needConfirming,
  unconfirmedLines,
  pageText,
  type ArrLine,
  type ArrSection,
  type LeftOutItem
} from '../../export/resumeModel'
import type { Repo } from '../../model/repo'
import type { Target } from '../../model/types'
import type { Runtime } from '../../runtime/types'
import { Banner, Button, Redline, Tag, announce, focusSoon, useToast, type FocusTarget } from '../../ui'
import { DownloadDrawer } from './DownloadDrawer'
import { recruiterFlags } from '../../domain/flags'
import { jobFlagsHash } from '../../router'
import { LineEditor } from './LineEditor'
import { createResumeStore, type ResumeStore } from './resumeStore'
import './resume.css'
import { SaveError } from '../SaveError'
import type { LeftOut } from '../../ai/tasks/writeResume'

/** Profile with "Add by hand" open on these words (see router.ts). */
const addToProfileHref = (text: string) => `#/profile?add=${encodeURIComponent(text)}`
import { LEFT_REASONS, WRITING } from '../messages'
import {
  SEE_THEM,
  readerMayAsk,
  seeThemLabel,
  COMPARE,
  CONFIRM_BEFORE_SENDING,
  DOWNLOAD,
  HEADER_UNCONFIRMED,
  INTRO,
  NEED_FIT_FIRST,
  ORPHANS,
  TAILORED_RESUME,
  WRITE_AGAIN,
  WRITE_RESUME,
  droppedLines,
  ADD_TO_PROFILE,
  LEFT_OUT_INTRO,
  addToProfileLabel,
  leftOutTitle,
  LINE_MOVED,
  LINE_REMOVED,
  UNDO,
  unconfirmedCount,
  yourWordsCount,
  BRING_BACK,
  BROUGHT_BACK,
  FOLD_EARLIER,
  LEAVE_OUT,
  LEAVE_OUT_DATES,
  LEFT_OFF,
  LEFT_OUT_BY_YOU,
  LEFT_OUT_BY_YOU_HINT,
  actionOn,
  leftOutItem
} from './copy'

/** What the person can leave off this resume, by the record: the whole thing, or its dates or year. */
type Leave = (what: 'record' | 'dates' | 'fold', id: string) => void
const leftKey = (item: Pick<LeftOutItem, 'what' | 'id'>) => `${item.what}:${item.id}`

function Lines({
  store,
  section,
  lines,
  onLeave
}: {
  store: ResumeStore
  section: ArrSection['section']
  lines: ArrLine[]
  onLeave?: Leave
}) {
  const s = useStore(store)
  const toast = useToast()
  const list = useRef<HTMLUListElement>(null)
  /** A line's control, found again after the list is drawn: `act` is the data-act on LineEditor's buttons. */
  const control =
    (lineId: string | undefined, act: string): FocusTarget =>
    () =>
      lineId
        ? Array.from(list.current?.querySelectorAll<HTMLElement>(`[data-act="${act}"]`) ?? []).find(
            (el) => el.closest('[data-line]')?.getAttribute('data-line') === lineId
          )
        : null
  // Move keeps focus on the moved line's button (the other one when it reached the end). Remove goes to the next
  // line, else the one before, else the heading of the part of the resume. Confirm goes to the line's next Confirm,
  // else back to the line.
  const moved = (lineId: string, dir: 'up' | 'down') =>
    focusSoon(control(lineId, dir), control(lineId, dir === 'up' ? 'down' : 'up'), control(lineId, 'text'))
  const removed = (i: number) => {
    const section = list.current?.closest('section')?.querySelector<HTMLElement>('h3')
    const panel = list.current?.closest('.resume')?.querySelector<HTMLElement>('h2')
    focusSoon(
      control(lines[i + 1]?.line.id, 'remove'),
      control(lines[i - 1]?.line.id, 'remove'),
      () => section,
      () => panel
    )
  }
  /** Changes the lines, then offers to put them back as they were. After Undo, focus goes to the line put back. */
  const withUndo = async (message: string, fn: () => Promise<void>, focus: FocusTarget) => {
    const before = s.doc?.lines
    await fn()
    if (before && !store.getState().saveError)
      toast.show(message, { label: UNDO, run: () => void s.restore(before), focus })
  }
  return (
    <ul ref={list} className="plain-list rlines">
      {lines.map((item, i) => (
        <LineEditor
          key={item.line.id}
          item={item}
          records={s.records}
          editable={EDITABLE.includes(section)}
          first={i === 0}
          last={i === lines.length - 1}
          busy={s.busy}
          onEdit={(text) => s.edit(item.line.id, text)}
          onRemove={() =>
            void withUndo(LINE_REMOVED, () => s.remove(item.line.id), control(item.line.id, 'text')).then(() =>
              removed(i)
            )
          }
          onMove={(dir) =>
            void withUndo(LINE_MOVED, () => s.move(item.line.id, dir), control(item.line.id, 'text')).then(() =>
              moved(item.line.id, dir)
            )
          }
          onConfirm={(id) =>
            void s.confirm(id).then(() => focusSoon(control(item.line.id, 'confirm'), control(item.line.id, 'text')))
          }
          {...(onLeave && item.leavable
            ? {
                onLeaveOut: () => onLeave('record', item.leavable!.id),
                onLeaveOutYear: () => onLeave('dates', item.leavable!.id)
              }
            : {})}
        />
      ))}
    </ul>
  )
}

/** Leave a role off this resume, leave off its dates, or fold it and every older role into Earlier Experience. */
function EntryActions({
  positionId,
  name,
  hasDates,
  canFold,
  busy,
  onLeave
}: {
  positionId: string
  name: string
  hasDates: boolean
  canFold: boolean
  busy: boolean
  onLeave: Leave
}) {
  return (
    <div className="rline-actions">
      <Button
        variant="ghost"
        data-act="leave-out"
        disabled={busy}
        aria-label={actionOn(LEAVE_OUT, name)}
        onClick={() => onLeave('record', positionId)}
      >
        {LEAVE_OUT}
      </Button>
      {hasDates && (
        <Button
          variant="ghost"
          data-act="leave-out-dates"
          disabled={busy}
          aria-label={actionOn(LEAVE_OUT_DATES, name)}
          onClick={() => onLeave('dates', positionId)}
        >
          {LEAVE_OUT_DATES}
        </Button>
      )}
      {canFold && (
        <Button
          variant="ghost"
          data-act="fold"
          disabled={busy}
          aria-label={actionOn(FOLD_EARLIER, name)}
          onClick={() => onLeave('fold', positionId)}
        >
          {FOLD_EARLIER}
        </Button>
      )}
    </div>
  )
}

/** Shown under the job when no fit has been read yet. The "Read the fit" button above it is the way forward. */
export function ResumeNeedsFit() {
  return (
    <section className="resume stack-tight" aria-label={TAILORED_RESUME}>
      <h2>{TAILORED_RESUME}</h2>
      <p>{NEED_FIT_FIRST}</p>
    </section>
  )
}

/** The tailored resume for one job: write it, check what it rests on, edit, compare versions, download. */
/** Lines Claude suggested that the check left out: each with why, and a way to add the fact when it is true. */
function LeftOutList({ left }: { left: LeftOut[] }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="stack-tight resume-left" aria-label={leftOutTitle(left.length)}>
      <Button variant="ghost" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {leftOutTitle(left.length)}
      </Button>
      {open && (
        <>
          <p className="hint">{LEFT_OUT_INTRO}</p>
          <ul className="plain-list">
            {left.map((l, i) => (
              <li key={i} className="stack-tight">
                <span>{l.text}</span>
                <span className="hint">{LEFT_REASONS[l.reason](l.term)}</span>
                {(l.reason === 'term' || l.reason === 'number' || l.reason === 'posting-word') && (
                  <a href={addToProfileHref(l.text)} aria-label={addToProfileLabel(l.text)}>
                    {ADD_TO_PROFILE}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

/** The person's own choices about this resume, each with a way to bring it back. Nothing here is suggested. */
function LeftOutByYou({
  items,
  busy,
  onBringBack
}: {
  items: LeftOutItem[]
  busy: boolean
  onBringBack: (i: number) => void
}) {
  const heading = useId()
  return (
    <section className="stack-tight resume-left-by-you" aria-labelledby={heading}>
      <h3 id={heading} data-left-heading="">
        {LEFT_OUT_BY_YOU}
      </h3>
      <p className="hint">{LEFT_OUT_BY_YOU_HINT}</p>
      <ul className="plain-list stack-tight">
        {items.map((item, i) => (
          <li key={leftKey(item)} className="row-start">
            <span>{leftOutItem(item)}</span>
            <Button
              variant="ghost"
              data-left={leftKey(item)}
              disabled={busy}
              aria-label={actionOn(BRING_BACK, leftOutItem(item))}
              onClick={() => onBringBack(i)}
            >
              {BRING_BACK}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ResumePanel({ repo, rt, target }: { repo: Repo; rt: Runtime; target: Target }) {
  const [store] = useState(() => createResumeStore(repo, rt, target.id))
  const s = useStore(store)
  const [compare, setCompare] = useState(false)
  const [download, setDownload] = useState(false)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    void s.load()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const { doc, previous, records, breaks } = s
  const arranged = useMemo(() => (doc ? arrange(doc, records) : null), [doc, records])
  const page = useMemo(() => (doc ? layout(doc, records) : null), [doc, records])
  const before = useMemo(() => (previous ? pageText(layout(previous, records)) : ''), [previous, records])
  // The download counts every printed item to confirm; the screen counts lines, as its words say.
  const toConfirm = useMemo(() => (doc ? needConfirming(doc, records) : 0), [doc, records])
  const linesToConfirm = useMemo(() => (doc ? unconfirmedLines(doc, records) : 0), [doc, records])
  // Dates a reader may ask about (short jobs, overlaps, long gaps), found by code: offered here, never pushed. A gap
  // the person recorded as a career break is a quiet row in the card and isn't counted here.
  const [today] = useState(() => new Date())
  const flags = useMemo(
    () => recruiterFlags(records, breaks, today).filter((f) => f.kind !== 'break').length,
    [records, breaks, today]
  )
  const yourWords = useMemo(() => {
    const bridges = new Set(records.filter((r) => r.kind === 'achievement' && r.bridgeOf).map((r) => r.id))
    return doc ? doc.lines.filter((l) => l.restsOn.some((id) => bridges.has(id))).length : 0
  }, [doc, records])

  /** A "Bring back" button in the list, found again after the screen is drawn. */
  const bringBackButton =
    (item?: Pick<LeftOutItem, 'what' | 'id'>): FocusTarget =>
    () =>
      item
        ? Array.from(panel.current?.querySelectorAll<HTMLElement>('[data-left]') ?? []).find(
            (el) => el.getAttribute('data-left') === leftKey(item)
          )
        : null
  const leftHeading: FocusTarget = () => panel.current?.querySelector<HTMLElement>('[data-left-heading]')
  const panelHeading: FocusTarget = () => panel.current?.querySelector<HTMLElement>('h2')
  // After a choice, focus goes to its "Bring back" button, so the person can see it took and undo it at once.
  const leave: Leave = (what, id) => {
    const act = what === 'record' ? s.leaveOut(id) : what === 'dates' ? s.leaveOutDates(id) : s.fold(id)
    void act.then(() => {
      if (store.getState().saveError) return
      announce(LEFT_OFF)
      focusSoon(bringBackButton({ what, id }), leftHeading, panelHeading)
    })
  }
  // After "Bring back", focus goes to the next choice's button, else the one before, else "Tailored resume".
  const restore = (items: LeftOutItem[], i: number) =>
    void s.bringBack(items[i]).then(() => {
      if (store.getState().saveError) return
      announce(BROUGHT_BACK)
      focusSoon(bringBackButton(items[i + 1]), bringBackButton(items[i - 1]), panelHeading)
    })

  if (!s.loaded) return null
  return (
    <section ref={panel} className="resume stack" aria-label={TAILORED_RESUME}>
      <h2>{TAILORED_RESUME}</h2>
      <SaveError message={s.saveError} onDismiss={s.dismissSaveError} />
      {s.notice && <Banner tone="error">{s.notice}</Banner>}

      {!doc || !arranged || !page ? (
        <div className="stack-tight">
          <p className="hint">{INTRO}</p>
          <div className="row-start">
            <Button variant="primary" disabled={s.busy} onClick={() => void s.build()}>
              {WRITE_RESUME}
            </Button>
            {s.writing && <span className="hint">{WRITING}</span>}
          </div>
        </div>
      ) : (
        <>
          <div className="row-start">
            <Button variant="primary" disabled={s.busy} onClick={() => setDownload(true)}>
              {DOWNLOAD}
            </Button>
            <Button disabled={s.busy} onClick={() => void s.build()}>
              {WRITE_AGAIN}
            </Button>
            {previous && (
              <Button variant="ghost" aria-expanded={compare} onClick={() => setCompare((c) => !c)}>
                {COMPARE}
              </Button>
            )}
            {s.writing && <span className="hint">{WRITING}</span>}
          </div>
          {linesToConfirm > 0 && <p className="resume-count">{unconfirmedCount(linesToConfirm)}</p>}
          {yourWords > 0 && <p className="hint">{yourWordsCount(yourWords)}</p>}
          {flags > 0 && (
            <p className="hint">
              {readerMayAsk(flags)}{' '}
              <a href={jobFlagsHash(target.id)} aria-label={seeThemLabel}>
                {SEE_THEM}
              </a>
            </p>
          )}
          {s.dropped !== null && s.dropped > 0 && <p className="hint">{droppedLines(s.dropped)}</p>}
          {s.left.length > 0 && <LeftOutList left={s.left} />}
          {arranged.leftOut.length > 0 && (
            <LeftOutByYou items={arranged.leftOut} busy={s.busy} onBringBack={(i) => restore(arranged.leftOut, i)} />
          )}
          {compare && previous && <Redline before={before} after={pageText(page)} />}

          <div className="resume-doc">
            <p className="resume-name">{arranged.name}</p>
            {arranged.contact && <p className="resume-contact">{arranged.contact}</p>}
            {arranged.headerNeedsConfirm && (
              <p>
                <Tag tone="marker">{CONFIRM_BEFORE_SENDING}</Tag> <span className="hint">{HEADER_UNCONFIRMED}</span>
              </p>
            )}
            {arranged.sections.map((sec) => (
              <section key={sec.section} aria-label={sec.title} className="stack-tight">
                <h3>{sec.title}</h3>
                {sec.groups.map((g, i) => (
                  <div key={g.positionId ?? i} className="stack-tight">
                    {g.entry && (
                      <div className="rentry">
                        <div className="rheading">
                          <h4>{g.entry.title}</h4>
                          {g.needsConfirm && <Tag tone="marker">{CONFIRM_BEFORE_SENDING}</Tag>}
                        </div>
                        {g.entry.organization && <p className="rentry-org">{g.entry.organization}</p>}
                        {g.entry.dates && <p className="rentry-dates">{g.entry.dates}</p>}
                        {g.positionId && (
                          <EntryActions
                            positionId={g.positionId}
                            name={g.entry.title}
                            hasDates={!!g.hasDates}
                            canFold={i > 0}
                            busy={s.busy}
                            onLeave={leave}
                          />
                        )}
                      </div>
                    )}
                    <Lines store={store} section={sec.section} lines={g.lines} onLeave={leave} />
                  </div>
                ))}
              </section>
            ))}
            {arranged.orphans.length > 0 && (
              <section aria-label={ORPHANS} className="stack-tight">
                <h3>{ORPHANS}</h3>
                <Lines store={store} section="experience" lines={arranged.orphans} />
              </section>
            )}
          </div>
        </>
      )}
      {download && doc && page && (
        <DownloadDrawer
          page={page}
          company={target.company}
          needConfirm={toConfirm}
          leftOut={arranged?.leftOut.map((item) => leftOutItem(item)) ?? []}
          rt={rt}
          onClose={() => setDownload(false)}
        />
      )}
    </section>
  )
}
