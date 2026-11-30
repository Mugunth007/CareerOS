# Phase 0 report: runtime spike

Issue: #279. Milestone M2. Written 2026-11-29.

Phase 0 asks one question: can Claude-written chat work on each surface? This report gathers the results from #274 to #278. The raw results are in [RESULTS.md](RESULTS.md). This report adds no new numbers.

**Status: not decided.** The runs on real accounts are still pending with the owner. The parts that run without Claude are done and pass. No surface has a decision yet.

## Summary

| Surface | Decision | Reason |
|---|---|---|
| A chat in the Claude desktop app (desktop chat) | pending owner run | The probe's chat runs (#275) and the first-sentence timing (#276) are not done yet. |
| The installed window | pending owner run | Same as above. |
| The web (claude.ai in a browser) | pending owner run | Same as above. |

The rule that decides each surface once the results are in:

- **Chat** if messages, tools, streaming and Stop all work on that surface, and the first checked sentence is on screen in about 4 seconds or less.
- **Guided for good** otherwise. The guided engine stays on that surface.

The owner approves each decision in the PR that fills it in. Chat work (milestone M6) starts only on a surface marked chat.

## Exit gate

One row for each item in PRD 2.1 section 13.

| Item | Target | Measured | Result | Raw result |
|---|---|---|---|---|
| Tools per call, chosen by conversation type | at most 16 | 16 on all 12 calls of the scripted job-search conversation | pass (scripted). The real 16-tool round is pending owner run. | [M4](RESULTS.md#m4-calls-a-turn-and-tools-a-call), [M4b](RESULTS.md#m4b-a-real-tool-round-pending-owner-run) |
| First checked sentence on screen | about 4 s | The sentence check takes about 0.03 ms a sentence locally (mean 0.026 ms local, p95 0.166 ms in CI). The time to the first sentence on each surface is not measured yet. | pending owner run | [M3](RESULTS.md#m3-first-checked-sentence-pending-owner-run), [M3a](RESULTS.md#m3a-sentence-check-time) |
| Claude calls per turn | median 3 or fewer | median 2 (per turn 2, 1, 3, 2, 2, 2; most 3) | pass (scripted) | [M4](RESULTS.md#m4-calls-a-turn-and-tools-a-call) |
| Job reads a free plan allows | count them | not measured yet | pending owner run | [M2](RESULTS.md#m2-free-plan-job-reads-pending-owner-run) |
| Time target: resume to Facts found | under 2 minutes, free plan | not measured yet | pending owner run | [M1](RESULTS.md#m1-time-targets-pending-owner-run) |
| Time target: one job to its fit read | under 30 seconds, free plan | not measured yet | pending owner run | [M1](RESULTS.md#m1-time-targets-pending-owner-run) |
| Where chat and link reading work | a table | Link reading is known on the owner's account only (see Surfaces). Chat is not run anywhere yet. | pending owner run | [Chat by surface](RESULTS.md#chat-tools-streaming-and-stop-by-surface-275), [Decision table](RESULTS.md#decision-table) |
| Declared capabilities | a list | listed below | pass. Whether to drop any waits for the surface runs. | [Declared capabilities](#declared-capabilities) |
| Screen reader inside the artifact frame | works on each surface | not run yet | pending owner run | [Screen reader in the frame](RESULTS.md#screen-reader-in-the-frame), [SCREEN-READER.md](SCREEN-READER.md) |
| How Claude keeps `sample` calls | known | Not settled. No public page covers `sample` calls. The 5-minute cache is confirmed, and CareerOS turns it off. | pending owner (questions to Anthropic) | [How Claude keeps sample calls](RESULTS.md#how-claude-keeps-sample-calls) |

"Scripted" means the local runtime in vitest, with no Claude. Prompt bytes were measured too, though they are not a gate: readResume 3,770, readPosting 3,255 and assessFit 4,129 bytes ([M5](RESULTS.md#m5-prompt-bytes-a-call)).

## Surfaces

What each surface can do, by plan. "Not run" means no result yet. The probe runs for chat are runs 5 to 10 in [RESULTS.md](RESULTS.md#chat-tools-streaming-and-stop-by-surface-275).

| Capability | Desktop chat, paid | Desktop chat, free | Installed window, paid | Installed window, free | Web, paid | Web, free |
|---|---|---|---|---|---|---|
| Messages (a conversation of turns) | not run | not run | not run | not run | not run | not run |
| Tools | not run | not run | not run | not run | not run | not run |
| Streaming | not run | not run | not run | not run | not run | not run |
| Stop | not run | not run | not run | not run | not run | not run |
| Link reading | works on the owner's account ([run 2](RESULTS.md#run-2-owner-account-inside-the-claude-desktop-app-2026-11-27), [run 3](RESULTS.md#run-3-browser-reads-inside-the-claude-desktop-app-2026-11-27)); Workday gave no result | not run | does not work: `server_not_connected` on the owner's account ([run 1](RESULTS.md#run-1-owner-account-installed-app-window-2026-11-27)) | not run | not run | not run |

For context, a single `sample` call (no chat) works on the owner's account in desktop chat and the installed window (runs 1 and 2), and on a free account in desktop chat ([run 4](RESULTS.md#run-4-second-account-free-plan-claude-desktop-app-2026-11-27)). Run 1 reported "up to 16 tools" from `limits()`.

## Assumptions

Blueprint section 12, V1 to V6. The "if it's wrong" column is the blueprint's.

| # | Assumption | Result | If it's wrong |
|---|---|---|---|
| V1 | `sample` supports tools, streaming and Stop on all three surfaces | pending owner run (#275). The adapter for it is built behind the `__CHAT__` flag (#272). | That surface stays on the guided engine. |
| V2 | A free plan allows a resume read, about 10 job reads and a few chat turns in a day | pending owner run (#276, M2). A resume read and 10 job reads are 21 calls. | Tighter budgets, or guided only on free plans. |
| V3 | The claim check passes at least 99% of true sentences | Not part of the phase 0 runs. It needs the chat eval (#346). The scripted fixtures show the check drops an inflated sentence and keeps cited ones (#274). | More marker prompting, more aliases, or more text kept as code templates. |
| V4 | The first checked sentence shows in about 4 seconds, with the classifier added | pending owner run (#276, M3). The check itself takes about 0.03 ms a sentence locally. The classifier (#329) is not built, so its time is not measured. | The classifier moves later, or runs on a sample of messages. |
| V5 | A median of 3 or fewer Claude calls per turn | pass, scripted: median 2. | Fewer tools per call, more code tools. |
| V6 | How Claude keeps `sample` calls matches what PRIVACY.md will say | Not settled (#278). Seven questions wait for Anthropic. | Rewrite the privacy promise before 2.0a. |

## Declared capabilities

From `app/src/runtime/capabilities.json`, copied into `plugin/careeros/skills/careeros/SKILL.md`:

- `sample`
- `db`
- `user`
- `desktop`
- `downloads`
- `mcp`: the browser server `host:claude_browser`, with the tools `navigate`, `get_page_text` and `read_page`

None to drop so far. The browser read does not work in the installed window, but it degrades to pasted text there, so it stays. The surface runs may change this.

## Open questions

| Question | Who settles it |
|---|---|
| How Claude keeps `sample` calls: storage, retention, training, deletion and plan rules. Seven questions are in [RESULTS.md](RESULTS.md#questions-for-the-owner-to-ask-anthropic). | The owner, by asking Anthropic (#278). |
| If chat works on a paid plan but not on a free one on the same surface, is that surface chat or guided? The rule above does not say. | The owner, when the results are in. |
| The probe's first-sentence time is a lower bound. The app's real chat call sends more (instructions, tools, the conversation so far), and the classifier is not added yet. | Re-checked in 2.0b by #349. |
| Release 0.1.4 has no Facts found card, so M1 times the nearest screens. The time targets should be timed again on the Coaching room. | The owner, in a later run (#349). |
| The 16 tools were chosen for one conversation type, job search. Other conversation types have no list yet. | 2.0b chat work (M6). |
| Link reading on the web, on a free plan, for a LinkedIn job and for Workday has no result yet. | The owner, in the #275 runs. |

## What the owner does to finish this

1. Run the probe on the six surfaces and paste runs 5 to 10 (#275).
2. Run M1, M2, M3 and M4b (#276).
3. Run the screen-reader checklist (#277).
4. Ask Anthropic the questions in #278.
5. Fill in the decisions in the Summary with the rule above, and approve them.
