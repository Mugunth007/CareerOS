# New graduate on F-1/OPT (Li Wei): review of CareerOS 2.0a dev build (app/package.json 0.1.4)

## Verdict
I would use it, but only for the sponsorship question, and I would not trust it yet to keep me calm about the clock. It asks "Will you need them to sponsor you?" once, quotes the posting's own words, and blames the employer instead of me when a posting won't sponsor. That is the first tool I have seen that does this. But it doesn't know OPT exists, there is no 90-day clock, and the "school note" is a small side button, not a plan. So I would still be afraid and still apply to everything.

## What works
1. **Sponsorship is asked first and shown beside the posting's words.** File 23 shows "Will you need them to sponsor you?" with "Doesn't sponsor: 'You must be legally authorized to work in the United States without sponsorship'". The code sorts sponsorship before every other question (`domain/dealBreakers.ts` line 359).
2. **A sponsorship skip names the employer.** `EMPLOYER_SKIP` in `features/messages.ts`: "This employer says it won't sponsor. That isn't about you." Under `SKIP_LINE`, a skip means the posting "asks for things your facts don't show yet" and "isn't a verdict on you". This is the sentence I'd need to read to feel a skip is not a closed door.
3. **I answer once.** "Your answer carries over to other jobs that ask the same, and never goes on your resume." The Work permits card in my route asks both questions up front (chat.md line 44). A person like me would not have to re-enter a visa status 40 times.
4. **Typing "visa", "OPT" or "H-1B" gets a privacy line.** `SENSITIVE_WORDS` and `SENSITIVE_LINE` say deal-breaker answers are never sent to Claude. I would believe this one.
5. **Work authorisation and sponsorship are two questions.** I am authorised to work now (OPT) but will need sponsorship later. The two questions let me say exactly that.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Sponsorship | When a posting says nothing about sponsorship and I answer "Yes, I need it", the check counts as Met, so the job can read "Apply". The row says "The posting doesn't say · you need sponsorship". The read never warns me that this is a risk. That is the most common case for a student. | `dealBreakers.ts` line 237 (`needs && posting.says === 'no-sponsor' ? 'not-met' : 'met'`); `SPONSOR_SAYS.unknown` | Show "Not stated: ask the recruiter before you spend an evening on this" as a next step. Don't turn it into a skip, since that would invent a fact. |
| 2 | Major | New-grad route / clock | Nothing in the app knows OPT, STEM OPT, the F-1 or a deadline. Searching `copy.ts` finds no OPT or 90-day text; the only hit is the privacy regex. For me the clock is the whole problem. | grep of features, `domain/country.ts` | Offer a Work permits line, in my words, for "my permission ends on": stored with my answers, never sent to Claude. Then tell me how many jobs one week can fairly hold. Check this against open issues #361 and #364 first; neither is about this. |
| 3 | Major | Fit read honesty (assumption) | I cannot tell how the fit read handles "authorised: Yes" for time-limited OPT when a posting says "no sponsorship now or in future". The walkthrough has only the "No, I don't need sponsorship" answer path. Answering "No" avoids the skip, so a scared student might pick it to see "Apply". | Files 24 and 64 ("You said: No."); `dealBreakers.ts` lines 208-213 | Add a plain line under the sponsorship buttons: "Say Yes if you will ever need an employer to file for you, including after OPT". Today the Yes/No hides this. |
| 4 | Major | Walkthrough fixture | The route-61 pack has me in India applying to Chicago; I'm asked "Are you authorised to work in India?" next to a US "without sponsorship" posting (file 63). The fixture is also a senior PM with a $2.4M ARR story, not a new graduate. So I could not see my own case: no projects, internships or coursework as facts, and no tailored resume. | files 62, 63 and 64 | Re-take 61 to 65 with United States and a thin data-science profile. The picture of the US route comes only from 23 to 24 and the copy. |
| 5 | Minor | School note | "Draft a note to your school" appears only after I open "who do you know?" (`engine.ts` lines 399-407, 590-600). The note reads "I'm a recent graduate looking at ${role} roles at ${company}. Do you know any alumni who work there?" (`schoolAsk`). It suits an F-1 student: the career office, alumni and professors are my only network. But the way in is buried one step behind a different note, and it says nothing about asking alumni who got H-1B sponsorship at that firm. | `copy.ts` line 762; file 65 | Put the school note first on `mood-new`. Keep it a request for a name only, not a sponsorship question. |
| 6 | Minor | Fear-driven applying | The fit read says "Apply, with a referral" and offers three next buttons (a note, Open, Tailor a resume). I get one verdict per job but nothing about how many jobs to apply to. The "skip" idea works job by job; it does not give me a count per week. | file 24; PROTOCOL promise 2 | Add "x of your jobs read: y worth applying to" on the Jobs list, if no score is implied. |
| 7 | Minor | Wording | "Yes, with adjustments" on "authorised to work in the US?" means nothing for a visa holder, and the spec's "With sponsorship" answer (fit.md line 18) is gone from the screen (chat.md uses `SPONSOR_CHOICES` Yes/No only). The line "You don't need to say what they are" does not help me. | file 23; `messages.ts` lines 246-251 | Hide the adjustments choice on the work-authorisation question. |
| 8 | Minor | Read on paper | "Fit read" rests on facts all marked "Needs your OK". A student with only school and internship facts would see mostly "needs your OK". It's honest, but anxious people read it as "not good enough". | file 24 "Some facts this read rests on aren't confirmed yet" | Say "Confirm these two facts to firm up the read" with a button. |

No open issue found covers findings 1 to 3 (checked `gh issue list --state open`). #245 (degree requirement) and #244 (batch questions) are adjacent. #244 would help me, because sponsorship is asked once for a batch of jobs. I would raise its priority.

## Missing for someone like me
1. A count: how many jobs per week, and which to skip first, against my OPT end date.
2. A sponsorship-unknown flag (finding 1), as it's the commonest case.
3. A way to record OPT/STEM OPT and its end date as a private answer (finding 2).
4. Projects and coursework as facts: I could not see whether class projects are offered as evidence, since the fixture is senior-PM only.
5. A short "how sponsorship works" note. `TERMS.sponsor` in `messages.ts` line 115 is one sentence and doesn't say what the employer files or when.

## Questions for the owner
1. Is OPT/F-1 support in scope for 2.0a, or is this an "international student" persona for a later release? If it's in scope, finding 2 comes first.
2. Should a posting that is silent on sponsorship ever lower the verdict (honest: it is an unknown, not a fact), or only add a next step?
3. Can the Work permits card name the end of the permission window without that date being sent to Claude?

## How I reviewed
I read PROTOCOL.md, the walkthrough README and captures 61 to 65 and 23 to 24, and open issues. I also read `engine.ts` `wayIn`, `draftTurn` and the `draft-school` case, `messages.ts`, `domain/dealBreakers.ts`, `copy.ts`, and parts of fit.md and chat.md. I did not use the browser or look at screenshots. Claude's answers come from fixtures. What Claude would write from `ai/tasks/` I judged on paper only (assessFit and readPosting prompts, tests only). Everything here about the running screens comes from the text captures. I did not read my-trial/.
