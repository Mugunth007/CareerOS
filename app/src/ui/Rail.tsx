import type { ReactNode } from 'react'
import { useRailPick } from './layout'
import './coach.css'
import './Rail.css'

/** A labelled group in the rail, such as "Topics" or "Jobs". */
export function RailSection({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <section className="ui-rail-section">
      {title && <h2 className="ui-rail-title">{title}</h2>}
      <div className="ui-rail-list">{children}</div>
    </section>
  )
}

/** One conversation or page in the rail: 44px, marked aria-current="page" when it is the one shown. */
export function RailItem({
  icon,
  title,
  sub,
  current,
  onClick
}: {
  /** An Avatar for a conversation, or an aria-hidden icon for a page. */
  icon?: ReactNode
  title: ReactNode
  sub?: ReactNode
  current?: boolean
  onClick: () => void
}) {
  const picked = useRailPick()
  return (
    <button
      type="button"
      className={`ui-rail-item${icon ? '' : ' no-icon'}`}
      aria-current={current ? 'page' : undefined}
      onClick={() => {
        onClick()
        picked?.()
      }}
    >
      {icon && <span className="ui-rail-icon">{icon}</span>}
      <span className="ui-rail-text">
        <span className="ui-rail-item-title">{title}</span>
        {sub && <span className="ui-rail-item-sub">{sub}</span>}
      </span>
    </button>
  )
}
