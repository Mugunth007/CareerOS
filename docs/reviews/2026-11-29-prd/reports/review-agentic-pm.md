# Agentic PM: review of the CareerOS 2.0 PRD

## Verdict
The PRD is no longer one coherent plan. It is three plans stacked on top of each other: the original Claude-chat PRD, two rounds of persona additions, and a guided template engine that is already built but that the PRD never mentions. That built engine already does the week-one job without Claude writing any chat text: the fit read with deal-breakers, the way in, the drafts, the gaps and the plans. The PRD's central bet, Claude-written chat behind a nine-rule claim check, now sits on an unproven runtime with no issue tracking it. I would ship this only after rebaselining. Make the guided engine 2.0a, make Claude-written chat a narrow 2.0b that earns its place, and push stories, screen prep and the pitch to 2.1.

**Week one:** the person hires CareerOS to tell them which of these jobs are worth their time and how to get in, without lying about them.
**Week six:** it is to turn applications into conversations and keep going: follow-ups, screen prep, stories, morale.

**Where it does too little:**
- Open questions, the reason 2.0 exists (§2, "I wanted to just ask"), get "I can't answer open questions yet."
- Free text is routed only by fixed phrase lists.

**Where it does too much:**
- Code turns years of experience into a hard Skip.
- §9.10 and §10 plan Claude-generated first-person stories and pitches in 2.0b. These carry the highest risk of inventing something, and they serve a week-four job.

