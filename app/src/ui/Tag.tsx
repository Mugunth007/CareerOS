import type { ReactNode } from 'react'
import './Tag.css'

/** neutral is the default; marker is only for "not confirmed" or "changed"; new is good news; del is removed or a problem. */
export function Tag({
  tone = 'neutral',
  children
}: {
  tone?: 'neutral' | 'marker' | 'new' | 'del'
  children: ReactNode
}) {
  const cls = ['tag', tone !== 'neutral' ? tone : ''].filter(Boolean).join(' ')
  return <span className={cls}>{children}</span>
}
