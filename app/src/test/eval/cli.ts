// The owner's eval command (#55), as a function the script calls and the tests call with a fake client.
// It reads no environment and touches no file itself: scripts/eval.mjs gives it those.
import { compare, type Report } from './diff'
import { runEval, type Ask, type EvalRun } from './harness'

export const DEFAULT_MODEL = 'claude-opus-5-5'
export const KNOWN_MODELS = ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5']

export interface Options {
  model: string
  updateBaseline: boolean
  runs: number
  help: boolean
}

export const USAGE = `Usage: npm run eval -- [--model <id>] [--runs <n>] [--update-baseline]

Runs every Claude task in app/src/ai/tasks on fictional fixtures against the real Claude API, puts each answer
through the app's own checks, and compares the result with the saved baseline for that model.

  --model <id>         The model to run (default ${DEFAULT_MODEL}; also ${KNOWN_MODELS.slice(1).join(', ')})
  --runs <n>           How many times to run the fit read for each paired persona (default 1)
  --update-baseline    Save this run as the baseline for the model
  --help               Show this

Needs ANTHROPIC_API_KEY in the environment. Only fictional data is sent. Results are written to
app/eval/results/<model>/ and stay on this machine. See docs/specs/eval.md.`

export const NO_KEY = `ANTHROPIC_API_KEY is not set, so nothing was sent.

The eval calls the real Claude API with your key and costs a little each run (see docs/specs/eval.md).
Run it like this:

  ANTHROPIC_API_KEY=... npm run eval -- --model ${DEFAULT_MODEL}

`

/** Reads the command line. Throws with a message for the person on anything it does not know. */
export function parseArgs(argv: string[]): Options {
  const o: Options = { model: DEFAULT_MODEL, updateBaseline: false, runs: 1, help: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const [flag, inline] =
      a.startsWith('--') && a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, undefined]
    const value = () => {
      const v = inline ?? argv[++i]
      if (v === undefined || v.startsWith('--')) throw new Error(`${flag} needs a value`)
      return v
    }
    if (flag === '--model') o.model = value()
    else if (flag === '--runs') {
      const n = Number(value())
      if (!Number.isInteger(n) || n < 1 || n > 20) throw new Error('--runs must be a whole number from 1 to 20')
      o.runs = n
    } else if (flag === '--update-baseline') o.updateBaseline = true
    else if (flag === '--help' || flag === '-h') o.help = true
    else throw new Error(`unknown option ${a}`)
  }
  if (!/^[a-z0-9][a-z0-9.-]*$/.test(o.model)) throw new Error(`not a model id: ${o.model}`)
  return o
}

export interface Io {
  /** The saved baseline for a model, or null. */
  readBaseline(model: string): EvalRun | null
  writeResults(model: string, run: EvalRun, report: string): void
  writeBaseline(model: string, run: EvalRun): void
  log(text: string): void
}

/** Runs the eval with `ask`, writes the results, compares with the baseline and returns the exit code. */
export async function evalMain(opts: Options, ask: Ask, io: Io): Promise<{ code: number; report: Report }> {
  if (!KNOWN_MODELS.includes(opts.model)) io.log(`Note: ${opts.model} is not one of ${KNOWN_MODELS.join(', ')}.`)
  const run = await runEval(ask, { model: opts.model, runs: opts.runs })
  const report = compare(io.readBaseline(opts.model), run)
  io.writeResults(opts.model, run, report.text)
  io.log(report.text)
  if (opts.updateBaseline) {
    io.writeBaseline(opts.model, run)
    io.log(`\nSaved this run as the baseline for ${opts.model}.`)
    return { code: report.fairness.length ? 1 : 0, report }
  }
  return { code: report.exitCode, report }
}
