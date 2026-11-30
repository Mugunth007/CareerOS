import { describe, expect, it } from 'vitest'
import type { ChatTurn } from '../../runtime/local'
import type { ChatMessage, ChatRequest } from '../../runtime/types'
import { fakeRuntime } from '../builders'

// Phase 0 (#276, step 4): Claude calls per turn and tools per call for the conversation in PRD 2.1 appendix B.1,
// played with the scripted chat (#273) about Jordan Rivera. There is no chat loop yet, so `converse` below is the
// smallest loop the PRD allows: each call offers the conversation's tools, a call that stops for tools gets their
// results and the next call goes on, and section 10's caps hold (16 tools a call, 8 tool calls a message, 2 calls of
// each generating tool). The counts come from `chatCalls`, one entry for each `runtime.ai.chat` call.

/** The tools for a job-search conversation, from PRD section 10: 16, the most a call may offer. */
const TOOLS = [
  'profileStatus',
  'listFacts',
  'skillMap',
  'gapsAcrossJobs',
  'listJobs',
  'getJob',
  'getFitRead',
  'explainLine',
  'listContacts',
  'readResume',
  'readLink',
  'readPosting',
  'assessFit',
  'draftMessage',
  'proposeFact',
  'savePlan'
].map((name) => ({ name, description: `CareerOS tool ${name}`, inputSchema: { type: 'object' as const } }))
const GENERATING = new Set(['readResume', 'readLink', 'readPosting', 'assessFit', 'draftMessage'])
const CAPS = { tools: 16, toolCallsPerMessage: 8, callsPerGeneratingTool: 2 }

const tool = (name: string, input: Record<string, unknown> = {}) => ({ toolCall: { name, input } })

/** Appendix B.1, turn by turn: what the person does, and the calls Claude makes to answer it. */
const B1: { say: string; calls: ChatTurn[] }[] = [
  {
    say: '(drops resume.pdf)',
    calls: [
      [tool('readResume', { sourceId: 'src_resume' })],
      [
        { text: 'I found facts in your resume. You can confirm them now or later. ' },
        { text: 'Got a job you are looking at? Paste the link or the text.' }
      ]
    ]
  },
  {
    // The PRD shows this as a question with two buttons. Code could ask it without Claude; it is counted as a call.
    say: 'https://jobs.example.com/acme/senior-pm-payments',
    calls: [[{ text: 'Want me to read this as a job?' }]]
  },
  {
    say: 'Read this job',
    calls: [
      [tool('readLink', { url: 'https://jobs.example.com/acme/senior-pm-payments' })],
      [tool('assessFit', { targetId: 'tgt_acme' })],
      [
        { text: 'Their main ask is payments or billing software. ' },
        { text: 'You led the migration to usage-based pricing [f:rec_ach_pricing].' }
      ]
    ]
  },
  {
    say: 'What was left out?',
    calls: [
      [tool('explainLine', { messageId: 'msg_fit' })],
      [{ text: 'One sentence gave a number that no record has. If you know it, tell me and I will add it as a fact.' }]
    ]
  },
  {
    say: 'I don’t know anyone at Acme.',
    calls: [
      [tool('listContacts', { company: 'Acme' })],
      [{ text: 'Who from your old teams or school might know someone there? I can draft a short note.' }]
    ]
  },
  {
    say: 'What should I learn first?',
    calls: [
      [tool('gapsAcrossJobs'), tool('listFacts', { kind: 'skill' })],
      [
        { text: 'You list SQL as a skill [f:rec_skill_sql], so start by describing that in your own words. ' },
        { text: 'A short hands-on project can cover the rest.' }
      ]
    ]
  }
]

/** One message from the person: calls Claude until it answers, running each round of tool calls in between. */
async function converse(rt: ReturnType<typeof fakeRuntime>, messages: ChatMessage[], say: string) {
  messages.push({ role: 'user', content: say })
  const used = new Map<string, number>()
  let toolCalls = 0
  for (;;) {
    const req: ChatRequest = { messages: [...messages], tools: TOOLS, tier: 'default' }
    const res = await rt.ai.chat(req)
    if (res.stop !== 'tool') {
      messages.push({ role: 'assistant', content: res.text })
      return { toolCalls, used }
    }
    toolCalls += res.toolCalls.length
    for (const c of res.toolCalls) used.set(c.name, (used.get(c.name) ?? 0) + 1)
    messages.push({
      role: 'assistant',
      content: [
        ...(res.text ? [{ type: 'text' as const, text: res.text }] : []),
        ...res.toolCalls.map((c) => ({ type: 'tool_call' as const, ...c }))
      ]
    })
    messages.push({
      role: 'user',
      content: res.toolCalls.map((c) => ({ type: 'tool_result' as const, id: c.id, content: '{}' }))
    })
  }
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

describe('Claude calls per turn and tools per call (#276)', () => {
  it('plays appendix B.1 within the caps, with a median of 3 or fewer calls a turn', async () => {
    const rt = fakeRuntime({ chat: B1.flatMap((t) => t.calls) })
    const messages: ChatMessage[] = []
    const perTurn: number[] = []
    for (const t of B1) {
      const before = rt.chatCalls.length
      const { toolCalls, used } = await converse(rt, messages, t.say)
      perTurn.push(rt.chatCalls.length - before)
      expect(rt.chatCalls.length - before).toBe(t.calls.length)
      expect(toolCalls).toBeLessThanOrEqual(CAPS.toolCallsPerMessage)
      for (const [name, n] of used) if (GENERATING.has(name)) expect(n).toBeLessThanOrEqual(CAPS.callsPerGeneratingTool)
    }
    const toolsPerCall = rt.chatCalls.map((c) => c.tools.length)
    expect(Math.max(...toolsPerCall)).toBeLessThanOrEqual(CAPS.tools)
    expect(median(perTurn)).toBeLessThanOrEqual(3)
    console.log(
      `CALLS-PER-TURN #276: appendix B.1, ${B1.length} turns, ${rt.chatCalls.length} calls: ` +
        `calls a turn ${perTurn.join(', ')} (median ${median(perTurn)}, most ${Math.max(...perTurn)}); ` +
        `tools a call ${Math.min(...toolsPerCall)} to ${Math.max(...toolsPerCall)} (cap ${CAPS.tools}); ` +
        `tool calls a turn at most ${Math.max(...B1.map((t) => t.calls.flat().filter((s) => 'toolCall' in s).length))} ` +
        `(cap ${CAPS.toolCallsPerMessage})`
    )
  })
})
