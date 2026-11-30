import { useState } from 'react'
import { Button, TextArea } from '../../ui'
import { batchReads } from '../messages'
import { NO_LINKS, PASTE_MANY, PASTE_MANY_HINT, READ_ALL, STOP } from './copy'

const MAX = 10
/** The links in pasted text, one each, in order, at most ten. */
export const linksOf = (text: string) => [...new Set(text.match(/https?:\/\/[^\s<>"']+/g) ?? [])].slice(0, MAX)

/**
 * Paste many (PRD 6.8, #302): up to ten job links, read as one batch run (each posting, the deal-breakers, then each
 * fit), with Stop and a status line naming each step. Before it starts, it says how many reads it makes.
 */
export function PasteMany({
  busy,
  running,
  step,
  onRead,
  onStop
}: {
  busy: boolean
  running: boolean
  /** The run's status line, or how it ended. */
  step: string | null
  /** True when every link was read: the box is cleared. */
  onRead: (urls: string[]) => Promise<boolean>
  onStop: () => void
}) {
  const [text, setText] = useState('')
  const [empty, setEmpty] = useState(false)
  /** The text the last run read: while it is unchanged, the line says how that run ended. */
  const [ran, setRan] = useState<string | null>(null)
  const links = linksOf(text)
  const run = async () => {
    setEmpty(!links.length)
    if (!links.length) return
    const all = await onRead(links)
    const left = all ? '' : text
    setText(left)
    setRan(left)
  }
  const status = running || text === ran ? step : empty ? NO_LINKS : links.length ? batchReads(links.length) : null
  return (
    <div className="stack-tight paste-many">
      <TextArea
        label={PASTE_MANY}
        minRows={2}
        value={text}
        onChange={(v) => {
          setText(v)
          setEmpty(false)
        }}
        hint={PASTE_MANY_HINT}
      />
      <div className="row-start">
        <Button variant="primary" disabled={busy || running || !text.trim()} onClick={() => void run()}>
          {READ_ALL}
        </Button>
        {running && (
          <Button variant="ghost" onClick={onStop}>
            {STOP}
          </Button>
        )}
        <span className="hint" role="status">
          {status}
        </span>
      </div>
    </div>
  )
}
