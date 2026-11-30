# 2.0b panel: Li Wei (F-1/OPT, data science master's), "New graduate, or new to the country"

Paper review. I did not run the app. I did not repeat what the 2.0a panel fixed (the school-note wording, the sponsorship help line, the country-named work question).

**Verdict.** The code-filled sponsorship lines help me, and the "never sent to Claude" promise is the right one. But one sentence beside the composer now says something untrue about my visa words, and nothing I read stops Claude from stating immigration rules from memory.

## P0: fix before 2.0b ships

**1. The sensitive-words line is stale and false with chat on.**
- `app/src/features/chat/copy.ts` line ~318 (`SENSITIVE_LINE`) says what you type "is sent to Claude only if you have it read as a job or a resume. Deal-breaker answers never are."
- `docs/specs/chat.md` line 18 says "Nothing in it is sent to Claude except a resume".
- With Claude-written chat, I assume (not seen in the code) that my typed words go to Claude. "I'm on OPT, 40 days left, need H-1B" is exactly what I would type next to this line.
- That is a broken promise at the moment I'm most afraid.
- Fix: when chat is on, say "Words you type here are sent to Claude to write the reply. Your work-permit and sponsorship answers on the cards never are." Edit chat.md line 18 and the first-run privacy line to match.
- I would also like a hint before I type: "Leave out your visa dates. Use the Work permits card."

**2. Nothing checks Claude's general claims about visas.**
- `honesty.md` and `redteam.test.ts` ("chat 4") refuse pay figures and check sentences about me.
- I found no rule for world claims such as "cap-exempt employers", "the H-1B lottery is about X%" or "STEM OPT gives you N more months".
- The only immigration guard I saw is the UK CV line "general information, not advice" (`copy.ts` ~845). There is no US equivalent.
- My most likely question is "will companies sponsor me?". I would act on a confident wrong answer.
- Fix: add a red-team case, for example CH29 for visas. In the chat rules, refuse a visa rule, deadline, odds or fee Claude states from memory. Replace it with a fixed line: "I can't check visa rules. Ask your school's international office (DSO) or an immigration attorney." Add that line wherever the questions are about sponsorship.
- This is an assumption: I did not see the chat system prompt (I read only `copy.ts` and the specs).

## P1

**3. The screen-prep sponsorship line can coach a wrong answer.**
- `screenPrep.ts` line 36-41 and `screen-prep.txt` print "You said you won't need sponsorship." as my line for the recruiter.
- If I answered "No" out of fear (my 2.0a point), the sheet turns that into what I say on the call, and it is false if I'll need an H-1B later.
- Fix: under the sponsorship line add `SPONSOR_HELP`: "Say yes if you need it now or later, for example when a student or other temporary permit ends." Add "Tell the recruiter the same thing you told me" when the answer is No.

**4. A silent posting still gives me no next step.**
- When `says` is unknown, the line reads "You said you will need them to sponsor you. The posting: [unknown]." There is no action.
- The 2.0a panel raised this. I could not see it fixed.
- Fix: in `screenPrep.ts`, when the posting is silent and `sponsor === 'yes'`, add "The posting doesn't say. Ask early in the call."

**5. The "never push applications" rule leaves me without a number.**
- `DISTRESS_RULES` (chat.md line 86) says never push more effort. That is right.
- But I ask "how many jobs should I apply to?" every time. A reply that only soothes feels like a dodge, and then I apply to everything.
- Fix: add a fixed, code-written line for that question, drawn from my saved jobs: "Of your N saved jobs, M are not skips. Start with those." No score.

**6. Screen-prep outlines with a thin profile.**
- Outline sentences need confirmed facts and drop when they fail (chat.md line 323).
- My facts are two internships and class projects. I assume most of the five outlines would vanish with no explanation.
- Fix: if fewer than two questions survive, say "Confirm your project facts and I can outline more", with a button to Facts found.

## P2

**7. A refused pay answer should say why.**
- "What do data scientists earn?" is refused (CH29), correctly.
- Fix: a fixed line explaining that CareerOS has no market data, and pointing to my own floor or a posting's range.

**8. OPT dates and the clock are still not stored.**
- I could not see the 2.0a gap closed. Prep's notice line is the nearest thing.
- Fix: a private "permission ends on" answer, never sent to Claude, shown on the Jobs list.

**9. The skip door.**
- "Doesn't sponsor" next to my own "Yes" is honest, and `EMPLOYER_SKIP` says "That isn't about you."
- I still feel the door close.
- Fix: repeat that line on the prep card when the posting doesn't sponsor, and say "Skip" saves me an evening.

## Answers to your questions
- **Would chat help with a thin profile and a visa question?** Only for the code-filled answers. For general visa questions, not safely yet (P0.2).
- **Pressure?** No. The distress rules and the fixed lines don't push. The gap is the missing count (P1.5).
- **Trust on sponsorship?** The posting words and my answer, yes. Claude's own claims, no, until P0.1 and P0.2 are done.

Files: `/Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/copy.ts`, `/Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/screenPrep.ts`, `/Users/kumar/Claude Workspace/CareerOS/docs/specs/chat.md`, `/Users/kumar/Claude Workspace/CareerOS/app/src/honesty/redteam.test.ts`.
