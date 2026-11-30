# 2.0b panel: James "JT" Washington (retired E-7, logistics), Leaving the military

Paper review. I did not run the app. I read PROTOCOL, chat.md, honesty.md, the 2.0a synthesis and my 2.0a report, redteam.test.ts CH15-CH17, wordmap.ts, copy.ts and the veteran fixture. My 2.0a findings on clearance statuses (#442) and the word map's size are fixed. I don't repeat them.

## Verdict
The design is right for me. A sentence about my service has to cite a fact, and my own words pass. I would use it. I would not tell a buddy to trust it until the military cases below are tested the way CH15-CH17 test them. Today only three military strings are proven to pass, and none of them involves a clearance. My bias: "checked against your facts" is a promise I want to verify, not one I accept from a pitch.

## What works
- CH15 to CH17 (redteam.test.ts, about lines 1094-1106) pass "NCOIC", "MOS 92Y" and "Sergeant First Class". This is the failure I feared: a checker that treats acronyms as invented.
- The failed-sentence rule is shown in words, never the text (chat.md lines 235-236). A sentence that fails drops out, and I am told one was left out.
- The "Confirmed" rule stops Claude calling a fact verified (`claims-confirmed`, chat.md line 301). Good, because Claude does not decide what is true about me.

## Findings

**P0. No chat test covers a clearance sentence.**
- Evidence: grep for clearance, TS/SCI and Secret in redteam.test.ts, claims.ts and the chat task files returns nothing.
- Risk: "You hold a TS/SCI" is a sentence about me, so it needs a credential record. It could pass wrongly, or fail wrongly. The first is worse: a lapsed clearance stated as held, which the `not-held` check targets elsewhere. A wrong drop would hide an asset.
- Fix: add chat red-team cases.
  - A true "Your Secret clearance is active [f:cred]" passes.
  - Status "Eligible, not read in" or "Lapsed" cannot be written as "you hold".
  - "You hold TS/SCI" fails when the record says Secret.
  - Say what the check does when Claude writes "cleared".

**P0. Role-word rule on military titles.**
- Evidence: honesty.md line 47 treats "officer", "chief", "manager", "head", "lead" and "senior" as role words. Real service words use them: "Noncommissioned Officer", "Chief Warrant Officer", "Property Book Officer" (wordmap line 125), "Executive Officer" (line 117), "Senior Enlisted Advisor", "Battalion S4 Chief".
- Risk: Claude paraphrases "NCO" as "noncommissioned officer", or says "NCOIC" means "officer in charge". That sentence fails on a word that is true.
- Fix: add chat cases for NCO to "noncommissioned officer", PBO to "property book officer", and XO. Decide whether a saved other spelling or a word-map expansion of the fact's own acronym counts as in the records. State the rule in honesty.md.

**P1. Rank translated down.**
- Evidence: wordmap lines 110-114 map "platoon sergeant" and "first sergeant" to titles, but the claim check only blocks inflation (role words, figures).
- Risk: nothing stops Claude from writing "you were a team lead" for 32 soldiers. That is true, so it passes, but it shrinks me. The check is one-directional.
- Fix: a prompt rule in `features/chat/claude.ts` and an eval case. State people led, equipment dollars and the plain rank line when the fact has them, and don't use "team lead" when the fact has a larger number.

**P1. Acronym expansion Claude might get wrong.**
- Evidence: "MOS 92Y" passes, but if Claude writes "92Y, a supply specialist" the expansion is not in my fact. Whether that is a general sentence or a claim about me is unclear in chat.md. The claims rule says a sentence is about the person when it names a title or skill in their records.
- Risk: a true gloss gets dropped, or a wrong one gets through.
- Fix: add a red-team pair, a correct and a wrong expansion of an MOS code, so the rule is written down.

**P1. A narrower-question fallback may fire on military sentences.**
- Evidence: chat.md line 293 sends a message to the fallback when more than half its sentences fail. A veteran's reply is dense with acronyms. A single P0 bug above could set it off.
- Fix: the eval set (#346) should include a military route and report that route's fallback rate, so the mood-military experience is measured on its own.

**P2. Pitch mode.** `checkPitch` blocks "total years the person didn't add" (chat.md line 314). I have 20 years, and "20 years" is what a civilian reads. Make sure it says "add your years" plainly, and that it works when I add them as a fact.

**P2. Upload warning.** The service-number and classified warning is only on the upload step (UPLOAD_WARNING_MILITARY, copy.ts line 145). Chat can also take pasted NCOER text. Repeat the one-line warning where chat accepts pasted text.

**P2. Tone.** copy.ts line 169, "Your service counts. We can put it in words civilian employers use", still reads like a pitch to me. A plain line would work better: what the tool does, and what it will not do.

## Would I trust it?
Not yet for the clearance, which I treat as an asset. I would trust it after the P0 cases pass and the fallback rate on my route is a published number. Would I come back tomorrow? Yes, if it keeps my words and shows its checks.

## Files
- /Users/kumar/Claude Workspace/CareerOS/app/src/honesty/redteam.test.ts
- /Users/kumar/Claude Workspace/CareerOS/app/src/honesty/wordmap.ts
- /Users/kumar/Claude Workspace/CareerOS/docs/specs/honesty.md
- /Users/kumar/Claude Workspace/CareerOS/docs/specs/chat.md
- /Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/copy.ts
