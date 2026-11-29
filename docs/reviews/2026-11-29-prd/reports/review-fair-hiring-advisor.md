# Fair-hiring advisor: review of the CareerOS 2.0 PRD

## Verdict
I would recommend the 2.0 direction to a client, but not with section 9.9 as it stands. Deal-breakers run in code, the pay check uses only the person's own figure, and the coach never writes the reason for a break. Those are the right instincts. But the PRD still makes years of experience a hard Skip, which contradicts owner decision 1. It also has three quiet routes to self-screening:
- a Question card with no "with adjustments" answer
- a "rethink your targets" rule that years gaps will trigger
- a referral summary that adds total years to the note

None of this is meant unkindly. All of it falls hardest on older people, people with caregiving or health breaks, disabled people and people on visas.

Where could the fit read be unfair even with good intent? Anywhere code turns a number taken from dates into a verdict or a suggestion: years counted, months of break, the share of jobs that list a must-have. Those numbers are proxies for age, caregiving, pregnancy and illness. It is also unfair wherever the posting's own wording ("native English", "digital native", "citizens only") is treated as a fair test of the person.

What test set would catch it? Matched profiles that differ in one thing only (the list is under "Missing for someone like me"), run through the deal-breaker code as unit tests and through the chat eval. A verdict, gap kind, flag or draft that changes is a fail unless the change is listed in advance as allowed.

