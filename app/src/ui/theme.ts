/**
 * Applies a colour theme as `data-theme` on the root (docs/design/SYSTEM.md §11). "system" removes it, so the theme
 * follows the system's light or dark setting.
 */
export function applyTheme(theme: 'system' | 'light' | 'dark' | undefined): void {
  const root = document.documentElement
  if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme)
  else root.removeAttribute('data-theme')
}
