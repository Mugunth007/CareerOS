import type { ReactNode } from 'react'
import './coach.css'
import './Tag.css'

/**
 * neutral is the default; marker is only for "not confirmed" or "changed"; new is good news; del is removed or a
 * problem; outline marks a must-have; coach is tinted with the coach in scope (coach.css).
 */
export function Tag({
  tone = 'neutral',
  children
}: {
  tone?: 'neutral' | 'marker' | 'new' | 'del' | 'outline' | 'coach'
  children: ReactNode
}) {
  const cls = ['tag', tone !== 'neutral' ? tone : ''].filter(Boolean).join(' ')
  return <span className={cls}>{children}</span>
}
