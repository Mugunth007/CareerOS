import { useRef, useState } from 'react'
import { Button, TextArea } from '../../ui'
import { NO_LINKS, PASTE_MANY, PASTE_MANY_HINT, READ_ALL, STOP, readDone, readingN } from './copy'

const MAX = 10
/** The links in pasted text, one each, in order, at most ten. */
export const linksOf = (text: string) => [...new Set(text.match(/https?:\/\/[^\s<>"']+/g) ?? [])].slice(0, MAX)

/**
 * Paste many (PRD 6.8): up to ten job links, read one at a time through the same path as one link, with Stop between
 * them. What a link couldn't read says why in the page's own notice.
 */
export function PasteMany({ busy, onLink }: { busy: boolean; onLink: (url: string) => Promise<boolean> }) {
  const [text, setText] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const stop = useRef(false)
  const run = async () => {
    const links = linksOf(text)
    if (!links.length) return setStatus(NO_LINKS)
    stop.current = false
    setRunning(true)
    let ok = 0
    let i = 0
    for (const u of links) {
      if (stop.current) break
      setStatus(readingN(++i, links.length))
      if (await onLink(u)) ok++
    }
    setRunning(false)
    setStatus(readDone(ok, links.length))
    if (ok === links.length) setText('')
  }
  return (
    <div className="stack-tight paste-many">
      <TextArea label={PASTE_MANY} minRows={2} value={text} onChange={setText} hint={PASTE_MANY_HINT} />
      <div className="row-start">
        <Button variant="primary" disabled={busy || running || !text.trim()} onClick={() => void run()}>
          {READ_ALL}
        </Button>
        {running && (
          <Button variant="ghost" onClick={() => (stop.current = true)}>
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
