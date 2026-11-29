import { useEffect, useState, type ReactNode } from 'react'

/** After this long on one step, the status line says it can take a minute. */
const SLOW_MS = 8000
import { Square } from 'lucide-react'
import './coach.css'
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
    const t = setTimeout(() => setSlow(true), SLOW_MS)
    return () => clearTimeout(t)
  }, [slowHint])
  return (
    <div className="ui-status">
      <span className="ui-status-dot" aria-hidden />
      <span role="status" className="ui-status-text">
        {children}
      </span>
      {slow && slowHint && <span className="ui-status-slow">{slowHint}</span>}
      {onStop && (
        <button type="button" className="btn ghost sm ui-status-stop" onClick={onStop}>
          <Square size={12} fill="currentColor" aria-hidden />
          {stopLabel}
        </button>
      )}
    </div>
  )
}
