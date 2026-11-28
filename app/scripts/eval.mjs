// The owner's eval (#55): runs each Claude task on fictional fixtures against the real Claude API, puts every answer
// through the app's checks, and compares the result with the saved baseline for the model.
// Usage: npm run eval -- [--model claude-opus-5-5] [--runs 1] [--update-baseline]   (see docs/specs/eval.md)
// Needs ANTHROPIC_API_KEY. Without it, nothing is loaded or sent. Results stay in app/eval/results/ on this machine.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const argv = process.argv.slice(2)

// The TypeScript harness (app/src/test/eval) is loaded through Vite, so it reads the app's own modules as the app does.
async function loadCli() {
  const { runnerImport } = await import('vite')
  const { module } = await runnerImport(join(APP, 'src/test/eval/cli.ts'), {
    root: APP,
    configFile: false,
    logLevel: 'error'
  })
  return module
}

const wantsHelp = argv.includes('--help') || argv.includes('-h')
const key = process.env.ANTHROPIC_API_KEY?.trim()
if (!key && !wantsHelp) {
  const { NO_KEY, USAGE } = await loadCli()
  process.stderr.write(`${NO_KEY}${USAGE}\n`)
  process.exit(2)
}

const cli = await loadCli()
let opts
try {
  opts = cli.parseArgs(argv)
} catch (e) {
  process.stderr.write(`${e.message}\n\n${cli.USAGE}\n`)
  process.exit(2)
}
if (opts.help) {
  console.log(cli.USAGE)
  process.exit(0)
}

const { default: Anthropic } = await import('@anthropic-ai/sdk')
const client = new Anthropic({ apiKey: key })

/** One prompt as one user message, as the app's runtime sends it; the text of the answer comes back. */
async function ask(prompt) {
  const res = await client.messages.create({
    model: opts.model,
    max_tokens: 16000,
    messages: [{ role: 'user', content: prompt }]
  })
  // No fallback model: the eval measures this model, so a decline is a result, not something to route around.
  if (res.stop_reason === 'refusal') throw new Error('declined by the model')
  return res.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')
}

const dirOf = (kind, model) => join(APP, 'eval', kind, model)
const write = (file, text) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}
const json = (v) => `${JSON.stringify(v, null, 2)}\n`

const io = {
  readBaseline(model) {
    const file = join(dirOf('baseline', model), 'baseline.json')
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
  },
  writeResults(model, run, report) {
    write(join(dirOf('results', model), 'results.json'), json(run))
    write(join(dirOf('results', model), 'report.txt'), `${report}\n`)
  },
  writeBaseline(model, run) {
    write(join(dirOf('baseline', model), 'baseline.json'), json(run))
  },
  log: (text) => console.log(text)
}

console.log(`Running the eval on ${opts.model}. Only fictional fixtures are sent.\n`)
const { code } = await cli.evalMain(opts, ask, io)
console.log(`\nResults: ${join('app', 'eval', 'results', opts.model)}/`)
process.exit(code)
