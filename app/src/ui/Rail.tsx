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

/**
 * One conversation or page in the rail: 44px, marked aria-current="page" when it is the one shown. With `href` it is
 * a link (an address to go to); without, a button. `disabled` keeps it readable but does nothing when pressed.
 */
export function RailItem({
  icon,
  title,
  sub,
  trailing,
  current,
  href,
  disabled,
  menu,
  onClick
}: {
  /** An Avatar for a conversation, or an aria-hidden icon for a page. */
  icon?: ReactNode
  title: ReactNode
  sub?: ReactNode
  /** A short count or mark at the end of the row, such as the number of jobs. */
  trailing?: ReactNode
  current?: boolean
  href?: string
  disabled?: boolean
  /** A Menu of what can be done to the item, beside it (a link cannot hold a button). */
  menu?: ReactNode
  onClick?: () => void
}) {
  const picked = useRailPick()
  const cls = ['ui-rail-item', icon ? '' : 'no-icon', trailing !== undefined ? 'has-trailing' : '']
    .filter(Boolean)
    .join(' ')
  const body = (
    <>
      {icon && <span className="ui-rail-icon">{icon}</span>}
      <span className="ui-rail-text">
        <span className="ui-rail-item-title">{title}</span>
        {sub && <span className="ui-rail-item-sub">{sub}</span>}
      </span>
      {trailing !== undefined && <span className="ui-rail-trailing">{trailing}</span>}
    </>
  )
  const press = (e: React.MouseEvent) => {
    if (disabled) {
      e.preventDefault()
      return
    }
    onClick?.()
    picked?.()
  }
  if (menu)
    return (
      <div className="ui-rail-row">
        <RailItem {...{ icon, title, sub, trailing, current, href, disabled, onClick }} />
        <div className="ui-rail-menu">{menu}</div>
      </div>
    )
  if (href)
    return (
      <a
        href={href}
        className={cls}
        aria-current={current ? 'page' : undefined}
        aria-disabled={disabled || undefined}
        onClick={press}
      >
        {body}
      </a>
    )
  return (
    <button
      type="button"
      className={cls}
      aria-current={current ? 'page' : undefined}
      aria-disabled={disabled || undefined}
      onClick={press}
    >
      {body}
    </button>
  )
}
