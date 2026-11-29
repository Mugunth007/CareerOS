import { createContext, useContext, type ReactNode } from 'react'
import type { Id } from '../model/types'

/**
 * What the shell's side panel (the canvas) can show. A fact is drawn by the shell from the profile; any other panel
 * is drawn by the feature that opens it, with its own title.
 */
export type CanvasPanel = { kind: 'fact'; id: Id } | { kind: 'panel'; title: string; body: ReactNode }

/** Opens and closes the shell's canvas. Closing returns focus to whatever opened it. */
export interface CanvasApi {
  open(panel: CanvasPanel): void
  close(): void
}

export const CanvasContext = createContext<CanvasApi | null>(null)

/** The shell's canvas, or null where there is none (a screen rendered on its own, as in some tests). */
export const useCanvas = (): CanvasApi | null => useContext(CanvasContext)
