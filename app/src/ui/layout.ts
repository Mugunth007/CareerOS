import { createContext, useContext, useLayoutEffect, useState, type RefObject } from 'react'

/** The three layouts of docs/design/SYSTEM.md section 5, by the width the shell has. */
export type Layout = 'wide' | 'medium' | 'narrow'

const WIDE = 1200
const MEDIUM = 768

const layoutFor = (width: number): Layout => (width >= WIDE ? 'wide' : width >= MEDIUM ? 'medium' : 'narrow')

/** The shell's layout, for parts that change role with it (the canvas is a column only when wide). */
export const LayoutContext = createContext<Layout | null>(null)
export const useLayout = () => useContext(LayoutContext)

/** Measures an element's width (falling back to the window's) and keeps its layout current. */
export function useMeasuredLayout(ref: RefObject<HTMLElement | null>): Layout {
  const [layout, setLayout] = useState<Layout>(() =>
    layoutFor(typeof window === 'undefined' ? WIDE : window.innerWidth)
  )
  useLayoutEffect(() => {
    const el = ref.current
    const measure = () => setLayout(layoutFor(el?.clientWidth || window.innerWidth))
    measure()
    if (typeof ResizeObserver === 'undefined' || !el) {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return layout
}

/** Lets a rail item tell the shell it was picked, so a drawer rail closes. */
export const RailPickContext = createContext<(() => void) | null>(null)
export const useRailPick = () => useContext(RailPickContext)
