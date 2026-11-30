// The workflow contract (decision A1): a fixed flow is a state machine in code, never a plan Claude makes. Each run of
// one keeps a run document (decision A6, model/runs.ts), so a reload continues it. The runner is runner.ts.
import type { Id, Run } from '../model/types'

/** One step as a workflow plans it: its key, unique in the run, and what it works on. */
export interface Step {
  /** What the step works on and what it does, e.g. `<hash>:readJob@1`. A step done under this key never runs again. */
  key: string
  input?: Run['steps'][number]['input']
}

/** What a step has while it runs: the run as last saved, and the conversation it was started from. */
export interface StepContext {
  run: Run
  conversationId?: Id
}

/** A step either made these documents, or waits on the person (a question card, say). */
export type StepResult = { resultIds: Id[] } | { waiting: true }

export interface Workflow<I> {
  /** Saved as the run's `workflow`. */
  id: string
  /** Saved as the run's `version`. A run of another version can't be continued, only started again. */
  version: number
  plan(input: I): Step[]
  /** Throws to fail the step (a `StepFailed` names the code the run keeps). Stops when `signal` aborts. */
  runStep(step: Step, ctx: StepContext, signal: AbortSignal): Promise<StepResult>
}

/** A step failed for this reason, kept on the run as a short code (never words for the person). */
export class StepFailed extends Error {
  constructor(public code: string) {
    super(code)
    this.name = 'StepFailed'
  }
}
