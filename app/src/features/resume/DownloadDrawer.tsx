import { useEffect, useId, useState } from 'react'
import { toDocx } from '../../export/resumeDocx'
import { toPdf } from '../../export/resumePdf'
import { fileNameFor, pageText, type ResumePage } from '../../export/resumeModel'
import { LibraryLoadError } from '../../libs'
import type { Runtime } from '../../runtime/types'
import { Button, Drawer } from '../../ui'
import {
  DOWNLOAD_PDF,
  DOWNLOAD_TITLE,
  DOWNLOAD_WORD,
  NOT_STARTED,
  NO_MAKER,
  NO_PDF_LINE,
  NO_PDF_NAME,
  PARSER_PREVIEW,
  PDF_HINT,
  PARSER_PREVIEW_HINT,
  TWO_PAGES,
  WORD_HINT,
  confirmCount,
  leftOutInDownload,
  savedAs
} from './copy'

/**
 * Word and PDF, from the checked page. Word comes first and is the primary action: it is the accessible format.
 * Says what it knows about the PDF before the person chooses.
 */
export function DownloadDrawer({
  page,
  company,
  needConfirm,
  leftOut = [],
  rt,
  onClose
}: {
  page: ResumePage
  company: string
  needConfirm: number
  /** What the person left off this resume, in words, so they see it once more before the file goes. */
  leftOut?: string[]
  rt: Runtime
  onClose: () => void
}) {
  const [pages, setPages] = useState<number | null>(null)
  const [noPdf, setNoPdf] = useState<null | 'name' | 'resume'>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const wordHint = useId()
  const pdfHint = useId()

  useEffect(() => {
    let alive = true
    void toPdf(page)
      .then((r) => {
        if (!alive) return
        if (r.ok) setPages(r.pages)
        else setNoPdf(r.where)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [page])

  async function save(kind: 'docx' | 'pdf') {
    setBusy(true)
    setMessage(null)
    setSaved(null)
    try {
      const name = fileNameFor(page.name, company, kind)
      let blob: Blob
      if (kind === 'docx') blob = await toDocx(page)
      else {
        const r = await toPdf(page)
        if (!r.ok) {
          setNoPdf(r.where)
          return
        }
        setPages(r.pages)
        blob = r.blob
      }
      if (await rt.files.save(name, blob)) setSaved(name)
      else setMessage(NOT_STARTED)
    } catch (e) {
      setMessage(e instanceof LibraryLoadError ? NO_MAKER : NOT_STARTED)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Drawer title={DOWNLOAD_TITLE} onClose={onClose}>
      <div className="stack-tight">
        {needConfirm > 0 && <p>{confirmCount(needConfirm)}</p>}
        {leftOut.length > 0 && (
          <div className="stack-tight">
            <p>{leftOutInDownload(leftOut.length)}</p>
            <ul className="download-left">
              {leftOut.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        )}
        {noPdf && <p role="alert">{noPdf === 'name' ? NO_PDF_NAME : NO_PDF_LINE}</p>}
        {pages !== null && pages > 2 && <p role="alert">{TWO_PAGES}</p>}
        <div className="download-choice">
          <Button variant="primary" disabled={busy} aria-describedby={wordHint} onClick={() => void save('docx')}>
            {DOWNLOAD_WORD}
          </Button>
          <p className="hint" id={wordHint}>
            {WORD_HINT}
          </p>
        </div>
        <div className="download-choice">
          <Button disabled={busy} aria-describedby={pdfHint} onClick={() => void save('pdf')}>
            {DOWNLOAD_PDF}
          </Button>
          <p className="hint" id={pdfHint}>
            {PDF_HINT}
          </p>
        </div>
        {message && <p role="alert">{message}</p>}
        {saved && (
          <p className="hint" role="status">
            {savedAs(saved)}
          </p>
        )}
        <details className="parser-preview">
          <summary>{PARSER_PREVIEW}</summary>
          <p className="hint">{PARSER_PREVIEW_HINT}</p>
          <pre>{pageText(page)}</pre>
        </details>
      </div>
    </Drawer>
  )
}
