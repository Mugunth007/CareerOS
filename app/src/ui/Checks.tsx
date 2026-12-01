import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import './coach.css'
import './Checks.css'

/*
 * The honesty visual language (docs/design/SYSTEM.md section 8): sentences with the facts they rest on, fact chips,
 * the checked line and the left-out line. Code draws all of them from records; the caller passes every word.
 */

/**
 * One checked sentence. Inline normally; when an ancestor has data-checks="on" it becomes a row with a gutter on
 * the right. The gutter numbers the facts the sentence rests on (see FactNumber), so a reader can look each one up.
 * A general sentence rests on no fact: it is drawn in the general-advice style, never carries a check, and its
 * gutter word is visual only, so a screen reader doesn't hear "general" after every sentence.
 * Sentences in a paragraph are separated by a space drawn in CSS, so callers place them side by side.
 */
export function Sentence({
  children,
  facts,
  gutter,
  general
}: {
  children: ReactNode
  /** Fact chips that follow the text. */
  facts?: ReactNode
  /** The gutter: FactNumber buttons for the facts, or a word such as "general". */
  gutter: ReactNode
  /** The sentence rests on no fact: general advice, not a claim about the person. */
  general?: boolean
}) {
  return (
    <span className={`ui-sentence${general ? ' general' : ''}`}>
      <span className="ui-sentence-text">
        {children}
        {facts && <> {facts}</>}
      </span>
      <span className="ui-sentence-gutter" aria-hidden={general || undefined}>
        {gutter}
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
  spoken,
  saidState,
  describedBy,
  onOpen
}: {
  state: FactState
  /** The short name of the fact, such as "Northwind · Kafka migration". */
  label: ReactNode
  /** The visible state word for unconfirmed and rejected, such as "unconfirmed". Colour never carries it alone. */
  word?: string
  /**
   * An accessible name that replaces the chip's text. Leave it out so the name is the chip's own words (WCAG 2.5.3,
   * label in name): "Fact:", the fact in full (`spoken`), and its state.
   */
  name?: string
  /** The fact in full, said in place of a shortened visible label. */
  spoken?: string
  /** The state as said when it shows no word (a confirmed fact). */
  saidState?: string
  /** The id of the element that says what pressing does, read after the name. */
  describedBy?: string
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      className={`ui-chip ${state}`}
      data-state={state}
      aria-label={name}
      aria-describedby={describedBy}
      onClick={onOpen}
    >
      {state === 'confirmed' && <Check size={12} aria-hidden />}
      {!name && (
        <>
          <span className="sr-only">Fact:</span>{' '}
        </>
      )}
      {!name && spoken ? (
        <>
          <span className="sr-only">{spoken}</span>
          <span className="ui-chip-label" aria-hidden>
            {label}
          </span>
        </>
      ) : (
        <span className="ui-chip-label">{label}</span>
      )}
      {state !== 'confirmed' && word && (
        <>
          {' '}
          <span className="ui-chip-word">· {word}</span>
        </>
      )}
      {!name && saidState && (state === 'confirmed' || !word) && <span className="sr-only">. {saidState}</span>}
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

/**
 * A fact's number in the Show checks gutter, drawn in the fact's real state: confirmed is the coach wash,
 * needs-your-OK is the dashed attention outline, rejected or removed is struck through. Pressing opens the fact.
 * Numbers run 1, 2, 3 within one message, so they can be read aloud and looked up.
 */
export function FactNumber({
  n,
  state,
  name,
  onOpen
}: {
  n: number
  state: FactState
  /** The accessible name: the fact, its state and what pressing does. */
  name: string
  onOpen: () => void
}) {
  return (
    <button type="button" className={`ui-fact-num ${state}`} data-state={state} aria-label={name} onClick={onOpen}>
      {n}
    </button>
  )
}

/**
 * "Checked against 4 of your facts, 1 needs your OK" at the end of a message: opens the list of facts.
 * It carries no check mark: a check means only "you confirmed this", on a chip (#192).
 */
export function CheckedLine({ children, onOpen }: { children: ReactNode; onOpen: () => void }) {
  return (
    <button type="button" className="ui-checked" onClick={onOpen}>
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
