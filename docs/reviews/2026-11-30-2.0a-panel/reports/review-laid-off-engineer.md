# Laid-off senior engineer (Kevin Tran): review of CareerOS 0.1.4 (2.0a dev build)

## Verdict
Not yet my daily driver, but it beats my ChatGPT workflow on one job: reading a posting. It asks the deal-breakers first, gives a plain Apply, Apply with a referral or Skip verdict, and shows which of my facts the verdict rests on. The first session is too slow and too soft. It opens with a gentle plan and 19 facts to confirm, and it never asks about my severance date or runway. I'd read two or three jobs here. I'd come back tomorrow only if confirming facts takes about two minutes.

## What works
- **The deal-breaker questions come before the fit read (23, 24).** They cover sponsorship, work authorisation, location and office days, and pay, and each shows the posting's own words. My answers carry over to other jobs. ChatGPT would not do this unprompted. It saves time across 40 tabs.
- **The verdict is blunt and cites its facts (24).** "Apply, with a referral", the reason ("nothing shows payments software"), and one next step. This is the "clear reason to skip" I want. I can see the nearest evidence: the $2.4M ARR line.
- **Every fact shows the source's words (04).** Each one has "The source says" with a blockquote. It is slower than ChatGPT but auditable, and an interview loop would poke at exactly this.
- **The Jobs table (03).** It has tier, verdict, top gap, next step and a "Paste many" batch box (up to 10 links, stoppable between jobs). This is the shape I want for triage.
- **The data promises are concrete (05).** The "never sent to Claude" list includes deal-breaker answers, notice period and contacts. There is a diagnostics log with no content, and Export backup and a typed DELETE confirmation. I'd believe it more than a bare "we're private" line.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | First session / speed | I land in "A layoff is a lot to take in... take this week slowly", then a 7-item gentle plan. Items include "Tell two or three people you trust" and "Do one thing each day that isn't the search". I'm a capable professional on a clock. Nothing asks about the severance end date, the runway, or how many weeks I have. The plan is not time-boxed. | 01 plan; 01 and 02 tree; "Write down your last day and the dates your pay and benefits end" is a bare checkbox that stores nothing | Offer a "how long do you have?" answer that sets pace and orders the plan. Let me skip the soft tone. Check #343 and #411 first; neither covers a severance date. |
| 2 | Major | Facts / speed | 19 facts all "Needs your OK". Skills like "SQL" and "Coaching" need the same click as roles. There are Confirm group and "Confirm 19 from this source" buttons, but nothing says that's fine to use. I would click Confirm all and defeat the point. | 02 (7 groups); 04 "Confirm all N" buttons per section | Auto-group and pre-order by risk: confirm skills in bulk, and make me look at numbers and dates one by one. Say so on screen. |
| 3 | Major | Fact quality | Several quotes are not the source of the fact. The Growth role at Northwind shows a whole-page blob, starting with the Senior PM header and the Monetization bullets, as "the words it came from". Associate PM at Acme does the same. "Jordan Rivera" appears as a fact whose quote is the contact line. This is the fixture's output, so it is an assumption about real Claude. It undermines the main promise if the real reader does this. | 04 blockquotes for the Growth, Associate PM and Person rows | Check that a fact's quote is the shortest span. This may be the #87 and #10 territory; confirm before filing. |
| 4 | Major | Fit read | "Apply, with a referral" rests on two facts that are still "Needs your OK", and the read says only "confirming them makes it firmer". The verdict is shown the same as one built on confirmed facts. | 24 | Show a visible caveat on the verdict line itself when its facts are unconfirmed. |
| 5 | Minor | Jobs table | The only job is "Not read yet", tier "3 · Opportunistic", with "4 questions for you". The shortlist says "Answer first". For a 40-tab person, a job that is blocked on questions looks the same as a job I have not looked at. | 03 | Show a count of "waiting on you" separately. #244 and #420 relate; I would raise #244 in priority. |
| 6 | Minor | Draft | The "who do you know?" note is generic, and it uses placeholders "first name" and "your name". It is a good ask but needs me to fill in. It also says "no facts about your work", which is honest but gives no advantage over ChatGPT. | 25 | Fill my name from the confirmed Person fact; keep the rest. |
| 7 | Minor | Profile | "Years of experience: 8 years, counted by code, never asked." My real figure is 12. Dates are the only input; if my Person facts disagree with my own count I'd distrust the rest. Also #416 shows the spec disagrees about whether this is a deal-breaker. | 04 "Your answers"; #416 | Fine if explained. Show which roles were counted. |
| 8 | Minor | Settings | "Replies arrive whole for now" is shown as a setting. It is honest, but a dead control costs me attention. | 05 | Hide it until streaming (#345) exists. |
| 9 | Idea | Positioning | The "Not yet" list has no job finding. I have 40 tabs. Paste-many covers up to 10 per batch. | 03 and PROTOCOL | Fine for now. Keep #420 (resume interrupted batch) as the priority. |

## Missing for someone like me
1. A severance date and runway that drive pacing (see 1).
2. Engineering-shaped output: scale, systems, numbers. The fixture is a product manager, so I could not check how the resume tailoring treats system-design bullets. I'd want "tailor resume" tested with a distributed-systems role.
3. A "why not just ChatGPT" line near the top. The first coach message gives it: "Unlike a general chat, CareerOS shows where each fact came from, checks... says plainly when to skip" (01). It is good. It is too long to read before the 8 route buttons.
4. A clear signal for the total time it takes to go from resume to a first verdict. #317 is open.
5. Batch fit reads with the deal-breaker questions asked once for the batch (#244). That is what makes it faster than a ChatGPT paste loop.

## Questions for the owner
1. Should the Laid off route ask for the last day or severance end, and use it to set the pace? (It is not in #411 or #343.)
2. Is Confirm group on a skill list the intended fast path, or should unconfirmed skills count in a fit read at all?
3. Do you want the fit verdict to show a caveat when its facts are unconfirmed (see 4)?

## How I reviewed
I read PROTOCOL.md, the walkthrough README, and captures 01, 02, 03, 04, 05, 23, 24 and 25 (the accessibility trees). I did not open the PNG screenshots, and I did not read copy.ts or the specs line by line. I did not run the app, did not use the browser, and did not read my-trial/. I checked the open issues list (#244, #343, #345, #411, #416, #420 and others). Claude's answers in the captures are fixtures from a made-up product-manager resume, not an engineer's. I judged real-Claude quality only on paper, and I did not read the task prompts in app/src/ai/tasks/. Findings 3 and 4 are inferences about real behaviour. Captures 06, 07 and the resume, LinkedIn and backup flows were not reviewed in depth.

Files: docs/reviews/2026-11-30-2.0a-panel/walkthrough/ (01 to 05, 23 to 25).
