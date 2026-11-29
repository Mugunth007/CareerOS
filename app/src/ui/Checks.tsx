import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import './coach.css'
import './Checks.css'

/*
 * The honesty visual language (docs/design/SYSTEM.md section 8): sentences with the facts they rest on, fact chips,
 * the checked line and the left-out line. Code draws all of them from records; the caller passes every word.
 */

/**
 * One checked sentence. Inline normally; when an ancestor has data-checks="on" it becomes a row with a mono
 * gutter on the right naming the facts it rests on (or "general"). Sentences in a paragraph are separated by a
 * space drawn in CSS, so callers place them side by side.
 */
export function Sentence({
  children,
  facts,
  gutter,
  checked
}: {
  children: ReactNode
  /** Fact chips that follow the text. */
  facts?: ReactNode
  /** What the gutter says: the fact IDs, or a word such as "general". */
  gutter: ReactNode
  /** Shows a check in the gutter: the sentence passed the check against the facts named there. */
  checked?: boolean
}) {
  return (
    <span className="ui-sentence">
      <span className="ui-sentence-text">
        {children}
        {facts && <> {facts}</>}
      </span>
      <span className="ui-sentence-gutter">
        {checked && <Check size={12} aria-hidden />}
        <span>{gutter}</span>
      </span>
    </span>
  )
}

export type FactState = 'confirmed' | 'unconfirmed' | 'rejected'

/**
 * A fact a sentence rests on, as a pill button that opens the fact. Confirmed is the coach wash with a check;
 * unconfirmed is a dashed attention outline plus a visible word; rejected is struck through plus a word.
 */
export function FactChip({
  state,
  label,
  word,
  name,
  onOpen
}: {
  state: FactState
  /** The short name of the fact, such as "Northwind · Kafka migration". */
  label: ReactNode
  /** The visible state word for unconfirmed and rejected, such as "unconfirmed". Colour never carries it alone. */
  word?: string
  /** The accessible name: the fact, its state and what pressing does. */
  name: string
  onOpen: () => void
}) {
  return (
    <button type="button" className={`ui-chip ${state}`} data-state={state} aria-label={name} onClick={onOpen}>
      {state === 'confirmed' && <Check size={12} aria-hidden />}
      <span className="ui-chip-label">{label}</span>
      {state !== 'confirmed' && word && <span className="ui-chip-word">· {word}</span>}
    </button>
  )
}

/**
 * A fact's state as a label, not a button: confirmed is the coach colour with a check; unconfirmed is a dashed
 * attention outline. The caller passes the word, so colour never carries the state alone.
 */
export function FactStatus({ state, children }: { state: 'confirmed' | 'unconfirmed'; children: ReactNode }) {
  return (
    <span className={`ui-fact-status ${state}`} data-state={state}>
      {state === 'confirmed' && <Check size={12} aria-hidden />}
      {children}
    </span>
  )
}

/** "Checked against N of your facts" at the end of a message: opens the list of facts. */
export function CheckedLine({ children, onOpen }: { children: ReactNode; onOpen: () => void }) {
  return (
    <button type="button" className="ui-checked" onClick={onOpen}>
      <Check size={14} aria-hidden />
      <span>{children}</span>
    </button>
  )
}

/** A sentence was left out because it failed the check. Expands to the rule that failed, never the sentence. */
export function LeftOutLine({ summary, children }: { summary: ReactNode; children: ReactNode }) {
  return (
    <details className="ui-left-out">
      <summary>{summary}</summary>
      <div className="ui-left-out-body">{children}</div>
    </details>
  )
}
