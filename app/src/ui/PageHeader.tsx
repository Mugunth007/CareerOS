import type { ReactNode } from 'react'
import './PageHeader.css'

/** A page's Fraunces title and a one-line lede. */
export function PageHeader({
  title,
  lede,
  actions,
  titleAs: H = 'h1'
}: {
  title: ReactNode
  lede?: ReactNode
  actions?: ReactNode
  /** h1 on a page; h2 when the header is shown inside another page, as in the gallery. */
  titleAs?: 'h1' | 'h2'
}) {
  return (
    <header className="ui-page-header">
      <div className="ui-page-header-text">
        <H className="ui-page-header-title type-display">{title}</H>
        {lede && <p>{lede}</p>}
      </div>
      {actions && <div className="ui-actions">{actions}</div>}
    </header>
  )
}
