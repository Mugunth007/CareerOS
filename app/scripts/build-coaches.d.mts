// Types for scripts/build-coaches.mjs, which the coach tests import.
export function section(md: string, name: string): string
export const SHARED: string[]
export const CARDS: string[]
export function toolNames(dir?: string): string[]
export function careerCoach(
  coachMd: string,
  recruiterMd: string,
  tools: string[]
): { id: string; role: string; voice: string; rules: string[]; tools: string[]; cards: string[]; hash: string }
export function render(def: unknown): string
