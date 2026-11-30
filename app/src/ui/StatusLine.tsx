import { useEffect, useState, type ReactNode } from 'react'

/** After this long on one step, the status line says it can take a minute. */
const SLOW_MS = 8000
import { Square } from 'lucide-react'
import './coach.css'
import { announce } from './Announcer'
import './StatusLine.css'

/** What a coach is doing right now, named as a step ("Reading the Acme posting…"), with an optional Stop. */
export function StatusLine({
  children,
  onStop,
  stopLabel,
  slowHint
}: {
  children: ReactNode
  onStop?: () => void
  /** Required with onStop. */
  stopLabel?: string
  /** Shown quietly once the step has taken a while, such as "This can take a minute." (#219). */
  slowHint?: string
}) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!slowHint) return
    const t = setTimeout(() => {
      setSlow(true)
      announce(slowHint)
    }, SLOW_MS)
    return () => clearTimeout(t)
  }, [slowHint])
  // The line may sit inside a live log, which would read it again: its words are said once, by the app's announcer,
  // which is always on the page and outside the log, each time the step changes (#439).
  const words = typeof children === 'string' ? children : ''
  useEffect(() => announce(words), [words])
  return (
    <div className="ui-status">
      <span className="ui-status-dot" aria-hidden />
      <span className="ui-status-text" aria-hidden>
        {children}
      </span>
      {slow && slowHint && (
        <span className="ui-status-slow" aria-hidden>
          {slowHint}
        </span>
      )}
      {onStop && (
        <button type="button" className="btn ghost sm ui-status-stop" onClick={onStop}>
          <Square size={12} fill="currentColor" aria-hidden />
          {stopLabel}
        </button>
      )}
    </div>
  )
}
