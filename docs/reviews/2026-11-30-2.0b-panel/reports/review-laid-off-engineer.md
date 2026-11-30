# 2.0b panel: Kevin Tran (laid-off senior engineer), Laid off

Paper review. I did not run the app. Reviewed from spec, tests, copy and reader-check inputs. I did not read the full `redteam.test.ts` groups line by line.

## Would it help, would I trust it
It would help a little. A coach that answers "should I skip this one?" in plain sentences beats the fixed "I can't answer open questions yet" reply from 2.0a. I'd trust the fact-chips more than ChatGPT. ChatGPT never shows its source.

I would not run every job through it yet. Nothing I read shows that the checked Claude reply is faster than my paste loop. Spec #276 prints `CHECK-TIME`, but no target is stated. If sentences trickle in behind a check, I'll close the tab.

## Findings

**P0**
1. **No stated time-to-first-sentence budget, and no test that fails on it.** `chat.md` "Streamed sentences" prints `CHECK-TIME #276` but sets no limit. Chat is checked sentence by sentence, then the second opinion (#329) runs too. Fix: put a budget in the spec and make a test fail over it, for example first sentence under 3s on the Jordan records. If it can't be met, say "Replies arrive in a few seconds" in `copy.ts`. I'm impatient and will leave if it feels slow.
2. **Fallback rate is a ship gate with no number.** `chat.md` "narrower-question fallback" says the chat eval counts it (#346). The rule is "more than half failed". On engineering facts that rule will fire often: the fact-line caveat in `honesty.md` says figures are matched without their noun. Fix: set a ceiling, such as under 10% on an engineer persona, and add one. All the personas I saw are Jordan, a PM. Nothing tests an engineer's facts (p99, QPS, "migrated 40 services", "led" versus "helped"). Without that, I can't tell whether true engineer sentences get dropped.

**P1**
3. **The check can't see scope, and it is not named near the reply.** `honesty.md` "Known limits": "led" and "helped" read the same to the line rules, and the second opinion only might catch it. The footer reads "Claude read this, then code checked it" (`copy.ts` `BY_CLAUDE`). That sounds stronger than it is. An interviewer will poke at exactly "led" versus "helped". Fix: make the "Checked against N of your facts" disclosure say "checks facts and figures, not how big your role was." Keep it to one clause.
4. **The "left out" line costs attention and says nothing useful.** `copy.ts` ~367: "I left out 2 sentences, to keep to what your facts show". It shows only the rule, never the sentence. Sometimes I want to know what was dropped, such as a figure I could confirm. Fix: after Show checks is on, offer "what did it try to say?" for the person only. Never store it. If that is too risky, say "Confirm more facts to get more specific answers" when the cause is `unconfirmed`.
5. **Four internal transfers, one employer.** Pitch and referral years come from role dates (`chat.md` referral summary, `withYears`). Adjacent or overlapping roles at the same employer count "overlaps once". Pitch rule: "no total years the person didn't add". So my pitch says no years and the referral note says "more than 15 years". Assumption: I haven't seen my kind of dates run. Fix: add a test with four back-to-back roles at one employer.
6. **Pitch examples sound like a PM, and mine would not.** `reader-check/inputs/pitch.txt`: "I led the migration to usage-based pricing: added $2.4M ARR..." The rule "we with no I" (`checkPitch`) will fight how engineers write ("we cut p99 by 40%"). Fix: when a fact says "we", let the pitch keep it as "my team" and state the person's own part. Don't just drop the sentence.

**P2**
7. **Distress reply reads right but the check list is long.** The fixed acknowledgement, then Claude, then support lines. Good. The layoff route with chat on gets two soft layers, and I still can't state my severance date. Carried over from my 2.0a #1: ask the last day, and use it only for pacing. Not a 2.0b blocker.
8. **Screen prep, `screen-prep.txt`.** The seven general questions are the ChatGPT list. The "walk-away figure ... keep it to yourself" line is the one useful thing. The Claude questions are capped at five and can't touch pay, visas, place or notice. Good, but dropping the question about "why did you leave" is where a layoff story needs help. Fix: add one line, in code, that the layoff is a fact and the person writes the reason.
9. **Drafts' follow-up** (`follow-up.txt`): "I finished a short course on card-network fees" is the person's own typed words. Fine. The note says "Hi [first name]". Fine.

## What I liked
- Markers per sentence, drop on a bad one, and the pasted-turn rule (`chat.md` #331) that a posting can't run tools. That is a real answer to "why not ChatGPT".
- `screen-prep` keeps pay and sponsorship answers out of every prompt.
- Distress turns are kept out of later prompts. I believe it.

## Missing
- An engineer persona in the chat eval.
- A time budget.
- A "what would make this chat better than my paste" demo: ask about a posting, get Apply or Skip in one sentence plus the facts it rests on.

Files: `/Users/kumar/Claude Workspace/CareerOS/docs/specs/chat.md`, `/Users/kumar/Claude Workspace/CareerOS/docs/specs/honesty.md`, `/Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/copy.ts`, `/Users/kumar/Claude Workspace/CareerOS/docs/reviews/2026-11-30-reader-check/inputs/pitch.txt`.
