import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import './coach.css'
import './CoachPicker.css'

export interface CoachOption {
  /** The coach id, which picks its colour (coach.css). */
  id: string
  name: string
  initial: string
  /** A short note under the name, such as what the coach is for, or why it is not available yet. */
  note?: string
  disabled?: boolean
}

/**
 * Picks who the next message goes to. A button with the current coach's colour dot opens a menu (role=menu):
 * arrow keys, Home and End move, Enter or a click picks, Escape closes and returns focus to the button.
 * Disabled coaches stay in the list with their note. open and onOpenChange let the composer open it on "@".
 */
export function CoachPicker({
  label,
  coaches,
  value,
  onChange,
  open: openProp,
  onOpenChange,
  place = 'up'
}: {
  /** The menu's accessible name, such as "Send to". */
  label: string
  coaches: CoachOption[]
  value: string
  onChange: (id: string) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  place?: 'up' | 'down'
}) {
  const [own, setOwn] = useState(false)
  const open = openProp ?? own
  const setOpen = (o: boolean) => {
    setOwn(o)
    onOpenChange?.(o)
  }
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const current = coaches.find((c) => c.id === value) ?? coaches[0]

  const items = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])
  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) buttonRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const list = items()
    ;(list.find((el) => el.getAttribute('aria-checked') === 'true') ?? list[0])?.focus()
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close()
      return
    }
    if (e.key === 'Tab') {
      setOpen(false)
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const list = items()
    if (!list.length) return
    const i = list.indexOf(document.activeElement as HTMLElement)
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? list.length - 1
          : e.key === 'ArrowDown'
            ? (i + 1) % list.length
            : (i - 1 + list.length) % list.length
    list[next].focus()
  }

  return (
    <div className="ui-picker" ref={rootRef} onKeyDown={onKeyDown}>
      <button
        type="button"
        ref={buttonRef}
        className="ui-picker-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
      >
        <span className="ui-picker-dot" data-coach={current?.id} aria-hidden />
        <span>{current?.name}</span>
        <ChevronDown size={14} aria-hidden />
      </button>
      {open && (
        <div className={`ui-picker-menu ${place}`} role="menu" id={menuId} aria-label={label}>
          {coaches.map((c) => (
            <button
              key={c.id}
              type="button"
              role="menuitemradio"
              aria-checked={c.id === value}
              aria-disabled={c.disabled || undefined}
              className="ui-picker-item"
              data-coach={c.disabled ? undefined : c.id}
              onClick={() => {
                if (c.disabled) return
                onChange(c.id)
                close()
              }}
            >
              <span className={`ui-picker-initial${c.disabled ? ' plain' : ''}`} aria-hidden>
                {c.initial}
              </span>
              <span className="ui-picker-text">
                <span className="ui-picker-name">{c.name}</span>
                {c.note && <span className="ui-picker-note">{c.note}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