## What works
1. **The guided engine proves that code can do most of the job.** `docs/specs/chat.md` (Drafts, Gaps across jobs, Learning plans, Flags) builds drafts, gap kinds, plans and recruiter flags from templates and records, with "Nothing is Claude's". That is the right autonomy line for anything that leaves the app.
2. **One verdict function everywhere.** `jobVerdict` in `domain/dealBreakers.ts` drives the card, Jobs and Today (chat.md "One verdict everywhere"). The answer can't drift between screens.
3. **The way-in order in principle 7 is concrete and buildable.** It runs: a contact the person added, then their own network, then an informational chat, then applying cold. chat.md implements it, with "Someone gave me a name" and "Nobody yet" as the next steps.
4. **Batches run as a code queue (§10 `batchRead`) and counts come only from code (§9.2 rule 6).** These remove two of the worst failures I have seen in week three: runaway loops and invented counts.
5. **The safety rules are well placed.** Crisis detection is done by code, not Claude, with tests that check figures of speech both ways (§9.6, chat.md Wellbeing).

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | Status, §11.3, §13 | The phase plan no longer matches reality. The PRD says "Nothing here is built yet". Its 2.0a is a Claude chat as a side panel on the 1.x screens, and its 11.3 fallback is "the 1.x screens… with no free chat". In fact, the 2.0b three-area layout, Getting started, job conversations, Skill coach, drafts, contacts, flags, plans and Settings are built as a guided template engine. | PRD line 3, §11.3, §13 table; `docs/specs/chat.md` line 3 ("every coach message is built by code from fixed templates… through a `CoachEngine`"); issues #160 to #168 | Rewrite §13. **2.0a** = the guided engine (built) plus the design-review P0 and P1 items. **2.0b** = Claude-written chat, gated on phase 0. Make the guided engine the stated fallback in §11.3 and the permanent plan B in §15 if the spike fails on any view. |
| 2 | Blocker | §10, §7, §8.1 | The tool list probably exceeds the runtime limit. The phase 0 proof records `sample` with "up to 16 tools". Counted from §7, the Career coach alone lists about 30 tools (profileStatus, listFacts, readResume, readLink, readPosting, assessFit, getJob, listJobs, batchRead, draftMessage, draftPitch, proposeFact/Edit/Bridge/Contact, listContacts, setDirection, writeResume, explainLine, leaveOut, recruiterFlags, writeLinkedInEdits, findability, prepSheet, buildStory, listStories, today, privacyFacts, firstWeekPlan, skillMap, profileStatus). Assumption: the limit applies per call. | `docs/proofs/RESULTS.md` line 101; PRD §7 Tools column, §10 table | Make "tools per call ≤ 16, and how the model chooses with 10 versus 16" an explicit phase 0 exit criterion. Scope tool lists to the conversation type, not to the coach: a job conversation gets job tools, the Getting started conversation gets profile tools. |
| 3 | Major | §13 phase 0, §2 | The runtime spike is the critical path, yet nothing tracks it. No open issue covers phase 0; the UI shipped first. Until the spike is done, the problem in §2 ("I wanted to just ask") is answered with a dead end. | `gh issue list` shows #154 to #179 with no spike issue; chat.md line 73 "I can't answer open questions yet" | Open the phase 0 issue now and run it before any more 2.0b scope. Add latency and call budgets to its exit gate (see #9). |
| 4 | Major | §7, §8.1, §10 | The PRD never says which jobs stay code-only once Claude can chat. On my reading of §10, `draftMessage` and `draftPitch` become "generate" tools, which would replace the templates in chat.md that already meet the §9.10 rules. The cheapest, safest first Claude-in-chat step is missing: an intent router that maps free text onto the existing templates and buttons and writes no prose about the person. | PRD §10 `draftMessage` "generate"; chat.md line 125 (fixed phrase list) and line 161 ("Every word of a draft is a fixed template") | State in §10 that drafts, plans, flags, gaps and the first-week plan stay code templates. Make the first 2.0b Claude feature a `quick`-tier router whose output is one of N existing actions, shown as a button the person presses. Free prose about the person comes after that, once the claim check eval passes. |
| 5 | Major | §9.9, App. C row 1 | Conflicts with design decision 1. §9.9 lists years as deal-breaker 3 and says "A failed deal-breaker means Skip". The owner decided years is a gap of the "Needs a role to get" kind, and asks the person when the requirement names a field. The built code already makes years a hard Skip. | PRD line 293 to 296; DECISIONS.md §1; chat.md lines 96 and 99 | Change §9.9 to three hard deal-breakers (work authorisation, location, pay floor). Treat years as a gap. Update Appendix C and open a fix issue against `domain/dealBreakers.ts`. |
| 6 | Major | §8.1, §6.4 | Conflicts with decision 4, and it is a promise 1 problem today. §8.1 says the info panel states "it is Claude". The built panel says "This is Claude, following CareerOS's instructions…" while every coach word is a template. The PRD has no two-state wording and no footer showing where each message came from. | PRD §8.1 (line 197); chat.md line 115; DECISIONS.md §4 | Add both states to §8.1: "Written by CareerOS from your facts" and "Claude read this, then code checked it". Add the footer to §6.4. Fix the built copy before any public release. |
| 7 | Major | §13 2.0b, §9.10, §10 | 2.0b is scope creep. Its row holds about 20 items. Two rounds of additions moved in recruiter-screen prep, stories ("I, not we", "what broke"), the pitch and LinkedIn findability. Those are week-four-and-later jobs. Stories and the pitch are first-person narratives where a confident wrong sentence costs the most at an interview, and the line rules can't judge "what I did" against "what we did". | PRD §13 2.0b row; §9.10 "A story…"; §7 Recruiter screens and Interview stories rows marked 2.0 | Move `buildStory`, `listStories`, `prepSheet` and `draftPitch` to 2.1 with the Interview coach, where practice gives them a feedback loop. Move `findability` to Later. 2.0b stays: Claude chat, router, claim check, design-review fixes. |
| 8 | Major | §6.1, §6.2, §6.3, §6.4, §6.5, §9.6 | Several design decisions and synthesis items are not reflected in the PRD. Each one gives builders two specs. | DECISIONS.md §2, §3, §5, §7; SYNTHESIS items 8 and 18 | Fold them in, one line each:<br>- **§6.3:** "Look at a job" counts as the choice, so the next posting is read with no second step (decision 2).<br>- **§6.4:** the check line reads "Checked against 4 of your facts, 1 unconfirmed", and Show checks is off by default and changes only what is drawn (decision 3; the gutter is not in the PRD at all).<br>- **§6.1:** bottom bar at phone width (decision 5).<br>- **§9.6 and §6.5 Wellbeing:** emergency line first, five countries, "Close" instead of "I'm safe" (decision 7, item 18).<br>- **§6.2 step 3 to 4:** the First-week plan comes right after "Just laid off", with "Add my resume" as one of its steps (item 8; chat.md line 29 currently says "No plan follows: it comes after facts"). |
| 9 | Major | §9.2, §10 limits, §11.2, §15 | There is no budget for latency or cost per turn, and the worst case is large. Assumption, from the PRD's own limits: up to 9 model rounds for 8 tool calls, plus up to 2 calls per generating tool (retry), plus one `quick` classifier per passing sentence. That comes to roughly 25 to 30 `sample` calls for one message, with no caching, on a free plan. Holding each sentence for a classifier also delays the first visible sentence, which erodes the point of streaming. | §9.2 rule 7, §10 "Limits", §11.2 "no prompt caching", §15 usage row | Set targets and make them phase 0 exit criteria. Suggested starting numbers: a median of 3 or fewer calls per turn, first checked sentence within about 4 s. Run the classifier only on sentences that cite or name records. Add "the spike shows it's too slow or too costly" to §15, with the guided engine as the answer. |
| 10 | Major | §12 success measures | None of the measures shows that the product works for a person. The 99% pass rate measures how well the prompt fits the checker. The "would a reader act on it?" gate is Claude personas judging Claude output. Local counts measure activity, not outcomes. 1.x has not gone public yet (#5 open), so no real person has used any of it. | PRD §12 bullets; `gh issue list` #5 "Make the repo public…" P0 open | Add local outcome counts the person already creates: jobs moved to Applied, "they replied" or "screen booked" on a job, and a later "Did they reply?" on copied drafts in Today (SYNTHESIS item 30). Include them in the summary the person sends themselves. Release 2.0a to real people before 2.0b, and treat the first five shared summaries as the gate. |
| 11 | Minor | §12, §13 2.2 | Internal contradiction. §12 puts local counts in Today in 2.0b, and decision 8 puts "Done so far" in 2.0, but §13 lists "progress and wellbeing on Today (feature 21)" under 2.2. | PRD §12, §13 2.2 row; DECISIONS.md §8 | Remove progress from 2.2 and leave only wellbeing extras there, or define what feature 21 still adds. |
| 12 | Minor | §4 G1 | "Every question in section 7 marked 2.0" can't be tested. It covers 20 topics with open-ended wording, so it can't be an exit gate. | PRD §4 G1, §7 table | Replace it with a fixed eval set: N questions per topic, each with its expected tool or card and the expected refusal, run by `npm run eval`. |

## Missing for someone like me
1. A one-page "what is built versus what this PRD plans" table at the top. Today a reader has to diff the PRD against `docs/specs/chat.md` to learn that.
2. A failure-mode table for Claude chat: slow, refused, wrong read, partial tool round, limit hit. For each, what the person sees and how they recover. §6.4 covers errors and §15 covers risks, but neither covers recovery inside a conversation (for example, a tool call that is half done when Stop is pressed).
3. Phase 0 exit criteria with numbers: tool cap, latency, calls per turn, behaviour on each view.
4. A plain statement of the autonomy line for each 2.0b capability: Claude proposes, the person confirms, code enforces. Today it is spread across §5, §9.1 and §10.
5. My blind spot: I would defer the bottom bar, the text-size changes and the batch summary card. The design review shows they matter to the nurse and the retail manager on day one, so I would not fight decisions 5 and 6.

## Questions for the owner
1. Do you accept rebaselining: the guided engine as 2.0a and released to real users, and Claude-written chat as 2.0b gated on the spike?
2. If the spike shows tool calling or streaming missing on any view, or too slow, is the guided engine plus a router the permanent product there?
3. Do stories, screen prep and the pitch move to 2.1 with the Interview coach?

## How I reviewed
This was a paper review, with no browser. I read in full:
- `docs/reviews/PROTOCOL.md`
- the PRD from `origin/docs/154-v2-prd:docs/prd/v2.md`, including Appendix C, so I don't repeat earlier changes
- `SYNTHESIS.md` and `DECISIONS.md` from `origin/docs/179-design-review`

To check claims, I read `docs/specs/chat.md` on feat/168-settings, `docs/proofs/RESULTS.md` (the 16-tool figure) and `docs/reviews/2026-11-27/DECISIONS.md`. I also listed `app/src/features/chat/` and `app/src/ai/tasks/`, and ran `gh issue list --state open`.

What is inferred rather than seen:
- that the 16-tool cap applies per call
- the worst-case call count in #9
- that §10's "generate" drafts would replace the templates

I did not read `my-trial/`.

Relevant paths:
- docs/specs/chat.md
- docs/proofs/RESULTS.md
- app/src/features/chat/
- docs/reviews/2026-11-27/DECISIONS.md
