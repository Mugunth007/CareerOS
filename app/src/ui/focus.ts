/** Finds an element to focus, or nothing. */
export type FocusTarget = () => HTMLElement | null | undefined

const TRIES = 30
const EVERY_MS = 16

const usable = (el: HTMLElement | null | undefined): el is HTMLElement =>
  !!el && el.isConnected && !(el as HTMLButtonElement).disabled && !el.closest('[aria-hidden="true"], [inert]')

/**
 * Moves focus, once the screen has been drawn again, to the first target that is on the page and can take it.
 * Use it after an action that disables, moves or removes the control that had focus (Move up, Remove, Confirm).
 * It tries for about half a second. It gives up when the person has put focus somewhere else meanwhile.
 * A target that is not a control, such as a heading, is made focusable by script only (tabindex -1).
 */
export function focusSoon(...targets: FocusTarget[]): void {
  const from = document.activeElement
  let tries = 0
  const attempt = () => {
    // The page (or a test's DOM) may be gone by the time the timer fires.
    if (typeof document === 'undefined') return
    const now = document.activeElement
    if (now && now !== from && now !== document.body) return
    const el = targets.map((t) => t()).find(usable)
    if (el) {
      if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.tabIndex = -1
      el.focus()
      return
    }
    if (++tries < TRIES) setTimeout(attempt, EVERY_MS)
  }
  setTimeout(attempt, 0)
}
