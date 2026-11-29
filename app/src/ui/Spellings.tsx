import { useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'
import { Field } from './Field'
import './Spellings.css'

/**
 * Name aliases (PRD 6.5): the other ways the person writes one name, each removable, and a box to add one. Pressing
 * Enter in the box adds it. `onAdd` resolves to null when the spelling was kept, otherwise why not, shown under the box.
 */
export function Spellings({
  title,
  items,
  hint,
  fieldLabel,
  addLabel,
  removeLabel,
  onAdd,
  onRemove,
  children
}: {
  title: string
  items: string[]
  hint: ReactNode
  fieldLabel: string
  addLabel: string
  removeLabel: (item: string) => string
  onAdd: (text: string) => Promise<string | null> | string | null
  onRemove: (item: string) => void
  /** Shown under the box, for example a Done button. */
  children?: ReactNode
}) {
  const [text, setText] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const add = async () => {
    if (!text.trim()) return
    const why = await onAdd(text)
    setProblem(why)
    if (!why) setText('')
  }
  return (
    <div className="spellings" role="group" aria-label={title}>
      {items.length > 0 && (
        <ul className="spellings-list">
          {items.map((s) => (
            <li key={s} className="spelling">
              <span>{s}</span>
              <button type="button" className="spelling-remove" onClick={() => onRemove(s)} aria-label={removeLabel(s)}>
                <X size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div
        className="spellings-add"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
            e.preventDefault()
            void add()
          }
        }}
      >
        <Field label={fieldLabel} value={text} onChange={setText} hint={problem ?? hint} />
        <Button onClick={() => void add()} disabled={!text.trim()}>
          {addLabel}
        </Button>
      </div>
      {problem && (
        <span className="sr-only" role="alert">
          {problem}
        </span>
      )}
      {children}
    </div>
  )
}
