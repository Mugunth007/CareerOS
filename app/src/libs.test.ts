import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LibraryLoadError, loadDocx, loadMammoth, loadPdfjs, loadPdfLib } from './libs'

const resumePdf = () =>
  new File([new Uint8Array(readFileSync(join(__dirname, '../fixtures/jordan/resume.pdf')))], 'resume.pdf')

type Handler = { initializeFromPort: (port: MessagePort) => void }

/** A stand-in Web Worker: pdf.js's worker code on the other end of a MessageChannel, as a real worker would run it. */
class ChannelWorker {
  static made = 0
  static ended = 0
  constructor(url: string, opts: WorkerOptions) {
    expect(url).toBe('blob:pdf-worker')
    expect(opts.type).toBe('module')
    ChannelWorker.made++
    const { port1, port2 } = new MessageChannel()
    const handler = (globalThis as unknown as { pdfjsWorker: { WorkerMessageHandler: Handler } }).pdfjsWorker
    handler.WorkerMessageHandler.initializeFromPort(port2)
    return Object.assign(port1, {
      terminate: () => {
        ChannelWorker.ended++
        port1.close()
        port2.close()
      }
    })
  }
}

/** A frame that refuses workers: the constructor throws, as it does under a CSP with no blob: worker-src. */
class RefusedWorker {
  static made = 0
  constructor() {
    RefusedWorker.made++
    throw new DOMException('Refused to create a worker', 'SecurityError')
  }
}

/** Fresh copies of libs.ts and extractText.ts, with a Blob URL available and the given Worker. */
async function withWorker(W: unknown) {
  vi.resetModules()
  vi.stubGlobal('Worker', W)
  URL.createObjectURL = vi.fn(() => 'blob:pdf-worker')
  const libs = await import('./libs')
  const { extractText } = await import('./ingest/extractText')
  return { libs, extractText }
}

describe('libs', () => {
  it('loads nothing from another host: no URL in the loader (#61)', () => {
    const src = readFileSync(join(__dirname, 'libs.ts'), 'utf8')
    expect(src).not.toMatch(/https?:\/\//)
  })

  it('loads the bundled packages', async () => {
    expect(typeof (await loadPdfjs()).getDocument).toBe('function')
    expect(typeof (await loadMammoth()).extractRawText).toBe('function')
    expect(typeof (await loadDocx()).Packer).toBe('function')
    expect(typeof (await loadPdfLib()).PDFDocument).toBe('function')
  })

  it('turns a failed import into LibraryLoadError', async () => {
    vi.resetModules()
    vi.doMock('docx', () => {
      throw new TypeError('Failed to fetch dynamically imported module')
    })
    vi.doMock('mammoth', () => {
      throw new TypeError('Failed to fetch dynamically imported module')
    })
    try {
      const fresh = await import('./libs')
      await expect(fresh.loadDocx()).rejects.toBeInstanceOf(fresh.LibraryLoadError)
      await expect(fresh.loadMammoth()).rejects.toMatchObject({ name: 'LibraryLoadError', library: 'mammoth' })
    } finally {
      vi.doUnmock('docx')
      vi.doUnmock('mammoth')
      vi.resetModules()
    }
  })

  it('LibraryLoadError names the library and keeps the cause', () => {
    const cause = new TypeError('Failed to fetch')
    const e = new LibraryLoadError('docx', cause)
    expect(e).toBeInstanceOf(Error)
    expect(e.library).toBe('docx')
    expect(e.cause).toBe(cause)
  })
})

describe('reading a PDF off the main thread (#314)', () => {
  const realCreateObjectURL = URL.createObjectURL
  afterEach(() => {
    vi.unstubAllGlobals()
    URL.createObjectURL = realCreateObjectURL
    vi.resetModules()
  })

  it('bundles the worker code as a string, not as code', () => {
    const src = readFileSync(join(__dirname, 'libs.ts'), 'utf8')
    expect(src).toContain("import('pdfjs-dist/build/pdf.worker.min.mjs?raw')")
    expect(src).not.toMatch(/import\('pdfjs-dist\/build\/pdf\.worker\.(min\.)?mjs'\)/)
  })

  it('parses in a Web Worker made from the bundled code, and ends the worker afterwards', async () => {
    ChannelWorker.made = ChannelWorker.ended = 0
    const { libs, extractText } = await withWorker(ChannelWorker)
    const reader = await libs.loadPdfReader(await libs.loadPdfjs())
    expect(reader.offMainThread).toBe(true)
    reader.close()
    const r = await extractText(resumePdf())
    expect(r.ok && r.text).toContain('Jordan Rivera')
    expect(ChannelWorker.made).toBe(2)
    expect(ChannelWorker.ended).toBe(2)
  })

  it('falls back to the main thread when the frame refuses workers, and stops trying', async () => {
    RefusedWorker.made = 0
    const { libs, extractText } = await withWorker(RefusedWorker)
    const reader = await libs.loadPdfReader(await libs.loadPdfjs())
    expect(reader.offMainThread).toBe(false)
    reader.close()
    const r = await extractText(resumePdf())
    expect(r.ok && r.text).toContain('Jordan Rivera')
    expect(RefusedWorker.made).toBe(1)
  })

  it('falls back to the main thread when the worker fails to start', async () => {
    class FailingWorker extends EventTarget {
      constructor() {
        super()
        setTimeout(() => this.dispatchEvent(new Event('error')), 0)
      }
      terminate() {}
    }
    const { extractText } = await withWorker(FailingWorker)
    const r = await extractText(resumePdf())
    expect(r.ok && r.text).toContain('Jordan Rivera')
  })
})
