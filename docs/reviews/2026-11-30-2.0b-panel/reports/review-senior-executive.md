# 2.0b panel: Robert Klein (senior executive, 30 years, nine at one healthcare company), routes "Laid off" and "It's been hard"

Paper review. I read the specs, tests, `DISTRESS_RULES`, `copy.ts` and Jordan's reader-check inputs. I did not run the app or open `my-trial/`. Jordan is a fixture, so anything about my own 30-year profile is an assumption.

## Verdict
The distress design is the part I trust most. A fixed acknowledgement, two or three comfort sentences, no tools, no facts and no pushing is what I'd want from a peer. I'd read it and not feel managed. The chat's value for me is lower, because the surrounding tool is still posting-first. I would try the Claude replies. I would not yet tell a peer to rely on them. No P0 from my seat.

## What I'd keep
- Distress is a separate mode. Pushes ("keep applying", "numbers game") and promises ("it will work out") are refused (`redteam.test.ts` CH47 to CH50). The tool list is empty, so no job counts can appear on a bad day.
- A failed Claude call in distress leaves the fixed reply alone with no error card (`chat.distress.test.tsx` line 93). I would hate an error banner on that moment.
- Distress turns stay out of later prompts (spec, 2.0b distress paragraph). I would not want a mood note resurfacing in a drafted message.
- The spec removed the "Written by" footer on wellbeing replies, which fixes my 2.0a finding 5.
- The referral summary now says "more than 15 years", which fixes my 2.0a age finding 3. I am assuming `withYears` was changed as the spec says, because I did not read `drafts.ts`.
- The screen-prep pay line ("lowest you'd take, not what you ask for: keep it to yourself") is the kind of candour I expect.

## Findings

| # | Sev | Finding | Where | Fix |
|---|---|---|---|---|
| 1 | P1 | **My 30 years may not fit the context.** The coach is shown at most 30 facts (`DIGEST_FACTS = 30`), ranked by words shared with the message. A long career has more. A true sentence about an older role that wasn't sent fails `unsent-record` ("It cited a fact the coach wasn't given"). The left-out line and the narrower-question fallback would then fire on honest answers. This is an assumption, because I haven't seen a 30-year fixture. | `ai/context.ts:27`; `copy.ts` RULE_WORDS | Add a 30-year, 60-fact fixture to the red team and the eval set. Measure the left-out and fallback rate. Let `listFacts` results count as sent. |
| 2 | P1 | **The fallback offers junior moves.** "I couldn't answer that fully from your facts" is followed by "Look at a job", "What skills do my jobs ask for?" and "Which three should I do this week?". All are posting tools. For a networking-led search that reads as "go apply somewhere". | `copy.ts` NARROWER; spec on the fallback | Add one network-led option to NARROWER, such as the "who do you know?" note or "Plan my week". Do not make the job list the only way out. |
| 3 | P1 | **A laid-off person's resume still says "Present".** The pitch writes "I work as…" when the end date is blank or "present". For me, let go in a restructuring, that would be false in a pitch I say aloud. The first-week plan already asks for my last day, but nothing connects it to the record. | `honesty/pitch.ts:113` | When the person chose "Laid off", ask once for the role's end date before the pitch or a draft says "I work". Otherwise write neutrally ("I led…"). |
| 4 | P1 | **Screen prep ignores why I left.** The sheet lists "Why did you leave your last role?" as a fixed question and gives no help. That is the question a laid-off executive dreads most. Code writes this sheet, so the coach can't help. | `copy.ts` PREP_GENERAL; Jordan `screen-prep.txt` | Add a fixed shape like the break explanation: one line on the restructuring, no blame, then forward. The person fills the blanks, so no facts are invented. |
| 5 | P1 | **Age worry has no stated path.** "I'm worried I'm being screened out for my age" is not distress by the phrase lists and not a job question. Spec rules say no protected characteristics. I can't tell whether the coach answers honestly or goes quiet. | `chat.md` distress lists; coach rules | Say in the spec what happens. Give a fixed, honest answer (what the tool does with dates) rather than a refusal. |
| 6 | P1 | **Drafts are still junior.** Claude now words the sentences about my work. The ask itself is still "Do you know anyone who works there?". Search firms and board chairs get nothing. Already raised, and the synthesis ties it to #357. | `chat.md` Drafts; synthesis G | Keep #357 for 2.1, and state in the 2.0b release note that notes assume a posting. |
| 7 | P2 | **The chips and checks feel busy.** "Claude read this, then code checked it", fact chips and "Show checks" under every message. I believe the promise. As an executive I'd call it audit trail, not premium. I may write it off on look alone (my blind spot). | `copy.ts` BY_CLAUDE | Collapse the checks line by default after the first message. Judge this from the screenshots, not from me. |
| 8 | P2 | **Comfort suggestions can read as instruction.** "Maybe today is just a walk outside" (distress fixture) is kind. For a man who hides worry behind confidence it may land as handling. | `test/fixtures/chat/distress.ts` | Prefer "nothing has to happen today" over an activity. |
| 9 | P2 | **Pay lines assume one number.** Executive pay is base, bonus and equity. A single "walk-away figure" doesn't fit. | screen-prep input | Let the person label the figure (base) and say it. |

## Missing for someone like me
1. A way to tell the coach the target is CFO, interim or board, and have replies and drafts follow.
2. A fixed, honest line for "Why were you let go?", reached from the Laid off route.
3. A posting-free next step in the fallback.

## Questions for the owner
1. Does a distress reply count as stored conversation, and can I delete it easily? I saw "Delete a message…" but nothing about distress turns specifically.
2. Is the 30-fact cap fine for long careers, or should the cap grow with the profile?

Files read (absolute paths):
- /Users/kumar/Claude Workspace/CareerOS/docs/specs/chat.md
- /Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/copy.ts
- /Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/claude.ts
- /Users/kumar/Claude Workspace/CareerOS/app/src/honesty/pitch.ts
- /Users/kumar/Claude Workspace/CareerOS/app/src/ai/context.ts
- /Users/kumar/Claude Workspace/CareerOS/docs/reviews/2026-11-30-2.0a-panel/reports/review-senior-executive.md
- /Users/kumar/Claude Workspace/CareerOS/docs/reviews/2026-11-30-reader-check/inputs/
