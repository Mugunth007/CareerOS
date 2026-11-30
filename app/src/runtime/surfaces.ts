// Where Claude-written chat runs, by surface and plan, as the phase 0 report decides (docs/proofs/PHASE-0.md, Summary;
// PRD v2.1 sections 11.3 and 13, #279, #334). A surface marked "guided for good" keeps the guided engine there for
// good. Where a surface is still pending, `runtime.ai.chatAvailable()` decides at load: false keeps the guided engine.
// `surfaces.test.ts` holds these lists to the report.

type Surface = 'desktop-chat' | 'installed' | 'web'
type Plan = 'paid' | 'free'

/** Surfaces and plans the report decides as chat. */
export const CHAT_DECIDED: readonly { surface: Surface; plan: Plan }[] = [{ surface: 'desktop-chat', plan: 'paid' }]

/** Surfaces and plans the report decides as guided for good. None so far. */
export const GUIDED_FOR_GOOD: readonly { surface: Surface; plan: Plan }[] = []
