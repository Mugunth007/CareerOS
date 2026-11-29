import { useEffect, useRef, useSyncExternalStore } from 'react'
import { focusSoon, type FocusTarget } from './focus'
import './Toast.css'

/**
 * A button on a toast, such as Undo. The button goes away when it is used, so focus moves to `focus` (the item put
 * back), or else to what had focus when the toast was shown.
 */
type ToastAction = { label: string; run: () => void; focus?: FocusTarget }
type Item = { id: number; message: string; action?: ToastAction; ms: number; from?: HTMLElement }
let items: Item[] = []
let seq = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const snapshot = () => items

/**
 * Shows a message. A plain message goes after four seconds, waiting while the pointer or focus is on it. A message
 * with an action (Undo) has no timer: it stays until the person's next action anywhere else, so someone who reads
 * slowly or listens to a screen reader never misses it (#197). A newer Undo replaces an older one.
 */
function show(message: string, action?: ToastAction) {
  const el = document.activeElement
  const from = action && el instanceof HTMLElement && el !== document.body ? el : undefined
  if (action) items = items.filter((i) => !i.action)
  items = [...items, { id: ++seq, message, ...(action ? { action, from } : {}), ms: action ? Infinity : 4000 }]
  emit()
}
/** Keys that are not an action: moving focus, or a modifier on its own. */
const NOT_AN_ACTION = new Set(['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'])
function dismiss(id: number) {
  items = items.filter((i) => i.id !== id)
  emit()
}

export function useToast() {
  return { show }
}

function ToastItem({ item }: { item: Item }) {
  // The pointer and focus hold the toast separately: it counts down again only when neither is on it,
  // and then for the time it had left.
  const hover = useRef(false)
  const focus = useRef(false)
  const left = useRef(item.ms)
  const since = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const run = () => {
    clearTimeout(timer.current)
    if (left.current === Infinity) return
    since.current = Date.now()
    timer.current = setTimeout(() => dismiss(item.id), left.current)
  }
  const pause = () => {
    if (timer.current === undefined) return
    clearTimeout(timer.current)
    timer.current = undefined
    left.current = Math.max(0, left.current - (Date.now() - since.current))
  }
  const update = () => {
    if (hover.current || focus.current) pause()
    else if (timer.current === undefined) run()
  }
  useEffect(() => {
    run()
    return () => clearTimeout(timer.current)
  }, [item.id]) // eslint-disable-line react-hooks/exhaustive-deps
  // An Undo stays until the person does something else: a click, a tap or a key outside the toast. Listening starts
  // on the next turn, so the click that made the toast doesn't dismiss it.
  const self = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!item.action) return
    const next = (e: Event) => {
      if (self.current?.contains(e.target as Node)) return
      if (e instanceof KeyboardEvent && NOT_AN_ACTION.has(e.key)) return
      dismiss(item.id)
    }
    const t = setTimeout(() => {
      document.addEventListener('pointerdown', next, true)
      document.addEventListener('keydown', next, true)
    }, 0)
    return () => {
      clearTimeout(t)
      document.removeEventListener('pointerdown', next, true)
      document.removeEventListener('keydown', next, true)
    }
  }, [item.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const on = (which: typeof hover, value: boolean) => {
    which.current = value
    update()
  }
  return (
    <div
      ref={self}
      className="toast"
      onMouseEnter={() => on(hover, true)}
      onMouseLeave={() => on(hover, false)}
      onFocus={() => on(focus, true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) on(focus, false)
      }}
    >
      <span>{item.message}</span>
      {item.action && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            const { run, focus } = item.action!
            run()
            dismiss(item.id)
            focusSoon(focus ?? (() => item.from))
          }}
        >
          {item.action.label}
        </button>
      )}
    </div>
  )
}

export function ToastHost() {
  const list = useSyncExternalStore(subscribe, snapshot)
  // Messages belong to the host that shows them: when it goes, so do they.
  useEffect(
    () => () => {
      items = []
    },
    []
  )
  return (
    <div className="toast-host" role="status" aria-live="polite">
      {list.map((i) => (
        <ToastItem key={i.id} item={i} />
      ))}
    </div>
  )
}
