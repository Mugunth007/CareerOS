# Oleksandr Bondarenko (mechanical engineer, 18 years in Ukraine, Calgary, permanent resident): review of CareerOS 0.1.4 (2.0a dev build)

## Verdict
I would try it, but I would not trust one answer yet. The work-permit question asks about the wrong country, so the fit read can say "Met" for a requirement I do not meet. The plain English is mostly good, and the "Needs your OK" facts and the honest "Apply, with a referral" read are things I value. The tool also does not yet say what it does with a foreign degree or foreign experience, and that is my main worry.

## What works
- Every fact shows its source words and stays "Needs your OK" until I confirm it (62, 72). Engineers want this.
- The Work permits card comes before any job and says "I ask once" (62). It also says the answer "never goes on your resume".
- The fit read puts "Deal-breakers, checked first" and "Sponsorship" above the verdict, with the job's own words (64). The verdict is plain: "Apply, with a referral". There is no score.
- "Degree recognition" is a credential type, and the status field says "A credential in progress is never shown as held" (`app/src/features/chat/copy.ts` line 898 onward). This is exactly my situation, and the rule is right.
- The first-run lines are short: "We can go one step at a time", "You don't need to say why" (61, 63).

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | Work permits | The question asks "Are you authorised to work in Canada?" (or India). The job asks about the United States. I answer "Yes", and the fit read prints "Legally authorized to work in the United States without sponsorship · you said yes **Met**". That is false for me. The answer is then kept for every job. It would also be a false "Met" for a person who looks at a US job from abroad. | 73 (lines 69-74), 74 (line 99), 65. Spec: `docs/specs/chat.md` line 131 says the question names the searching country, not the job's country. `authorisedIn` is in `copy.ts` line 141. | Compare the job's country with the question's country. If they differ, ask about the job's country, or do not mark "Met". Keep the stored answer per country. I am not certain how it behaves when a real posting is in the searching country; I judged the captures only. |
| 2 | Major | Draft | "Draft a note to your school" writes "I'm a recent graduate looking at … roles". I am not a recent graduate. The button is offered to everyone who picks "new to the country". This is a claim about me that I did not give. | `copy.ts` line 762 (`schoolAsk`). `chat.md` line 185 offers the button for the whole route. 65 shows the button. | Ask first, "Did you graduate recently?". Or use neutral words: "I'm new to the field here". For a newcomer, offer a note to a newcomer service or professional body. |
| 3 | Major | Degree and licence | The offer is one line: "a degree recognised here, add it in Profile with its status". I do not know what "recognised here" means. There are no steps (who assesses it, how long), no names for the licensing body, and no word on a regulated profession. In my case, a Canadian engineering regulator (the PEng licence) matters. The Status list has Active, In progress, Lapsed, Expired. There is no "Applied" or "Assessed, equivalent to …". | `copy.ts` lines 130-131, 899-905. The offer shows in 62. Facts show "BSc, Lakeshore University" with no recognition status. | Give "recognised here" a plain meaning. Add a status such as "Applied" and an "Assessed as" line. Give one honest sentence on what CareerOS cannot say about assessment. |
| 4 | Major | Foreign experience | I saw nothing that treats years abroad as real experience. Nothing says "Canadian experience" is not a deal-breaker, or how a posting that asks for it is read. I cannot tell whether the checks would drop a fact because its company name is foreign. The only captures use US names (Northwind Labs, Acme). The known limit B10 (Cyrillic lower-case employer) is open. The "Years of experience" check counts from dates, which may help. | `docs/specs/honesty.md` line 79. `redteam.test.ts` line 254 is marked as failing. I saw no Ukrainian or translated-name capture. | Test a resume with Cyrillic and transliterated names, and say the result in the spec. Add one sentence to the fit read when a posting asks for local experience. I did not test this. |
| 5 | Major | Degree requirement | A degree requirement is only a gap. The question "Is your experience accepted in its place?" is not built. It is open as #245. | Issue #245. | Raise its priority for this route. |
| 6 | Minor | Plain English | I would ask what these mean: "no worries" (`copy.ts` lines 761, 772), "applying cold" (`chat.md` line 185), "A direct ask gets more answers", "The nearest you have to one of their asks", "Skip this one" and "Yes, with adjustments". I may misjudge good advice because of this. | 65, 64, 63. | Use "if you do not know anyone, that is fine". Say "the closest match to what they want". Say what "adjustments" means, for example "if some change is possible". |
| 7 | Minor | Work permit wording | "Authorised" and "authorized" are mixed. "Will you need them to sponsor you?" is asked before it says what sponsor means. "Yes" to authorised is not the same as a permit that needs renewal. A permanent resident (like me) may answer correctly, but a person on a temporary permit has no way to say "until 2027". | 63 vs 64 text. | One spelling per country. Add a short help line for sponsor. Consider a "limited" answer. |
| 8 | Minor | Draft | The note says "Hi first name," and "your name" as filler to fill by hand. It is clear, and the checks list is useful. It uses no facts, so it works for me. | 65. | Keep. |

## Missing for someone like me
1. A right-country work authorisation check (finding 1).
2. Steps for degree and licence recognition, with a status for "applied".
3. A plain statement that years abroad count, and how a posting that asks for Canadian experience is handled.
4. Proof that foreign company and product names are kept as true facts.
5. A note to a newcomer service, not a school (finding 2).
6. A glossary of terms in one place.

## Questions for the owner
1. Should the work-permit answer be stored per country, and should the question follow the job's country?
2. Should "Draft a note to your school" be offered to everyone on this route, or only after the person says they graduated recently?
3. Do you want a Canada-specific line (credential assessment, regulators) before #340 ("UK and Canada country lines")?

## How I reviewed
I read `docs/reviews/PROTOCOL.md`, the open issues list (`gh issue list --state open`), walkthrough captures 61-65 (India) and 71-75 (Canada), `app/src/features/chat/copy.ts`, and `docs/specs/chat.md`. I did not open the screenshots. I did not use the browser. I did not read `my-trial/`. I did not read the `app/src/ai/tasks/` prompts, so I judged what Claude would write from the copy and the specs only. The fixtures describe a US person (Jordan Rivera, Northwind Labs, Acme), so I could not see how a Ukrainian resume or Cyrillic names are handled. Findings 1 and 2 come from captures and code, and finding 4 is on paper only. Related open issues: #245 (degree), #340 (country lines), #411 (notice period), #10 and B10 (alphabets). I found no open issue for findings 1 or 2.
