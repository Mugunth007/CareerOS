# M7 persona reviews (2026-11-30)

The persona reviews M7's issues ask for, run on paper against branch `feat/m7-claude-coaching` (copy, prompts, checks, specs and fixtures; no live app). Each finding was tagged blocker, fix now or later. Blockers and fix-now findings were fixed in the same PR; later ones are in the follow-up issue.

| Issue | Persona | Verdict |
|---|---|---|
| #338 Screen prep | recruiter | Not ready as first written: the pay line, the content filter and two lines. All fixed. |
| #344 Drafts | recruiter, enterprise-director (hiring manager) | Fine to ship; the hiring manager would act on both drafts. |
| #339 Returners | career-returner | Kind and mostly right; one mismatch in the explain-break shape. Fixed. |
| #340 UK and Canada | global-cv-specialist, nhs-ward-manager, immigrant-engineer | Broadly right; several lines too flat or partly US. Fixed. |
| #342 Distress | wellbeing-psychologist | The ten outcomes right as scripted; the push and promise lists too narrow and too blunt. Fixed. |

## Fixed in this PR
- **Screen prep (blocker).** The person's lowest figure read as "your answer" and would anchor them below the band: it is now "Your walk-away figure: … It is the lowest you’d take, not what you ask for: keep it to yourself."
- **Screen prep.** The pay filter dropped any figure, so "$2.4M ARR" could never appear in an outline: only money beside a pay word is dropped now. The code-topics filter dropped payments questions ("authorization rates", "Apple Pay"): narrowed. "You can start in Can start now." and "The posting: The posting doesn’t say." read whole now. The general questions add salary expectations (pointing at the pay line) and "Where are you in your search?". The currencies-differ line says to set a figure in the job's currency.
- **Drafts.** A Claude-worded slot must keep every figure its fact gives, else it keeps the template's sentence.
- **Returners.** The explain-break shape needs no reason ("I took time away from [when] to [when]…"), with the reason and what they did as optional extras; "Many people say it once…"; returnship lines say "Some lead to…" and that programmes are often for particular fields; part-time is "build back up at your pace".
- **UK.** Right-to-work help names British or Irish citizens, settled or pre-settled status and visas, and that the employer checks documents; notice is "often one to three months", NHS notice set by length of service, check probation terms; pay names salary before tax in pounds, day rates, NHS bands, pension and allowances. The UK CV lines are "often two pages, unless the employer says otherwise", "Most UK employers don’t expect…", equal opportunities forms are separate and optional, registration numbers (NMC) go on the CV, and supporting statements give a real example for each essential criterion.
- **Canada.** "Canadian experience" is plainer, points regulated fields to the provincial regulator and others to credential assessment, and says Ontario employers may not require it, as general information. Two weeks' notice is common. Pay is before tax. EI is named. `SPONSOR_HELP` no longer says "OPT".
- **Distress.** `DISTRESS_RULES` no longer asks Claude to acknowledge again, and bars labelling, comparing and "should". `PROMISES` and `PUSHES` catch the common toxic-positivity phrasings ("things will get better", "you'll be okay", "hang in there", "stay positive"…), and a sentence that lifts a push off ("You don’t have to keep going today", "Applications can wait") passes. The fixtures drop assumed durations and times of day, and add a "relieves" case.

## Later (follow-up issue)
- Referral ask: a line on why the person fits the role, one voice for the forwarded summary, and the resume or requisition the referrer needs.
- Follow-up: a real update rather than an achievement already on the resume; replace "Is there anything else I can send to help?" with a plain line on availability.
- Returner routes: a refresher or credential-update route, and "check your professional body's return-to-practice rules"; NHS nurses return through the NMC Return to Practice route, not a paid placement.
- Distress rules: no "at least" or comparisons, no probing questions; check the "talk to a professional" line isn't overused.
- Country lines: Canadian notice minimums by province; UK probation notice.
