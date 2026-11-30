// Fails if this branch changes any file `npm run build:artifact` writes, compared with main. Feature branches never
// commit build output; only a release PR (a release/<issue>-<version> branch) does (docs/RELEASING.md, #267).
// For SKILL.md only the blocks the build writes count (capabilities, contract), so hand edits to the rest of the skill
// stay allowed. A block main does not have yet may be added once, exactly as the build writes it from its source.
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
// The blocks the build writes into SKILL.md, and the file each one is written from.
const BLOCKS = [
  ['capabilities', 'app/src/runtime/capabilities.json'],
  ['contract', 'app/src/runtime/contract.json']
]

const changed = new Set(git('diff', '--name-only', `${base}...HEAD`).split('\n').filter(Boolean))
const found = GENERATED.filter((f) => changed.has(f))

if (changed.has(SKILL)) {
  const at = (ref, file) => {
    try {
      return git('show', `${ref}:${file}`)
    } catch {
      return ''
    }
  }
  const mergeBase = git('merge-base', base, 'HEAD').trim()
  for (const [name, source] of BLOCKS) {
    const block = (text) => text.match(new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`))?.[0] ?? ''
    const was = block(at(mergeBase, SKILL))
    const now = block(at('HEAD', SKILL))
    if (was === now) continue
    // A block main does not have yet may be added by a feature PR (the one that adds it, #271), but only exactly as the
    // build writes it from its source file. Once it is on main, it changes only in a release PR like the rest.
    const json = at('HEAD', source)
    const built =
      json &&
      `<!-- ${name}:start -->\n\`\`\`json\n${JSON.stringify(JSON.parse(json), null, 2)}\n\`\`\`\n<!-- ${name}:end -->`
    if (!was && now === built) continue
    found.push(`${SKILL} (the ${name} block)`)
  }
}

if (found.length) {
  console.error(`This branch changes generated files:\n${found.map((f) => `  ${f}`).join('\n')}`)
  console.error('Generated files change only in a release PR. See docs/RELEASING.md.')
  process.exit(1)
}
console.log(`No generated file changed since ${base}.`)
