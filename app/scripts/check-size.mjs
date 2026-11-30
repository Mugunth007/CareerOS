// Fails if release/app.js or release/app.css is bigger than its byte limit in app/size-budget.json (#268).
// Run it after `npm run build:artifact`. It prints the raw and gzip size of each file.
// Raising a budget needs a reason in the PR (docs/RELEASING.md).
// Usage: npm run size
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const FILES = ['app.js', 'app.css']

// Compares each file's size in bytes with its budget. Returns one line per file and the problems found.
// A file with no budget entry is a problem too, so a new file cannot go unchecked.
export function compare(sizes, budget) {
  const lines = []
  const problems = []
  for (const [file, { raw, gzip }] of Object.entries(sizes)) {
    const limit = budget[file]
    lines.push(`${file}: ${raw} bytes (${gzip} gzip), budget ${limit ?? 'none'}`)
    if (typeof limit !== 'number') {
      problems.push(`${file} has no budget. Add one to app/size-budget.json.`)
    } else if (raw > limit) {
      problems.push(
        `${file} is ${raw} bytes, over its budget of ${limit}. Load the new code only when it is needed, or raise the budget in app/size-budget.json in this PR and say why.`
      )
    }
  }
  return { lines, problems }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = join(dirname(fileURLToPath(import.meta.url)), '..')
  const release = join(app, '..', 'release')
  const budget = JSON.parse(readFileSync(join(app, 'size-budget.json'), 'utf8'))
  const sizes = {}
  for (const file of FILES) {
    const bytes = readFileSync(join(release, file))
    sizes[file] = { raw: bytes.length, gzip: gzipSync(bytes).length }
  }
  const { lines, problems } = compare(sizes, budget)
  for (const line of lines) console.log(line)
  for (const problem of problems) console.error(problem)
  process.exit(problems.length ? 1 : 0)
}
