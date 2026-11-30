// The four heavy libraries, loaded the first time they are needed. They are bundled into app.js, so the
// app loads no code from any other host and the page's SHA-256 pin covers them too (#61). The bundler wraps each one
// so its code runs only on first use, and the pdf.js worker code is bundled as a string and run in a Web Worker (#314).

/** A library could not be loaded. Callers show a plain message instead of crashing. */
export class LibraryLoadError extends Error {
  readonly library: string
  constructor(library: string, cause?: unknown) {
    super(`Could not load ${library}`, { cause })
    this.name = 'LibraryLoadError'
    this.library = library
  }
}

async function load<T>(library: string, get: () => Promise<T>): Promise<T> {
  try {
    return await get()
  } catch (e) {
    throw new LibraryLoadError(library, e)
  }
}

type Pdfjs = typeof import('pdfjs-dist/build/pdf.mjs')
type Mammoth = typeof import('mammoth')
type Docx = typeof import('docx')
type PdfLib = typeof import('pdf-lib')

type PdfWorker = InstanceType<Pdfjs['PDFWorker']>

export function loadPdfjs(): Promise<Pdfjs> {
  return load('pdf.js', async () => (await import('pdfjs-dist/build/pdf.mjs')) as Pdfjs)
}

/** How long a new Web Worker has to say it is ready before pdf.js runs on the main thread instead. */
const WORKER_READY_MS = 10_000

// The pdf.js worker code is bundled into app.js as a string, not as code, so the page does not parse it on first load.
// A Web Worker is made from it through a Blob URL: no other host, and the page's hash pin still covers it (#61).
let workerUrl: Promise<string | null> | null = null
let workersRefused = false

function workerSource(): Promise<string | null> {
  workerUrl ??= import('pdfjs-dist/build/pdf.worker.min.mjs?raw').then((m) => {
    if (typeof URL.createObjectURL !== 'function') return null
    return URL.createObjectURL(new Blob([m.default], { type: 'text/javascript' }))
  })
  return workerUrl
}

/** A Web Worker running pdf.js's worker code, once it says it is ready. Null when the frame refuses workers. */
function startWorker(url: string): Promise<Worker | null> {
  if (workersRefused || typeof Worker !== 'function') return Promise.resolve(null)
  return new Promise((resolve) => {
    let w: Worker
    try {
      w = new Worker(url, { type: 'module', name: 'pdf.js' })
    } catch {
      workersRefused = true
      resolve(null)
      return
    }
    const done = (ready: boolean) => {
      clearTimeout(timer)
      w.removeEventListener('message', onMessage)
      w.removeEventListener('error', onError)
      if (!ready) {
        workersRefused = true
        w.terminate()
      }
      resolve(ready ? w : null)
    }
    const onMessage = (e: MessageEvent) => {
      if ((e.data as { action?: unknown } | null)?.action === 'ready') done(true)
    }
    const onError = () => done(false)
    const timer = setTimeout(() => done(false), WORKER_READY_MS)
    w.addEventListener('message', onMessage)
    w.addEventListener('error', onError)
  })
}

/** pdf.js's worker for one read. `close` ends it; call it when the read is done or stopped. */
export interface PdfReader {
  worker: PdfWorker
  /** True when the PDF is parsed in a Web Worker, false when on the main thread. */
  offMainThread: boolean
  close: () => void
}

/**
 * Starts pdf.js's worker: in a Web Worker when the frame allows one, so a long PDF does not block the page, and
 * otherwise on the main thread (pdf.js's "fake worker"), from the same bundled code.
 */
export function loadPdfReader(pdfjs: Pdfjs): Promise<PdfReader> {
  return load('pdf.js', async () => {
    const url = await workerSource()
    const port = url ? await startWorker(url) : null
    if (port) {
      const worker = pdfjs.PDFWorker.create({ port, verbosity: 0 })
      return {
        worker,
        offMainThread: true,
        close: () => {
          worker.destroy()
          port.terminate()
        }
      }
    }
    const g = globalThis as { pdfjsWorker?: unknown }
    // The worker code sets globalThis.pdfjsWorker when it runs; pdf.js then uses it on the main thread.
    if (!g.pdfjsWorker && url) await import(/* @vite-ignore */ url)
    const worker = new pdfjs.PDFWorker({ verbosity: 0 })
    return { worker, offMainThread: false, close: () => worker.destroy() }
  })
}

export function loadMammoth(): Promise<Mammoth> {
  return load('mammoth', async () => {
    const mod = await import('mammoth')
    return ((mod as unknown as { default?: Mammoth }).default ?? mod) as Mammoth
  })
}

export function loadDocx(): Promise<Docx> {
  return load('docx', () => import('docx'))
}

export function loadPdfLib(): Promise<PdfLib> {
  return load('pdf-lib', () => import('pdf-lib'))
}
