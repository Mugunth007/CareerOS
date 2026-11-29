import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useLayout } from './layout'
import './Canvas.css'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * The side panel. Render it while open and leave it out when closed. Inside a wide AppShell it is a third column
 * (a complementary region); anywhere else it overlays the page as a modal dialog with a scrim (a full sheet on a
 * narrow screen). Escape closes it, and closing returns focus to whatever opened it.
 */
export function Canvas({
  title,
  closeLabel,
  onClose,
  children
}: {
  title: ReactNode
  /** The close button's accessible name, such as "Close the side panel". */
  closeLabel: string
  onClose: () => void
  children: ReactNode
}) {
  const layout = useLayout()
  const column = layout === 'wide'
  const titleId = useId()
  const ref = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  const columnRef = useRef(column)
  useEffect(() => {
    closeRef.current = onClose
    columnRef.current = column
  })

  // Focus moves into the panel when it opens and back to the opener when it closes.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('.ui-canvas-title')?.focus()
    return () => {
      if (opener && opener !== document.body && document.contains(opener)) opener.focus()
    }
  }, [])

  // Escape closes; as an overlay the panel also keeps Tab inside it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = ref.current
      if (!el) return
      const inside = el.contains(document.activeElement)
      if (e.key === 'Escape') {
        if (!columnRef.current || inside) {
          e.preventDefault()
          closeRef.current()
        }
        return
      }
      if (e.key !== 'Tab' || columnRef.current) return
      const nodes = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      {!column && <div className="ui-canvas-scrim" onClick={onClose} />}
      <aside
        ref={ref}
        className={`ui-canvas ${column ? 'column' : 'overlay'}`}
        role={column ? 'complementary' : 'dialog'}
        aria-modal={column ? undefined : true}
        aria-labelledby={titleId}
      >
        <header className="ui-canvas-head">
          <h2 id={titleId} className="ui-canvas-title type-display" tabIndex={-1}>
            {title}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={closeLabel}>
            <X size={20} aria-hidden />
          </button>
        </header>
        <div className="ui-canvas-body">{children}</div>
      </aside>
    </>
  )
}
