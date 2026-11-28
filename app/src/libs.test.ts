import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { LibraryLoadError, loadDocx, loadMammoth, loadPdfjs, loadPdfLib } from './libs'

describe('libs', () => {
  it('loads nothing from another host: no URL in the loader (#61)', () => {
    const src = readFileSync(join(__dirname, 'libs.ts'), 'utf8')
    expect(src).not.toMatch(/https?:\/\//)
  })

  it('loads the bundled packages', async () => {
    expect(typeof (await loadPdfjs()).getDocument).toBe('function')
    expect((globalThis as { pdfjsWorker?: unknown }).pdfjsWorker).toBeTruthy()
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
