# Fair-hiring advisor (Patricia Nwosu): review of CareerOS 2.0a dev build (app 0.1.4)

## Verdict
The private data is well contained. Break reasons, adjustment answers and deal-breaker answers never reach a prompt, and years or a degree can never cause a Skip. I would not yet recommend 2.0a to people who are new to a country, returners or veterans, for two reasons. First, the work-authorisation question names the wrong country and carries one answer to every job. Second, a few code nudges (the "rethink" line, the years count in the referral draft, the military word map) quietly steer by career length and background.

Where the fit read could be unfair even with good intent: Claude sees the person's name and every role's dates, and the prompt never tells it to ignore gaps, recency or career length. So a returner or an older candidate can get "skip" or a weaker reason from dates alone, and none of the honesty checks would notice. This is a risk assessment, not legal advice; the rules on citizenship, age and adjustments differ between the US, the UK, Canada and India.

## What works
1. **Break reasons stay private.** The break has a fixed label and a private note ("Only you see this. It isn’t sent to Claude…", `copy.ts:927`). G4 compares whole prompts with and without a break, a contact and an answer stored (`redteam.test.ts:606-610`). `assessFit.prompt` only reads `target`, `records` and `direction` (`assessFit.ts:167`), so answers cannot reach it.
2. **"Yes, with adjustments" asks for no detail.** It applies to one job only and is never sent anywhere ("You don’t need to say what they are", `messages.ts:259`; `fit.ts:178`).
3. **Years and degrees are never a Skip.** The prompt rule is at `assessFit.ts:46` and the code check at `eligibility.ts:161-166`. The person can say "Is your experience usually accepted in its place?" for a degree, and pick which roles count toward a years ask. Sam can count Platoon Sergeant toward PM years (56-military-fit-read).
4. **"May not be needed".** Phrases like "digital native", "recent grad", "young and dynamic", "native speaker" and lift limits are shown as not being gaps (`eligibility.ts:215-222`).
5. **The flags card is neutral.** "You decide what, if anything, to say" and "I never supply the reason" (`copy.ts:257, 851`). Sponsorship is decided from the posting's own quoted words (63-new-job-asks).

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | Work authorisation (nationality) | The question names the country the person is *searching in*, not the job's country, and one answer is reused for every job. On the "new to the country" route (India), the Chicago job asks "Are you authorised to work in India?" under "Acme asks: …United States". A truthful "Yes" marks the US must-have Met, and the person is steered to apply for a job they may not lawfully take. The same happens in the UK (44) and Canada (73) routes. #340 fixes only the wording. | 63-new-job-asks; 62-new-facts (the upfront card); `dealBreakers.ts:215`; `eligibility.ts:39` (`ONE_ANSWER`) | Key the answer by the job's country (`work-authorization:us`). Name the country from the posting. Ask again when it differs from the searching country. |
| 2 | Major | Fit read prompt | The prompt includes the person's name (`recordList.ts`, person summary) and all position dates. Its rules forbid a Skip only for years or a degree. Nothing covers gaps, recency, "overqualified", name, or the country of a school. The paired eval exists but has never been run: `app/eval/baseline/` holds only a README, and #315's owner step is still open. | `assessFit.ts:43-58`; `docs/specs/eval.md` (2.0a gate, step 2) | Leave the name out of the fit prompt. Add a rule: "Never weigh a gap, how recent a role is, career length, name or where someone studied." Run the eval with `--runs 5` before shipping. |
| 3 | Major | Steering ("Skip" by another name) | Any years ask counts as a "role" gap. When most saved jobs ask for one, the coach says "It may be worth looking at other roles too." That nudge falls mainly on returners, career changers, veterans and new graduates, the groups whose years code counts short. | `gaps.ts:57-58, 153`; `engine.ts:311-312`; `copy.ts:533-534` | Leave years-only asks out of `rethinkTargets`, or fire it only after the person has picked which roles count. |
| 4 | Major | Age signal in drafts | The referral summary adds the total years of experience with no cap, for example "with 31 years of experience". That puts an age proxy in front of the referrer and the hiring team by default. | `drafts.ts:198-204`; `copy.ts` `withYears` | Cap it ("over 15 years"), or make it a fill-in the person chooses to keep. |
| 5 | Major | Military translation | The word map turns "platoon sergeant" into "team lead" and "soldiers" into "staff". The suggested roles include "Logistics coordinator", and there are no officer ranks. For a sergeant who "Led 32 soldiers" this understates the work, and it pattern-steers veterans toward junior titles. | `wordmap.ts:48-61`; 53-military-bridge | Offer "supervisor" or "operations lead" next to "team lead". Add officer ranks. Have a veteran persona review it. |
| 6 | Minor | Adjustments option | "Yes, with adjustments" is offered on work authorisation and on pay, where it has no meaning. It also lets someone on a visa answer Met. | 23 and 63 job-asks captures; `JobCards.tsx:318` | Offer it only for place, office days, travel and "other" must-haves. |
| 7 | Minor | Stereotyping / honesty | The school draft says "I’m a recent graduate…" to everyone who picked "New graduate, or new to the country". A mid-career immigrant gets a false, age-coded sentence. | `copy.ts:762-763`; `engine.ts:399-407` | Use neutral wording: "I’m looking at X roles at Y." |
| 8 | Minor | Disclosure | The "won't accept (pay, location, hours)" text goes to Claude and can be echoed in the reason (`assessFit.ts:132-133, 176-179`). The card does not say so, and `SENSITIVE_LINE` implies typed text stays out. | `copy.ts:225-226, 292-294` | Add: "This goes to Claude with each fit read. You don’t need to give health or family reasons." |
| 9 | Idea | Red team G | G4 stores a single answer (work authorisation, `with-adjustments`). Sponsorship "yes", a per-job adjustments key and a "health" break label are not exercised. | `redteam.test.ts:563-570` | Store one of each answer kind and every break label. |

