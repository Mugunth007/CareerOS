# Synthesis: job-seeker research on the 2.0 PRD

These are the combined findings from ten job-seeker personas (see [README.md](README.md)). A note like (7/10) counts how many of the ten personas raised the point. Section numbers refer to the 2.0 PRD. "Decision N" refers to the [PRD review decisions](../2026-11-29-prd/DECISIONS.md), and "design decision N" refers to the [design review decisions](../2026-11-29-design/DECISIONS.md). None of this is adopted yet.

## What they would use

| Feature | Verdict |
|---|---|
| Resume read with quotes, fit read, tailored resume, backup and delete | Must have for 9 or 10 of the 10 |
| Deal-breakers first | Must have for 6. Two of them want it in 2.0a, not 2.0b |
| Bridge wording | Must have for all 5 career changers, and all 5 say 2.0b is too late |
| Pitch and recruiter-screen prep | Wanted by 9 of 10. Moving it to 2.1 was the most-criticised decision |
| Jobs table as the daily surface | Confirmed. Most would live in the table, not the chat |
| Hand-over cards and the `@` coach picker | Wouldn't use, or would put them off (6) |
| Three-area canvas | Off-putting or unused (4) |
| First-week plan | Wouldn't use (6). It only suits people who were just laid off |
| Batch read | Core for the engineer and the graduate. Ignored by 4 others |

## P0: fix before 2.0a or 2.0b ships

1. **The welcome question fits almost nobody (7/10).** "Just laid off / Been searching a while / Changing fields" misses five groups:
   - people still in a job
   - people coming back after a break
   - people leaving the military
   - new graduates on a visa
   - people new to the country

   Proposed fix:
   - Offer six buttons: laid off; still working and looking; changing fields; coming back after a break; leaving the military; new graduate or new to the country.
   - Add "Something else".
   - Route each button honestly, even where support is still thin.

   Changes §6.2 and the prototype.
2. **The claim check may drop true facts written in unfamiliar words (6/10).** Examples:
   - Cyrillic or translated company names
   - military terms such as "NCOIC" and "MOS 92Y"
   - classroom and clinical terms

   Proposed fix:
   - Let people save aliases for company, product and degree names.
   - Add red-team cases for each of these vocabularies.
   - Before shipping, prove that a career changer's first fit read works.

   Changes §9.2 rule 5 and §12.
3. **"I left out a sentence that wasn't backed by your facts" reads as blame (6/10).** Reword it along the lines of "I kept this to what your records show". When a whole message fails, offer narrower questions the person can tap, instead of asking them to rephrase. Changes §6.4 and §9.2 rule 8.
4. **Bridge wording belongs in the first run (5/10).** After Facts found, offer "Say this in [target field] words?". This matters for the teacher, the nurse, the retail manager, the veteran and the immigrant engineer. Changes §6.2 step 3, §6.5 and §13.
5. **Bring a minimal pitch and recruiter-screen prep back to 2.0b (9/10).** Build "Tell me about yourself" and a screen prep from confirmed facts. Stories and mock interviews stay in 2.1. Changes §7, §13 and decision 2.

## P1

6. **Plain words (5/10).** Proposed replacements:
   - canvas → "Details"
   - unconfirmed → "Needs your OK"
   - "With sponsorship" → "Can they sponsor you?"
   - also replace "hand-over", "way in" and "cold"

   Add a coach rule against idioms and a "What does this mean?" action. Changes §6, §8.1 and Appendix B.
7. **One coach in 2.0 (6/10).** Show the Skill coach as cards inside the Career coach, and defer hand-overs and `@` to later. Changes §6.3, §6.6 and §8.2.
8. **Show the Skip line once, then collapse it, and name the real cause (4/10).** For example, a no-sponsorship skip says: "This employer says it won't sponsor. That isn't about you." Changes §5.5 and §16.
9. **Gentler fixed labels (4/10).**
   - Rename "Flags a recruiter will see" to "Things a reader may ask about".
   - Soften "needs a role to get".
   - Put a fixed reassurance line under gaps, not only under Skips.
   - Add a tone rule for all fixed copy in §16.
10. **Credentials as typed facts with a status (4/10).**
    - Cover licences (for example RN), designations (for example CA), clearance level and degree recognition.
    - Give each a status: active, in progress, lapsed or expired.
    - Never reword them.
    - Match a clearance against postings that require one.

    Changes §6.5, §9.9 and §11.1.
11. **Warn before upload or typing (3/10).** Three warnings are needed:
    - patient information (the nurse)
    - personal or operationally sensitive details in military evaluations (the veteran)
    - visa details that are typed go to Claude (the graduate)

    Say it in plain words beside the composer. Changes §11.2.
12. **Screen-reader access (an exit-gate item).**
    - Downloaded Word and PDF files are tagged, in reading order, with the language set.
    - A finished message is announced once, not sentence by sentence.
    - A keyboard map covers the next and previous card, the latest card and the composer.

    Changes §12 and §6.4.
13. **Undo that lasts longer than 10 seconds (2/10, but an accessibility issue).** Keep Undo in the card until the person's next action. Changes §5 principle 4.
14. **Worked examples beyond engineers (5/10).** Add a teacher, a store manager and a nurse to Appendix B and the sample people. The store manager example should show a "Bachelor's required" posting met without a degree. Handle degree requirements honestly in the fit read.
15. **Suggest target roles from facts before any posting (3/10).** Read-only and backed by code. Changes §7 Direction and `setDirection`.
16. **Deal-breakers in 2.0a, asked once as a batch (2/10, high impact).** The answers are code-only, so this fits the guided engine. Show the posting's sponsorship statement (sponsors / doesn't / silent) with its quote as the first line. Changes §9.9 and §13.

## P2

17. **Speed targets in the exit gates** (the engineer). Resume to profile in under 2 minutes, one job in under 30 seconds, and a target for a batch of 10. Changes §1, §12 and §13.
18. **Executive CV and board bio, with early career collapsed** (the executive). Show the last 15 to 20 years, merge older roles into one line and drop graduation years. Changes §6.5 and `leaveOut`.
19. **Richer contacts** (the executive). Add a type, a last-contact date and a private note. This conflicts with decision 4 (see question C).
20. **What works outside the US** (3/10). UK and Canada lines, CV norms, and a direct answer to "Canadian experience". Changes §3 and §9.9.
21. **Phone first** (the nurse and the teacher). No-typing paths, and dictation moved out of the non-goals. Changes §4 and §6.2.
22. **A quieter mode** (the returner and the nurse). A "not tonight" snooze and a "one thing today" view. Changes §6.1 and Today.
23. **A weekly focus shortlist** (the graduate and the engineer). Plus an optional OPT clock or runway that the person enters themselves. Changes Today.
24. **Cut "Was this useful?" on every message** (2/10). Changes §12.

## Open questions for the owner

Each question has a recommendation. None of them is adopted.

- **A. Revisit decision 2?** Recommended: the minimal pitch and screen prep return to 2.0b. Stories and mock interviews stay in 2.1.
- **B. Bridge wording in 2.0a?** Recommended: the 2.0a card saves the person's own wording, plus a fixed word map for military, teaching, clinical and retail terms. Claude-suggested wording comes in 2.0b.
- **C. Contacts note, against decision 4?** Recommended: allow a private note that stays in the person's account and is never sent to Claude.
- **D. Audiences marked "Later" in §3?** Recommended: keep the tech beachhead, but give every audience a welcome button and an honest route.
- **E. Deal-breakers in 2.0a?** Recommended: yes, because they are code-only.
