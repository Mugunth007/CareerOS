declare const __APP_VERSION__: string
/** True only in the release build (npm run build:artifact): no local stand-in runtime, no test seed, no gallery. */
declare const __RELEASE__: boolean
/** Claude-written chat (runtime.ai.chat, #272). False in every build for now; callers check it before calling chat. */
declare const __CHAT__: boolean

// pdf.js ships types only for its package root; the build files share the same API.
declare module 'pdfjs-dist/build/pdf.mjs' {
  export * from 'pdfjs-dist'
}
declare module 'pdfjs-dist/build/pdf.worker.mjs'

interface Window {
  /** Answers for the local runtime, set before the app starts by the browser tests. Ignored in the Claude app. */
  __CAREEROS_SEED__?: unknown
}