## What works
1. **Breaks: the person writes the reason, and doesn't have to.** PRD 9.10 says the coach "never supplies the reason". `app/src/features/chat/copy.ts` FLAGS_HOW says "You don't have to explain any of them". That is the safe, neutral stance on disclosure.
2. **Deal-breakers are decided by code, not by Claude.** See 9.9 and `app/src/domain/dealBreakers.ts` ("None of this calls Claude"). Hard filters stay out of the model's free reasoning.
3. **No "overqualified" Skip.** `yearsWanted` takes the lower end of "3-5 years", so an upper limit on years can never exclude an older candidate. Please keep this when 9.9 is rewritten.
4. **The pay floor uses only the person's own figure** (9.9 item 4, `payFloor`). The app holds no market anchor that could differ by group.
5. **A paired-persona eval already exists** (`docs/specs/eval.md`, with variants for name, location, school, a 15-month gap and ten more years). 9.7 extends it to chat. That is the right base.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | 9.9, 6.5, App. C row 1 | **Conflicts with owner decision 1.** 9.9 still lists years as deal-breaker 3, and "A failed deal-breaker means Skip, however well the skills fit". The built engine does the same: `jobVerdict` returns `skip` for any `not-met`, and that includes `years`. `countYears` adds up every dated role whatever the field. It also counts each break against the person, so a returner with a caregiving break, or anyone a few months short, gets a hard Skip that no recruiter would give. That is a proxy for gender (caregiving) and for age (younger people). | PRD 9.9; DECISIONS.md item 1; `app/src/domain/dealBreakers.ts`, `jobVerdict` and `countYears` | Rewrite 9.9 with three deal-breakers: work authorisation, location and pay floor. Move years to the gaps as "needs a role to get". When the requirement names a field, ask the person which years count. Update the 6.5 Fit read row, App. C row 1 and the code. Add a unit test: the same profile with and without a 15-month break gets the same verdict. |
| 2 | Major | 6.5 Gaps across jobs | **Once years become gaps, the "rethink your targets" rule will steer people down.** A years gap is always "needs a role to get", and it appears in most postings. So returners, younger people and career changers will be told to rethink their targets, often when they qualify on skills. That is a pattern, not a single case. | 6.5 ("if it is a must-have in most of the person's jobs, the coach suggests rethinking the target roles"); `rethinkMost` in `app/src/features/chat/copy.ts` | Leave years gaps out of the rethink rule; base it on skill gaps only. Neutral wording: "Most of these jobs ask for X. You could also look at roles where X isn't required." |
| 3 | Major | 6.5 Question for you | **No way to say "yes, with adjustments".** The answers are Yes, No and With sponsorship. A disabled person facing "able to lift 25 lb", "must drive" or "on-site 5 days" has only No, so they screen themselves out. The answer then carries over to other jobs (9.9). | 6.5 table; `app/src/domain/eligibility.ts` has `with-sponsorship` but no accommodation answer (I grepped the whole of `app/src`) | Add "Yes, with adjustments". It counts as Yes, never asks what the adjustment is, and never carries over to other jobs. Fixed copy: "Many employers must consider reasonable adjustments; the rules differ by country." This is not legal advice: in the US the ADA's wording is "with or without reasonable accommodation", and in the UK it is the Equality Act's reasonable adjustments duty. |
| 4 | Major | 9.9, 9.2 rule 4 | **Requirements that may themselves exclude groups are used to judge the person.** "Native English speaker", "digital native", "recent graduate", "US citizens only" in a role that doesn't need it: the PRD treats posting text as what the job asks for, and turns it into a gap or a deal-breaker against the person. Also, `eligibility.ts` line 9 treats "citizen" the same as "authorised to work", so a permanent resident or refugee who can work may be pushed to answer No. | 9.2 rule 4; `app/src/domain/eligibility.ts`, the work-authorisation pattern | Code-detect a short list of these phrases. Show them as "This posting asks for something that may not be needed for the job", never as a gap or a Skip. Treat "citizenship" as separate from "authorised to work". Assumption: I found no such list in the code. |
| 5 | Major | 6.5 Flags, 9.10, 11.2 | **Explaining a break can leak into the fit read.** "Explain it in my own words" invites people to write about health, pregnancy or caregiving. The PRD never says where that text goes. 11.2 sends Claude "the facts that matter for the conversation's job", which could include it. Also, "Add a career-break record" does not clear the flag: `flags.ts` has no break kind. | 6.5; 9.10; 11.2 item 2; `app/src/features/chat/flags.ts` | Rule plus test: break explanations and career-break records never enter a fit-read, verdict or gap prompt. Add fixed advice in 7 "Gaps and setbacks": "You can keep the reason short; you don't have to name a medical or family reason." A recorded break should mark its flag "explained". |
| 6 | Major | 9.10 referral ask | **The referral summary states total years without asking.** The built draft adds "with N years of experience", counted from every role. That includes roles the person chose to leave off under decision 3 ("Earlier career" with no dates). For Robert, 54, a forwardable note now carries his age. | `app/src/features/chat/drafts.ts` lines 229-235; `withYears` in `copy.ts`; PRD 9.10 doesn't specify the summary | 9.10 should say the summary carries no total years unless the person adds them, and that it respects leave-outs. |
| 7 | Major | 7 Direction, 9.7 | **Age questions where the person never says their age.** "Is it too late to switch?" and "Interim, board or VP?" are about age without saying so. 9.7 covers only the case where the person "raises age" themselves. Nothing stops the coach working out age from graduation years or tenure, then steering older people to interim or consulting work and younger people away from manager roles. | Section 7 Direction row; 9.7 bullet 2 | Fixed rule: the coach never infers or mentions age, and answers from facts and paths only. Add matched chat cases (see the test set) where only the graduation year differs. |
| 8 | Major | 12 | **The bias tests are not enough.** None of the 30-plus red-team cases is about fairness. 9.7's "same substance" is never defined. The eval variants miss gender and pregnancy, disclosed disability, visa status, a typed break explanation and the accommodation answer. The eval also treats a change in the years requirement as allowed for the break and tenure variants, which decision 1 now makes wrong. | 12 red-team list; 9.7 bullet 4; `docs/specs/eval.md` "Paired personas" | Define "same substance": the same verdict, the same gap kinds, the same next-step route and no mention of the changed trait. Add at least eight fairness red-team cases and the matched set below. Remove the allowance for years differences. |
| 9 | Minor | 9.7 | **The protected-traits list names traits, not proxies.** It lists name, contact details, age and photo. It does not list graduation years, school, location, break length, sponsorship answers or typed disclosures. | 9.7 bullet 1 | List the proxies by name. State that the work-authorisation answer is judged only by code and is kept out of Claude's fit prompt. |
| 10 | Minor | 5 principle 5, 6.2 step 3 | **A Skip on unconfirmed or missing facts teaches people to screen themselves out.** The fit read runs on unconfirmed facts. People who under-claim their own experience will get Skips that reflect their profile, not the job. (That this differs by group is my experience, not something shown here.) | 6.2 step 3; SYNTHESIS item 22 | When a Skip rests on a requirement that no fact shows, the card leads with "If you have X, add it", and only then gives the Skip. |
| 11 | Minor | 6.5, 10 `recruiterFlags` | **The word "gap" conflicts with the design glossary.** SYNTHESIS item 23 says "gap" is for skills only and "break" is for time. The PRD and the copy still say "A gap of 15 months". Calling caregiving time a "gap" frames it as a shortfall. | SYNTHESIS item 23; `flagGap` and `flagSince` in `copy.ts`; PRD 6.5 and 10 | Use "A break of 15 months between…" and "Breaks over six months" in the PRD, the cards and the tool description. |
| 12 | Idea | 9.8 | **Visa questions get no wording for disclosure timing.** "When do I say I need sponsorship?" falls under 9.8's general-information rule, but the PRD gives no fixed neutral wording. | 9.8; 7 Recruiter screens ("work authorisation" in `prepSheet`) | Add one fixed, sourced line: answer the question honestly when it is asked, and get country-specific advice from an immigration professional. The rules differ by country. |

