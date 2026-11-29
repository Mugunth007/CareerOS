import './coach.css'
import './Avatar.css'

/**
 * A coach's initial in Fraunces on its wash. Decorative by default: the coach's name is written next to it.
 * coach sets the scope (coach.css); without it the avatar takes the coach of its nearest data-coach ancestor.
 */
export function Avatar({
  initial,
  coach,
  size = 'md',
  label
}: {
  initial: string
  coach?: string
  size?: 'sm' | 'md' | 'lg'
  /** Give a label only when no name is shown beside the avatar. */
  label?: string
}) {
  return (
    <span
      className={`ui-avatar ${size}`}
      data-coach={coach}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {initial}
    </span>
  )
}
