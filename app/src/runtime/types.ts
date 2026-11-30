export type Tier = 'quick' | 'default' | 'complex'
export type AiErrorCode = 'unavailable' | 'declined' | 'rate-limited' | 'too-long' | 'failed' | 'cancelled'

export class AiError extends Error {
  constructor(
    public code: AiErrorCode,
    message?: string
  ) {
    super(message ?? code)
    this.name = 'AiError'
  }
}

/** A tool Claude asked to call. The id is the runtime's own; the platform gives none. */
export interface ToolCall {
  id: string
  name: string
  input: Record<string, unknown>
}

/** One part of a chat turn: text, a tool call Claude made (assistant), or that tool's result (user). */
type ChatPart =
  | { type: 'text'; text: string }
  | ({ type: 'tool_call' } & ToolCall)
  | { type: 'tool_result'; id: string; content: string; isError?: boolean }

export interface ChatMessage {
  role: 'user' | 'assistant'
  /** Plain text, or parts. */
  content: string | ChatPart[]
}

export interface ChatTool {
  name: string
  description: string
  /** JSON Schema for the tool's one object argument. */
  inputSchema: { type: 'object'; properties?: Record<string, unknown>; required?: string[]; [k: string]: unknown }
}

export interface ChatRequest {
  /** Oldest first; starts (after `system`) and ends on a user turn. */
  messages: ChatMessage[]
  /** Standing instructions, sent as a leading user turn (the platform has no system role). */
  system?: string
  tools?: ChatTool[]
  tier?: Tier
  signal?: AbortSignal
  /** Each new piece of the answer, in order. */
  onText?(delta: string): void
}

export interface ChatResult {
  text: string
  toolCalls: ToolCall[]
  /** `end`: done. `tool`: stopped to call `toolCalls`. `truncated`: hit the length limit. `cancelled`: the signal stopped it; `text` is what was written. */
  stop: 'end' | 'tool' | 'truncated' | 'cancelled'
}

export interface Runtime {
  kind: 'artifact' | 'local'
  ai: {
    available(): Promise<boolean>
    maxPromptBytes(): Promise<number>
    json(task: string, prompt: string, opts?: { tier?: Tier; signal?: AbortSignal }): Promise<unknown>
    /** True only where the runtime can take turns, tools and streaming. */
    chatAvailable(): Promise<boolean>
    /** Behind `__CHAT__`; only `ai/` calls it. */
    chat(req: ChatRequest): Promise<ChatResult>
  }
  store: {
    get<T>(col: string, id: string): Promise<T | null>
    put<T>(col: string, id: string, doc: T): Promise<void>
    remove(col: string, id: string): Promise<void>
    list<T>(col: string): Promise<T[]>
  }
  browser: {
    available(): Promise<boolean>
    /** The page's visible text (`get_page_text`). */
    readPage(url: string): Promise<{ url: string; text: string }>
    /** The page's accessibility tree as text (`read_page`), for short fields such as titles and dates. */
    readTree(url: string): Promise<string>
  }
  files: { save(filename: string, data: Blob | string): Promise<boolean> }
  install: { state(): Promise<'available' | 'installed' | 'unavailable'>; request(): Promise<void> }
  openExternal(url: string): void
}
