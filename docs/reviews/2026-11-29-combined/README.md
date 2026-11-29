# The 2.0 PRD feedback, merged and ranked (29 November 2026)

This file merges two reviews of the 2.0 PRD (`docs/prd/v2.md`, PR #155) into one ranked list:

- **The expert review**, items E1 to E27, in `docs/reviews/2026-11-29-prd/SYNTHESIS.md` (PR #182). The owner's 12 decisions on it are D1 to D12, in that folder's `DECISIONS.md`.
- **The job-seeker research**, items U1 to U24, in `docs/reviews/2026-11-29-ux/SYNTHESIS.md` (PR #184).

Duplicates are merged into 16 items. "Decided" means an adopted decision already covers the item. "Decision A" to "Decision E" are the owner's new answers, in [DECISIONS.md](DECISIONS.md). The PRD is not changed yet.

**The main finding: experts and users mostly agree.**

- The experts found that the PRD no longer matches what's built, and that it breaks its own privacy and safety promises.
- The users found that it is written for laid-off engineers, and that people changing careers get translation help too late.
- Only two adopted decisions are disputed: D2 (interview prep in 2.1) and D4 (contacts with no notes). Decisions A and C now amend both.

## P0: before 2.0a ships

1. **Rebaseline the plan and run the spike** (E6, E7, U17; decided, D1).
   - Rewrite the phases around what is built.
   - Open the phase 0 issue with exit criteria in numbers.
   - Add speed targets: under 2 minutes from resume to profile, and under 30 seconds per job read.
2. **Make the privacy promises true** (E1, E2, E3, E25, U11; decided, D3 and D4).
   - Code strips deal-breaker answers before anything goes to Claude.
   - Rewrite PRIVACY.md for 2.0.
   - The coach sees contacts as an ID and a company only.
   - Show a plain warning wherever people type sensitive things: visa status, patient information, military evaluations.
3. **Safety** (E4, E5, E9; decided, D8).
   - Messages that match the crisis list are never sent to Claude.
   - Pasted or fetched text can't steer the coach's tools.
   - Comfort sentences in distress replies are exempt from the claim check.
4. **The claim check must not drop true facts or blame the person** (U2, U3, E17, E10).
   - Let people save aliases, and normalise Unicode, so foreign, military, clinical and classroom terms survive.
   - Add red-team cases for each of those vocabularies.
   - Reword "I left out a sentence…" so it doesn't read as blame.
   - Make no public "every sentence is checked" claim until all of this passes.
5. **The welcome question must fit everyone who arrives** (U1, E16, E17; decided, D6 and decision D).
   - Buttons: laid off or made redundant, still working, changing fields, coming back after a break, leaving the military, new graduate or new to the country, and "Something else".
   - Each button routes honestly.
6. **The accessibility gate** (E11, E23, U12, U13; decided, D7).
   - An exit gate in every phase.
   - An announcement contract: a finished message is announced once.
   - Tagged Word and PDF exports.
   - A keyboard map.
   - Undo lasts until the next action.
   - A real screen-reader user confirms each phase.
7. **Fold in the design decisions and fix the contradictions** (E8).

## P1: scope and the core experience

8. **Translation help, early** (U4, U10, U14, U15; decision B).
   - Bridge wording in the first run of 2.0a.
   - Credentials as typed facts with a status: licences, certifications, clearance, degree recognition.
   - Worked examples for a teacher, a store manager and a nurse, including someone with no degree.
   - Suggested target roles drawn from facts.
9. **When the pitch and screen prep arrive** (E12, U5; decision A amends D2).
   - A minimal "Tell me about yourself" and screen prep ship in 2.0b.
   - Stories and mock interviews stay in 2.1.
10. **One coach and a simpler screen** (E12, U6, U7).
    - The Skill coach becomes tools inside the Career coach.
    - Defer hand-overs and the `@` picker.
    - Use plain words, such as "Details", "Needs your OK" and "Can they sponsor you?".
11. **Deal-breakers and fairness** (U16, E14; decided, D9 and D10, and decision E).
    - Deal-breakers ship in 2.0a and are asked once, as a batch.
    - Show the posting's sponsorship line, with its quote.
    - Add the answer "Yes, with adjustments".
    - Treat "citizen" and "authorised to work" as different.
    - Add a fairness test set.
12. **The Jobs table as the daily surface** (E13, E22, U23; decided, D12).
    - Columns for date applied, reply and follow-up.
    - A batch ends with one sorted summary.
    - Paste many links at once.
    - A weekly shortlist.
13. **Tone and wellbeing** (E15, E18, U8, U9, U22).
    - Show the Skip line once, and name the real reason.
    - "Things a reader may ask about" replaces "Flags".
    - A career-break record with a label from a fixed list.
    - "Take a break", and a welcome back with no overdue list.
    - A quieter mode.
14. **Searching outside the US** (E17, U20; decided, D5).
    - Ask "Where are you searching?" once.
    - Add UK and Canada lines.
    - Answer "Canadian experience".
15. **Positioning and measures** (E19, E21).
    - Lead with honesty, not chat.
    - Add a "Why not just ask Claude?" section.
    - Set a launch goal from public numbers.
    - Real users try it before 2.0b.
16. **Upgrading from 1.x** (E20).
    - Migrate in place, after an automatic backup.
    - Map 2.0a and 2.0b to plugin versions.

## P2

- Sources and review dates for First-week plan items (E24).
- Three tables in the PRD: what Claude may do, what the person sees when something fails, and a data map (E26).
- The remaining small privacy items (E25).
- Interview prep for each job, and offer comparison, in 2.1 (E27; decided, D2).
- An executive CV format, with early career collapsed (U18).
- Phone-first paths and dictation (U21).
- Cut "Was this useful?" (U24).
- A private contacts note that is never sent to Claude (U19; decision C amends D4).
