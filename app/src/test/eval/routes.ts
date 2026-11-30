// The router's eval cases (#333, #346): 20 fixed phrasings, each with the action it should map to, so a change to the
// router's tier is measured (docs/specs/eval.md, "Changing a tier").
import { route } from '../../ai/tasks/route'
import { REPLY_WORDS } from '../../features/chat/copy'
import type { ReplyId } from '../../model/types'
import { parseAnswer, type Ask } from './harness'

/** The actions offered in a topic conversation with no jobs yet, as the router sees them. */
const OFFERED: ReplyId[] = [
  'add-resume',
  'look-at-job',
  'what-can-you-do',
  'learn-first',
  'skill-map',
  'shortlist',
  'roles-fit',
  'see-flags',
  'draft-note',
  'open-profile',
  'open-jobs',
  'add-break',
  'add-credential'
]

export const ROUTE_CASES: { words: string; want: ReplyId | 'none' }[] = [
  { words: 'can you read this job for me', want: 'look-at-job' },
  { words: 'I found a posting I want you to look at', want: 'look-at-job' },
  { words: 'here is my cv, can you take it', want: 'add-resume' },
  { words: 'I want to upload my resume', want: 'add-resume' },
  { words: 'what are you able to help with?', want: 'what-can-you-do' },
  { words: 'what can this thing do', want: 'what-can-you-do' },
  { words: 'what should I learn next', want: 'learn-first' },
  { words: 'which course would help me most', want: 'learn-first' },
  { words: 'which skills do these jobs want', want: 'skill-map' },
  { words: 'which jobs should I go for this week', want: 'shortlist' },
  { words: 'help me pick three jobs to focus on', want: 'shortlist' },
  { words: 'what kind of roles would suit me', want: 'roles-fit' },
  { words: 'will a recruiter ask about my gap', want: 'see-flags' },
  { words: 'help me ask a friend if they know anyone there', want: 'draft-note' },
  { words: 'show me my profile', want: 'open-profile' },
  { words: 'take me to my saved jobs', want: 'open-jobs' },
  { words: 'I took two years off to look after my mum', want: 'add-break' },
  { words: 'I have a nursing licence I want to add', want: 'add-credential' },
  { words: 'what is the weather like in Chicago', want: 'none' },
  { words: 'tell me a joke', want: 'none' }
]

export interface RouteResult {
  words: string
  want: string
  got: string
}

/** Runs each phrasing once through the router's real prompt and check. */
export async function runRoutes(ask: Ask): Promise<RouteResult[]> {
  const offered = OFFERED.map((id) => ({ id, words: REPLY_WORDS[id] }))
  const out: RouteResult[] = []
  for (const c of ROUTE_CASES) {
    let got = 'error'
    try {
      const raw = parseAnswer(
        await ask(route.prompt({ words: c.words, offered }), { task: route.name, tier: route.tier })
      )
      const parsed = route.schema.safeParse(raw)
      if (parsed.success) got = route.check!(parsed.data, { words: c.words, offered }).action
    } catch {
      /* counted as an error */
    }
    out.push({ words: c.words, want: c.want, got })
  }
  return out
}
