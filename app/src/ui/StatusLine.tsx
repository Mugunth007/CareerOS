import type { ReactNode } from 'react'
import { Square } from 'lucide-react'
import './coach.css'
import './StatusLine.css'

/** What a coach is doing right now, named as a step ("Reading the Acme posting…"), with an optional Stop. */
export function StatusLine({
  children,
  onStop,
  stopLabel
}: {
  children: ReactNode
  onStop?: () => void
  /** Required with onStop. */
  stopLabel?: string
}) {
  return (
    <div className="ui-status">
      <span className="ui-status-dot" aria-hidden />
      <span role="status" className="ui-status-text">
        {children}
      </span>
      {onStop && (
        <button type="button" className="btn ghost sm ui-status-stop" onClick={onStop}>
          <Square size={12} aria-hidden />
          {stopLabel}
        </button>
      )}
    </div>
  )
}
