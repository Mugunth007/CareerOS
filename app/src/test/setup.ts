// Runs before every unit test file.
// Node has no Blob URL Web Worker, so pdf.js reads on the main thread there. In the app, the main-thread path runs the
// bundled worker code from its Blob URL (libs.ts); Node cannot import a Blob URL, so tests load the worker module here,
// which sets globalThis.pdfjsWorker the same way.
import 'pdfjs-dist/build/pdf.worker.mjs'
