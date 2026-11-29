import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { ArrowUp, Paperclip, Square } from 'lucide-react'
import './coach.css'
import './Composer.css'

/**
 * Where the person writes. The textarea grows to a maximum, Enter sends, Shift+Enter starts a new line, and "@"
 * typed as the first character calls onMention (to open the coach picker) instead of being typed. While busy the
 * Send button becomes Stop. The picker slot holds a <CoachPicker>; the hint is a short line about the keys.
 */
export function Composer({
  label,
  value,
  onChange,
  onSend,
  placeholder,
  busy,
  onStop,
  sendLabel,
  stopLabel,
  onAttach,
  attachLabel,
  picker,
  hint,
  onMention,
  sendWith = 'enter',
  ref
}: {
  /** The textarea's label, visually hidden, such as "Message". */
  label: string
  value: string
  onChange: (value: string) => void
  onSend: (text: string) => void
  placeholder?: string
  busy?: boolean
  onStop?: () => void
  sendLabel: string
  /** Required with onStop. */
  stopLabel?: string
  onAttach?: () => void
  /** Required with onAttach. */
  attachLabel?: string
  picker?: ReactNode
  hint?: ReactNode
  onMention?: () => void
  /** 'enter': Enter sends and Shift+Enter starts a line. 'ctrl-enter': Ctrl+Enter (or Cmd+Enter) sends; Enter starts a line. */
  sendWith?: 'enter' | 'ctrl-enter'
  /** The textarea, so a caller can return focus to it. */
  ref?: React.Ref<HTMLTextAreaElement>
}) {
  const id = useId()
  const hintId = useId()
  const own = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const el = own.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  const send = () => {
    const text = value.trim()
    if (!text || busy) return
    onSend(text)
  }

  const setRefs = (el: HTMLTextAreaElement | null) => {
    own.current = el
    if (typeof ref === 'function') ref(el)
    else if (ref) (ref as React.RefObject<HTMLTextAreaElement | null>).current = el
  }

  return (
    <form
      className={`ui-composer${busy ? ' busy' : ''}`}
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
    >
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        ref={setRefs}
        rows={1}
        value={value}
        placeholder={placeholder}
        aria-describedby={hint ? hintId : undefined}
        onChange={(e) => {
          const next = e.target.value
          if (onMention && value === '' && next === '@') {
            onMention()
            return
          }
          onChange(next)
        }}
        onKeyDown={(e) => {
          const mod = e.ctrlKey || e.metaKey
          const sends = sendWith === 'enter' ? !e.shiftKey && !mod : mod
          if (e.key === 'Enter' && sends && !e.nativeEvent.isComposing) {
            e.preventDefault()
            send()
          }
        }}
      />
      <div className="ui-composer-row">
        {onAttach && (
          <button type="button" className="icon-btn" onClick={onAttach} aria-label={attachLabel}>
            <Paperclip size={20} aria-hidden />
          </button>
        )}
        {picker}
        <span className="ui-composer-hint" id={hintId}>
          {hint}
        </span>
        {busy && onStop ? (
          <button type="button" className="ui-composer-send stop" onClick={onStop} aria-label={stopLabel}>
            <Square size={16} fill="currentColor" aria-hidden />
          </button>
        ) : (
          <button type="submit" className="ui-composer-send" aria-label={sendLabel} disabled={busy}>
            <ArrowUp size={20} aria-hidden />
          </button>
        )}
      </div>
    </form>
  )
}
