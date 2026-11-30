// Fictional test data: scripted chat answers about Jordan Rivera, for the local runtime's `chat` seed. Only tests
// import this file. Each sentence names the records it rests on with `[f:<record id>]`, using the ids in
// resumeFixtures.ts (RESUME_RECORDS). The data is plain JSON, so a browser test can put it in __CAREEROS_SEED__.
import type { ChatTurn } from '../../../runtime/local'

const cited: ChatTurn = [
  { text: 'You led the migration to usage-based pricing [f:rec_ach_pricing]. ' },
  { delayMs: 20 },
  { text: 'It added $2.4M ARR in two quarters with under 1% churn [f:rec_ach_pricing]. ' },
  { text: 'You shipped self-serve dashboards and cut analyst ticket volume by 40% [f:rec_ach_dash]. ' },
  { text: 'You list SQL as a skill [f:rec_skill_sql].' }
]

export const JORDAN_CHAT = {
  /** Every sentence cites records that exist, and every one passes the line checks. */
  cited: [cited],
  /**
   * The middle sentence says "led" where the record only credits a result inside the redesign. No Jordan record says
   * "helped", so this is the nearest inflation of a fact: the record never says Jordan led it.
   */
  inflated: [
    [
      { text: 'You raised trial-to-active conversion from 31% to 37% [f:rec_ach_conv]. ' },
      { text: 'You led the self-serve onboarding redesign [f:rec_ach_conv]. ' },
      { text: 'You list SQL as a skill [f:rec_skill_sql].' }
    ]
  ],
  /** The second sentence cites a record id that is not in the profile. */
  unknownMarker: [
    [
      { text: 'You list SQL as a skill [f:rec_skill_sql]. ' },
      { text: 'You hold two patents in pricing systems [f:rec_ach_patents].' }
    ]
  ],
  /** A tool round over two calls: the first stops for a tool, the second answers with what it returned. */
  toolRound: [
    [{ text: 'Let me look at your roles first. ' }, { toolCall: { name: 'listRecords', input: { kind: 'position' } } }],
    [
      { text: 'You have been a Product Manager, Growth at Northwind Labs [f:rec_pos_growth]. ' },
      { text: 'You led the migration to usage-based pricing [f:rec_ach_pricing].' }
    ]
  ],
  /** The answer hits the length limit mid-sentence. */
  truncated: [
    [{ text: 'You led the migration to usage-based pricing [f:rec_ach_pricing]. It added' }, { truncated: true }]
  ],
  /** Claude is busy: the call fails before any text. */
  rateLimited: [[{ error: 'rate-limited' }]]
} satisfies Record<string, ChatTurn[]>
