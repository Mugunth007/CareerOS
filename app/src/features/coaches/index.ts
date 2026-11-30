import { CAREER_COACH } from './career'
import { SKILL_COACH } from './skill'

/**
 * The coaches' fixed definitions (#332), by the id the display data in features/chat/coaches.ts uses. The chat feature
 * passes one to the turn builder (ai/context.ts), since ai/ can't import features/.
 */
export const DEFINITIONS = { career: CAREER_COACH, skill: SKILL_COACH } as const
