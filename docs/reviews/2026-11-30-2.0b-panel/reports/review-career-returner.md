# 2.0b panel: Aisha Rahman, Coming back after a break

I judged this on paper from the specs, `copy.ts` and the test names. I didn't open the red-team test bodies, and I didn't read all of `ROUTES_GENERAL`. Anything I infer is marked as an assumption.

## Verdict
I would come back tomorrow, and I would tell a friend to try it. The 2.0a gaps I raised are now answered: there is a Routes card, an explain-break shape, and a refresher route. The tool treats time away as "a gap with a path back, never a Skip" (chat.md, Returners). The explain-break line, "You don't owe anyone the details", is the first time a tool has told me that. I'd feel anxious in two places, covered below. I would not yet fully trust the reason-for-my-break promise.

## What works (not repeating fixed items)
- **The reason stays out of the break flow.** `proposeCareerBreak` takes no reason. The private note says where it won't go and admits it is "kept in any backup you export". Naming the backup is why I believe it.
- **The coach is told never to call my skills "outdated or rusty".** That rule is written into every coach definition (chat.md, "How do I explain my break?"). I'd feel safe asking.
- **The Routes card names no programme or figure.** It says "not finding one in yours says nothing about you."
- **Take a break and quieter mode are rules to the coach.** Both are plain.

## Findings

**P1. The break's label probably reaches Claude, and the label is the reason.**
- The labels are "Caring for someone", "Health" and "Study". For many people that is the reason in two words. chat.md line 260 says Claude is sent no career break. But line 356 says `recruiterFlags` "names a career break by its label, never its reason".
- Those two lines conflict. If I choose "Health", Claude may see "Health".
- I'd read "private note" as covering all of it, so this would feel like a broken promise.
- Fix: send Claude only "a career break, Mar 2019 to Jun 2021", with no label. Or say on the form that the label can reach Claude, and add a "No label" choice. Add a test next to "red team chat 9" that checks the label as well as the note. I assume that test covers the note only. I didn't read its body.
- Files: `domain/flags.ts`, `ai/tools`, `docs/specs/chat.md` lines 260 and 356, `redteam.test.ts`.

**P1. The Routes card only appears after a break is saved.**
- chat.md says "once the break is saved". If I skip the break, or press Cancel, I never see the card. I'd skip it, because the form means putting my six years in writing.
- The route I most need would then be hidden behind the step I most dread. The typed phrases do give the card, but I would not know to type them.
- Fix: show a "Ways back in" reply alongside "Add a career break". Also show it after Cancel, with the line "No career break added."
- File: `features/chat/engine.ts` and the returner step in `copy.ts`.

**P1. The chat has nothing real to say about my gap, and the "left out" wording may shame me.**
- Claude is sent no break, and any sentence about me is checked against my facts. A break is not a fact.
- So a free-typed question like "will my gap count against me?" can only be answered with general sentences. Those can pass the check without being about me, or they fail it.
- I assume a 2020 resume gives few facts, so more of my replies may fail the check. If more than half fail, I get "I couldn't answer that fully from your facts" (chat.md line 295).
- That reads as "your facts are too thin". Fix: for a returner conversation, word the fallback as "I can't say that from what's saved yet", with the "How do I explain my break?" reply first among the buttons. Test it with a returner fixture.
- Files: `features/chat/fallback.ts`, `copy.ts`.

**P1. The refresher route can read as an obligation.**
- "Check your professional body's return-to-practice rules" assumes such rules apply to me. As a chartered accountant I'm not sure they do, and the line may read as "you may need to retrain".
- Fix: add "Many professions have none, so a short refresher is a choice." Also add one line on what I can say I've kept current, such as software or CPD hours. I raised the software worry in 2.0a, and I see nothing for it.
- File: `ROUTE_WORDS` in `copy.ts` and `RoutesCard`.

**P2. "Take a break" shares a word with "career break".**
- The coach rule is "suggest nothing more to do". In the middle of a returner flow, I might think I'd paused my break record, not my search.
- Fix: label it "Pause the search" or "Rest from the search" in Settings and in the options menu, and add a test for the label.
- File: `features/pace`, `BREAK_RULES` in `claude.ts`.

**P2. Quieter mode drops counts and shows the first card, with the rest behind "More".**
- On the Routes card, "More" could hide three of the four routes. The explain-break answer could cut off "Many people say it once".
- Fix: in quieter mode, keep the Routes and explain-break cards whole, or say "3 more routes".
- File: `pace.test.tsx` has no case for this.

**P2. The explain-break shape says "I'm now ready to [what you want next]".**
- That asks me to commit before I know what I want. Add "or leave it as: 'I'm looking for a role in X'".
- File: `EXPLAIN_BREAK_SHAPE` in `copy.ts`.

## Missing
- A line that says my accounting years count. This is a coach rule, not a fixture limit.
- A "what have you used lately?" prompt for software.
- Proof that the streamed text is checked before I see it, not after a flash of a false sentence. This is my assumption, since I only read the spec.

## Paths
- `/Users/kumar/Claude Workspace/CareerOS/docs/specs/chat.md`
- `/Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/copy.ts`
- `/Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/claude.ts`
- `/Users/kumar/Claude Workspace/CareerOS/app/src/honesty/redteam.test.ts`