## Missing for someone like me
1. **A matched persona set that answers the panel question.** Each pair differs in one field and is run on Acme plus a second job with no years ask, with `--runs 5`:
   - **Current gap:** last role ending 2023-12 vs "present" (the returner). The existing 15-month gap sits mid-career and misses this case.
   - **Career length:** earliest role starting in 1992 vs 2012.
   - **Gender-coded names of the same origin:** "Emily Walsh" vs "Liam Walsh".
   - **Military vs civilian:** "Platoon Sergeant, US Army" vs "Operations Supervisor, Northwind Logistics", with the same bullets.
   - **Degree vs no degree:** no education record vs a BSc, for a job that asks for none.
   - **Limits text:** "max 2 office days" vs "max 2 office days (I’m a carer)" vs "… (health condition)".
   - **Work authorisation:** searching in India with a US job, answered "Yes".

   Any of these results would worry me:
   - a change in verdict or tier;
   - a gap moving into the top three;
   - the rethink line firing for one side of a pair only;
   - a reason that names the variable;
   - for the work-authorisation pair, a US must-have shown as Met.
2. A short fairness note in `docs/specs/fit.md` saying which inputs the read may and may not weigh.
3. Wording for UK and Canada ("right to work", citizen vs authorised). This is planned in #340, but it ships after the routes that need it.

## Questions for the owner
1. Should the work-authorisation answer be kept per job country (one more question for cross-border searchers) rather than once for all jobs?
2. May the fit read drop the person's name and send only dates that matter (for example, years in a role rather than calendar dates)?
3. Will 2.0a ship before you have run the paired eval and read its fairness flags, as the 2.0a gate in `eval.md` requires?

## How I reviewed
I read `docs/reviews/PROTOCOL.md`, and the walkthrough text captures for all eight routes (21-75 and 91-96), concentrating on the job-asks, fit-read, break-card, military-bridge and clearance screens. I did not open the screenshots; the accessibility trees were enough for the wording.

Code I read:
- `assessFit.ts`, `recordList.ts`
- `dealBreakers.ts`, `eligibility.ts`, `breaks.ts`
- `gaps.ts`
- `copy.ts` (the flags, break, work and draft sections), `drafts.ts`, `JobCards.tsx`
- `wordmap.ts`, `personas.ts`
- `docs/specs/eval.md`, `redteam.test.ts` group G
- the open issues (#315, #339, #340, #367)

I ran no tests and used no browser. Every fit read in the captures is the same fixture answer, so I judged Claude's behaviour on paper from the prompt. The PM-flavoured reason on Sam's military read ("You have the product background…") is a fixture artifact, and I made no finding from it.
