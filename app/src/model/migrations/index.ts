import type { Repo } from '../repo'
import { SCHEMA_VERSION, type SchemaDoc } from '../types'

/**
 * One change to the data format (docs/specs/model.md, "Schema and migrations"). Steps add and never destroy: a field
 * the previous version reads stays readable for one major version.
 */
export interface Step {
  /** Recorded in meta `schema` once the step has run; never reuse one. */
  id: string
  /** The schema version the data is in once this step, and every step before it with the same `to`, has run. */
  to: number
  /**
   * Pure and idempotent: the new document, or null when nothing changes. It runs over every document of the list
   * collections (see MIGRATED in migrate.ts), in the store and in a backup file's arrays. In a file, `conversations`
   * hold their messages; in the store they are heads, and their messages are pages in `messages`.
   */
  doc?(collection: string, stored: unknown): unknown
  /** Work across documents, and any change to meta documents. Runs after `doc`, on the store or a restored file. */
  after?(repo: Repo): Promise<void>
}

/** Every step, oldest first. The last step's `to` is SCHEMA_VERSION. */
export const STEPS: Step[] = [
  // Schema 2 changes no document: it starts the stored version, so the framework runs once before real steps need it.
  { id: '2-schema', to: 2 }
]

/** The schema document for data that every step has run on. */
export const currentSchema = (history: SchemaDoc['history'] = [], steps: Step[] = STEPS): SchemaDoc => ({
  id: 'schema',
  version: SCHEMA_VERSION,
  steps: steps.map((s) => s.id),
  history
})
