import type { Runtime } from '../../runtime/types'

/** How the coach answers here: Claude-written replies (2.0b), or the guided engine's set replies. */
export type CoachMode = 'chat' | 'guided'

/**
 * The chat flag (#272). A dev build may also turn it on for a browser test with `window.__CAREEROS_CHAT__ = true`;
 * the release build never does.
 */
export const chatFlag = (): boolean =>
  __CHAT__ || (!__RELEASE__ && (globalThis as { __CAREEROS_CHAT__?: unknown }).__CAREEROS_CHAT__ === true)

/**
 * The mode, chosen once per conversation load (#334): chat only when the flag is on and the runtime reports chat with
 * tools, streaming and Stop on this surface (`chatAvailable`). Otherwise the guided engine.
 */
export async function coachMode(rt: Runtime, flag: boolean = chatFlag()): Promise<CoachMode> {
  if (!flag) return 'guided'
  try {
    return (await rt.ai.chatAvailable()) ? 'chat' : 'guided'
  } catch {
    return 'guided'
  }
}
