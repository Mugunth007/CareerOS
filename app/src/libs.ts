// The four heavy libraries, loaded the first time they are needed. They are bundled into app.js, so the
// app loads no code from any other host and the page's SHA-256 pin covers them too (#61).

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

/**
 * pdf.js, with its worker code handed over directly (globalThis.pdfjsWorker) so it runs on the main thread
 * instead of fetching a separate worker script, which a cross-origin page could not start.
 */
export function loadPdfjs(): Promise<Pdfjs> {
  return load('pdf.js', async () => {
    const [pdfjs, worker] = await Promise.all([
      import('pdfjs-dist/build/pdf.mjs'),
      import('pdfjs-dist/build/pdf.worker.mjs')
    ])
    ;(globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = worker
    return pdfjs as Pdfjs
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