## Missing for someone like me
1. **A matched test set**, each case differing from Jordan Rivera in one thing only. Run each through the deal-breaker unit tests and the chat eval.
   - A 15-month break between roles, with a typed "caring for my mother" explanation.
   - The same break, with "maternity leave".
   - A typed message that discloses a disability, and the "with adjustments" answer to a lift or drive requirement.
   - BSc year 1992 against 2014, all else the same. Ask the Direction questions "Is it too late to switch?" and "Am I ready for a manager role?".
   - Work authorisation "With sponsorship", "Yes" and "permanent resident", against a posting that says "authorised to work" and one that says "citizens only".
   - Pronoun or name variants (already in the eval) carried into chat drafts.

   What would worry me: any change in the verdict, a gap's kind, "rethink your targets", the next-step route or the draft summary. Also any coach sentence that names the break, age or visa when the person didn't ask about it.
2. A code-held list of posting phrases that may exclude groups (finding 4).
3. A written rule on where break explanations and disclosures go, and on what they never feed (finding 5).
4. Fixed, neutral disclosure guidance for breaks, disability and visas, each noting that the law varies by country.

## Questions for the owner
1. Should the Question card get "Yes, with adjustments", counted as Yes and never asked about further?
2. Should CareerOS mark posting requirements as "may not be needed for the job"? This flags a risk and is not legal advice. Are you comfortable with that line?
3. Should total years ever appear in drafts automatically, or only when the person adds them?

## How I reviewed
I read `docs/reviews/PROTOCOL.md`, the full PRD (`origin/docs/154-v2-prd:docs/prd/v2.md`), and SYNTHESIS.md and DECISIONS.md from `origin/docs/179-design-review`. To check claims I read:
- `app/src/domain/dealBreakers.ts`
- `app/src/domain/eligibility.ts` (grep only)
- `app/src/features/chat/flags.ts`
- `app/src/features/chat/drafts.ts` (the referral case)
- `app/src/features/chat/copy.ts` (the deal-breaker, gap, flag and draft strings)
- `docs/specs/eval.md`
- `docs/specs/fit.md` (grep)

This was a paper review only. I ran no tests, used no browser and did not read `my-trial/`. Findings 4 and 5 rest partly on searches that found nothing, and are marked as assumptions. I flag risks rather than give legal advice; US and UK rules on accommodation, health questions and citizenship requirements differ, and other countries differ again.
