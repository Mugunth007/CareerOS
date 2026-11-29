// Fails on a raw colour (hex, rgb(), rgba(), hsl(), hsla(), or a %23-encoded hex in a data URL) in any
// src/**/*.css other than ui/tokens.css. Colours belong in tokens.css; use var(--token) everywhere else.
// It also fails on a dashed border or outline in any colour but --attention-ink: dashed means only
// "a fact that needs your OK" (docs/design/SYSTEM.md, #191).
// Usage: node scripts/check-css.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../src')
const TOKENS = 'ui/tokens.css'

// Colours that no token matches in both themes. Each entry is `file: value`; an entry that no longer matches fails too.
const ALLOWED = new Set([
  'ui/Switch.css: #fff', // the knob stays white in dark mode; --surface and --on-accent do not
  'ui/Switch.css: rgba(0, 0, 0, 0.2)', // the knob's shadow
  'ui/Select.css: %237d849a' // the chevron in an SVG data URL, which cannot read a custom property: the light --control, 3:1 on --surface in both themes
])

const COLOUR = /#[0-9a-f]{3,8}\b|%23[0-9a-f]{6}\b|\b(?:rgba?|hsla?)\([^)]*\)/gi

const files = []
;(function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n)
    if (statSync(p).isDirectory()) walk(p)
    else if (n.endsWith('.css')) files.push(p)
  }
})(SRC)

const problems = []
const used = new Set()
for (const file of files.sort()) {
  const rel = relative(SRC, file)
  if (rel === TOKENS) continue
  const lines = readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
    .split('\n')
  lines.forEach((line, i) => {
    for (const [value] of line.matchAll(COLOUR)) {
      const key = `${rel}: ${value}`
      if (ALLOWED.has(key)) used.add(key)
      else problems.push(`${rel}:${i + 1}: raw colour ${value}; use a token from ${TOKENS}`)
    }
    if (/\bdashed\b/.test(line) && !line.includes('var(--attention-ink)'))
      problems.push(`${rel}:${i + 1}: dashed is only for facts that need the person's OK (var(--attention-ink))`)
  })
}
for (const key of ALLOWED) if (!used.has(key)) problems.push(`allowlist entry no longer matches anything: ${key}`)

for (const p of problems) console.log(p)
console.log(`${problems.length} CSS problem(s)`)
if (problems.length) process.exit(1)
