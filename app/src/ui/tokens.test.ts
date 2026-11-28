import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// WCAG 2.2 AA for the colour tokens (#66): text 4.5:1 (1.4.3), control boundaries and focus 3:1 (1.4.11).
const css = readFileSync(join(__dirname, 'tokens.css'), 'utf8')

function block(selector: string): Record<string, string> {
  const start = css.indexOf(selector)
  if (start < 0) throw new Error(`no ${selector} in tokens.css`)
  const open = css.indexOf('{', start)
  const body = css.slice(open + 1, css.indexOf('}', open))
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2].toLowerCase()])
  )
}

const themes = {
  light: block(':root {'),
  dark: block(":root[data-theme='dark'] {"),
  'dark (system)': block(":root:not([data-theme='light']) {")
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const SURFACES = ['paper', 'sheet', 'sunk']
const TEXT = ['ink', 'graphite', 'faint', 'pine', 'marker-ink', 'redline']
/** Text on its own fill: tags (neutral, marker, new, del) and primary buttons. */
const TEXT_ON_FILL: [string, string][] = [
  ['graphite', 'sunk'],
  ['marker-ink', 'marker'],
  ['pine', 'pine-wash'],
  ['redline', 'redline-wash'],
  ['on-pine', 'pine'],
  ['on-pine', 'pine-hover']
]
/** Boundaries that identify a control (inputs, the switch track, the select chevron) and the focus ring. */
const NON_TEXT = ['control', 'pine']

const pairs: [string, string, number][] = [
  ...TEXT.flatMap((fg) => SURFACES.map((bg): [string, string, number] => [fg, bg, 4.5])),
  ...TEXT_ON_FILL.map(([fg, bg]): [string, string, number] => [fg, bg, 4.5]),
  ...NON_TEXT.flatMap((fg) => SURFACES.map((bg): [string, string, number] => [fg, bg, 3]))
]

describe('colour tokens', () => {
  it('the system dark theme and the chosen dark theme are the same', () => {
    expect(themes['dark (system)']).toEqual(themes.dark)
  })

  for (const [name, tokens] of Object.entries(themes)) {
    describe(name, () => {
      it.each(pairs)('--%s on --%s is at least %s:1', (fg, bg, min) => {
        expect(tokens[fg], `--${fg}`).toBeDefined()
        expect(tokens[bg], `--${bg}`).toBeDefined()
        expect(ratio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(min)
      })
    })
  }

  it('the select chevron is the light --control, which passes 3:1 on --sheet in both themes', () => {
    const select = readFileSync(join(__dirname, 'Select.css'), 'utf8')
    const chevron = `#${/stroke='%23([0-9a-f]{6})'/i.exec(select)?.[1]}`
    expect(chevron).toBe(themes.light.control)
    expect(ratio(chevron, themes.light.sheet)).toBeGreaterThanOrEqual(3)
    expect(ratio(chevron, themes.dark.sheet)).toBeGreaterThanOrEqual(3)
  })
})
