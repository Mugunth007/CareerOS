// Fails if this branch changes any file `npm run build:artifact` writes, compared with main. Feature branches never
// commit build output; only a release PR (a release/<issue>-<version> branch) does (docs/RELEASING.md, #267).
// For SKILL.md only the capabilities block counts, so hand edits to the rest of the skill stay allowed.
// CI runs it on every branch except main and release/*.
// Usage: node scripts/check-generated.mjs [base]    base defaults to origin/main
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = join(dirname(fileURLToPath(import.meta.url)), '../..')
const base = process.argv[2] ?? 'origin/main'
const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' })

const GENERATED = [
  'release/app.js',
  'release/app.css',
  'release/app.js.sha256',
  'release/release.html',
  'plugin/careeros/app/careeros.html',
  'plugin/careeros/app/app.js',
  'plugin/careeros/app/app.css'
]
const SKILL = 'plugin/careeros/skills/careeros/SKILL.md'

const changed = new Set(git('diff', '--name-only', `${base}...HEAD`).split('\n').filter(Boolean))
const found = GENERATED.filter((f) => changed.has(f))

if (changed.has(SKILL)) {
  const at = (ref) => {
    try {
      return git('show', `${ref}:${SKILL}`)
    } catch {
      return ''
    }
  }
  const block = (text) => text.match(/<!-- capabilities:start -->[\s\S]*?<!-- capabilities:end -->/)?.[0] ?? ''
  const mergeBase = git('merge-base', base, 'HEAD').trim()
  if (block(at(mergeBase)) !== block(at('HEAD'))) found.push(`${SKILL} (the capabilities block)`)
}

if (found.length) {
  console.error(`This branch changes generated files:\n${found.map((f) => `  ${f}`).join('\n')}`)
  console.error('Generated files change only in a release PR. See docs/RELEASING.md.')
  process.exit(1)
}
console.log(`No generated file changed since ${base}.`)
