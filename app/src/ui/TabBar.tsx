import type { ReactNode } from 'react'
import './TabBar.css'

export interface Tab {
  id: string
  label: string
  href: string
  icon: ReactNode
  current?: boolean
}

/**
 * The bottom bar at phone width (design decision 5): the four places people go every day, each a 44px target,
 * above the phone's home indicator. Settings and the conversations stay in the drawer.
 */
export function TabBar({ label, tabs }: { label: string; tabs: Tab[] }) {
  return (
    <nav className="ui-tabs" aria-label={label}>
      {tabs.map((t) => (
        <a key={t.id} className="ui-tab" href={t.href} aria-current={t.current ? 'page' : undefined}>
          {t.icon}
          <span>{t.label}</span>
        </a>
      ))}
    </nav>
  )
}
