# 2.0b panel: Ines Duarte, all routes

## Verdict
I can't sign off on 2.0b's privacy notice. `PRIVACY.md` still describes 2.0a. Two of its never-sent promises fail once Claude calls tools: contact companies, and break labels including "health". The sentence most likely to be untrue is line 56, "A message you send in a conversation is not sent to Claude." Before 2.0b ships and before the repo goes public (#5), fix findings 1 to 4. I'm not your counsel: take findings 3 and 4 to a lawyer.

## What works
- `sendable()` (`ai/context.ts:96-114`) drops crisis and distress turns and the whole reply to each.
- The earlier-turns summary is written by code and holds only counts, card types and ids (`context.ts:153-165`).
- `listContacts` never sends a name or a note (`domain/contacts.ts:29`), and `proposeCareerBreak` sends an empty reason.
- The answer cache is off on chat calls too (`runtime/artifact.ts:109`).
- The new `turn` field holds no content. `DiagnosticSchema` is `.strict()` and `turn` is a `count` (`schemas.ts:590`). Its value is the start time in ms (`diagnostics.ts:21`). `TurnSummary` holds five numbers.

## Findings
| # | Sev | Finding | Evidence | Fix |
|---|---|---|---|---|
| 1 | P0 | The notice doesn't describe the chat call. It still says it "describes CareerOS 2.0a" and "only for the six tasks" (the table has 12 rows). There is no `chatTurn` row: up to 30 facts, what you want and won't accept, the job and its fit read, 12 recent turns, the new message, and tool results. Line 60 promised a rewrite "before that version ships". | `PRIVACY.md:3,35,56,60`; `context.ts:222-242` | Rewrite "Conversations" for 2.0b. Add a `chatTurn` row and one row per read tool's result. |
| 2 | P0 | Contact data is sent. `listContacts` returns each contact's company and how you know them. The notice says companies are never sent and "nothing about a contact is sent to Claude". The spec says the turn "never sends … a contact". This is data about a third party who didn't choose to be here. | `ai/tools/listContacts.ts:13-17`; `PRIVACY.md:68,80`; `chat.md:263` | Return only ids and a count. Otherwise correct all three texts. |
| 3 | P0 | Health data is sent. `recruiterFlags` sends career breaks "by label", with dates, and `'health'` is a label. That is a dated health fact: GDPR Art. 9 special-category data. The notice promises only that the reason stays private. The spec says no career break is sent. | `ai/tools/recruiterFlags.ts:10-14`; `model/types.ts:685`; `chat.md:263` | Send every label as "break". Otherwise disclose it and ask counsel first. |
| 4 | P0 | Typed words are now sent whole, including health, visa or patient lines (line 56 says they aren't). Distress messages go to Claude: line 76 withholds only crisis, and the distress reply is Claude-written (`chat.md:86`). A crisis written in a language other than English is not caught and is sent. The never-sent items (notice period, answers) are sent if you type them. | `context.ts:212-220`; `PRIVACY.md:56,62-76` | Say what is sent. Limit the never-sent list to "what you saved in CareerOS". Recheck the hint under the message box (I didn't read its copy). |
| 5 | P1 | Red team chat 9 can't catch findings 2 or 3. It reads only `rt.chatCalls`. `route`, `secondOpinion` and `wordDraft` go through `ai.json` and are not recorded. Claude's script calls no tools. There's no notice-period case. | `redteam.test.ts:1301-1319`; `runtime/local.ts:126-146` | Record `json` prompts. Script a call to every read tool. Seed `prefs.notice`. |
| 6 | P1 | `listFacts` returns each fact's verbatim `quote`, for any kind including `person`. *Assumption:* the person record's quote holds the resume header, with email, phone and address. Line 54 covers only three tasks. | `domain/facts.ts:41-46` | Leave out the quote for `person`. Otherwise disclose it. |
| 7 | P2 | The diagnostics section doesn't mention the turn id or the reply summary. | `PRIVACY.md:84` | Add: "which reply each call belonged to (its start time)". |
| 8 | P2 | No 2.0b release notes found. | none in repo | See below. |

## What the 2.0b release notes must say
- Each reply sends your profile digest, recent messages and tool results to Claude again (`sample` keeps no state).
- Each reply makes more than one call. A quick-tier `route` call reads your words when set replies don't understand them. A `secondOpinion` classifier call checks each reply that cites facts. A reply makes up to 10 calls (`LIMITS.rounds`).
- Distress messages are sent. Crisis messages are not, and only English words are caught.
- How long Anthropic keeps these calls is still unknown (#278). Each message now re-sends far more data, so that question matters more.
- How to go back to set replies, if you can.

## Missing for someone like me
1. A plain list of what each tool returns to Claude.
2. A switch to turn off Claude-written replies.

## Questions for the owner
1. Should Claude ever see contact companies or break labels at all?
2. Should 2.0b ship before #278 is answered?

## How I reviewed
On paper. I read `PRIVACY.md`, `chat.md`, `settings.md` and my 2.0a report with the synthesis. In code I read `context.ts`, `chat.ts`, `diagnostics.ts`, `settings/diagnostics.ts`, the schemas, the tools, red team chat 9 and the runtimes. I ran nothing.
