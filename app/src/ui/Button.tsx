import type { ButtonHTMLAttributes, Ref } from 'react'
import './coach.css'
import './Button.css'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger'
  /** lg is 44px, for the main action on a screen; sm is 32px, for inline row actions only. */
  size?: 'lg' | 'sm'
  /** React 19 passes a ref to a function component as a prop. */
  ref?: Ref<HTMLButtonElement>
}

export function Button({ variant, size, className = '', type = 'button', ...rest }: ButtonProps) {
  const cls = ['btn', variant, size, className].filter(Boolean).join(' ')
  return <button type={type} className={cls} {...rest} />
}

export function IconButton({
  className = '',
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { 'aria-label': string }) {
  return <button type={type} className={`icon-btn ${className}`.trim()} {...rest} />
}
