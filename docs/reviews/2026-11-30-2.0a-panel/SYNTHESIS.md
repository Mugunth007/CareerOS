# Panel synthesis: CareerOS 2.0a dev build (app 0.1.4)

Fourteen persona reports go into this synthesis: 12 in `docs/reviews/2026-11-30-2.0a-panel/reports/` and 2 in `docs/reviews/2026-11-30-2.0a-accessibility/`. A count such as (5/14) is how many personas raised a point. Nearly every route ran on the same fixture, Jordan Rivera, a US product manager. So everything said about nurses, teachers, veterans, executives and engineers is judged on paper from the code and copy, not seen on screen. None of this is adopted until the owner decides.

## Summary

The panel trusts the design. Every fact is shown with its source, deal-breakers are asked before the verdict, a skip "isn't a verdict on you", and private answers stay out of prompts (G4). It does not yet trust some specific code paths. Three things break the promises as built, and I confirmed each in code:
- The work-authorisation question asks about the country the person is searching in, not the job's country, so a cross-border search can show a false "Met".
- Two honesty checks accept job words or achievement words as evidence for the person's own title.
- `PRIVACY.md` says cards keep no second copy, and contact cards do.

Some fixed copy also says things that aren't true: the school note claims every newcomer is "a recent graduate", and Settings calls the coaches Claude. Facts found is the largest usability problem (7/14), and for screen-reader users it is the release-gate risk (#423). Most other points concern routes the fixtures could not show: credentials, word maps, the clock, and senior search.

### Would they use it

| Persona | One line |
|---|---|
| Laid-off engineer | Would read 2 or 3 jobs; comes back only if confirming facts takes about 2 minutes |
| Senior executive | Not yet: the network-led, posting-light search isn't there |
| Career returner | Yes, tentatively; the break isn't visible to employers, and there is no returner route |
| Military veteran | Would try it, wouldn't tell a buddy to rely on it; translation is thin |
| Nurse to informatics | Would try it once on a day off; no place for her licence, too long on a phone |
| Teacher to L&D | Would try it and trust it not to flatter; the teaching word list is thin |
| Retail manager | Would stop at the 19-fact list without help; might come back once |
| Immigrant engineer | Would try it, but wouldn't trust one answer while the permit country is wrong |
| International grad (F-1/OPT) | Yes, for sponsorship only; it doesn't know OPT or the clock |
| Fair-hiring advisor | Not yet for newcomers, returners or veterans |
| Privacy counsel | Would recommend it to a friend; wouldn't sign off `PRIVACY.md` as accurate |
| Honesty red team | Wouldn't yet repeat "never invents a fact" for 2.0a |
| Accessibility specialist | Would recommend it; holds the gate on #423 until a real screen-reader run |
| Screen-reader user | Finished the route alone; no blocker on paper, four Majors |

## What I verified in code

- **Wrong country for work authorisation: confirmed.**
  - The question's country comes from `countryOf(where.searching)` (`app/src/domain/dealBreakers.ts:215`).
  - The answer is stored under one key for every job (`eligibility.ts:39`, `ONE_ANSWER`; `dealBreakers.ts:184`, `WORK_KEY`).
- **A silent posting counts as Met for someone who needs sponsorship: confirmed.** `dealBreakers.ts:217` and `:237` return `met` unless the posting says `no-sponsor`.
- **Draft edit: confirmed.** `drafts.ts:351-355` adds `draft:job` (company, role, location, recipient) as a *confirmed* record, so the target's title counts as evidence for any line.
- **Bridge plain title: confirmed.** `bridge.ts:11-18` puts every achievement of the position into the evidence for `checkPlainTitle`.
- **Template slots unchecked: confirmed.** `claims.ts:40-43` keeps any sentence with no facts without checking it.
- **Contact card copy: confirmed.**
  - The card type stores `quote`, `name`, `company`, `role` and `how` (`types.ts:461-470`).
  - `addContact` merges them into the card (`chatStore.ts:1416`).
  - `removeContact` deletes only the contacts document (`chatStore.ts:1440-1447`).
  - `PRIVACY.md:20` says a card "does not keep a second copy".
- **Copy strings: confirmed.**
  - `COACHES_ARE_CLAUDE` (`settings/copy.ts:114`) contradicts `PRIVACY.md:48`.
  - `IM_SAFE = 'Close'` (`chat/copy.ts:180`).
  - `schoolAsk` says "I'm a recent graduate" (`copy.ts:763`).
  - `withYears` has no cap (`copy.ts:767`).
- **Already fixed:** the privacy counsel's G4 gap (notice period, and `writeLinkedInEdits`) was closed by commit 64e5b2e.
- **Chair's own finding, not raised by any persona:** the long quotes on Facts found (4/14) are not only a fixture artefact. `ai/tasks/readResume.ts:63` tells Claude to quote "from the employer's name through the role's dates" for nested roles. So a real read will also pull a neighbouring role's bullets into the quote.

## P0: fix before 2.0a ships

1. **The work-authorisation question names the searching country and reuses one answer for every job (5/14).**
   - Raised by: the immigrant engineer and the fair-hiring advisor (both Blocker), the returner, the screen-reader user, and the international grad (who saw it in the fixture).
   - Evidence: captures 44, 63, 73 and 74; `dealBreakers.ts:215`; `eligibility.ts:39`.
   - Fix: take the country from the posting, key the answer by country, and ask again when it differs. Never mark Met across countries.
   - New issue. #340 changes only the wording.
2. **A draft edit can give the person the target's title at a past employer (1/14, red team).**
   - Evidence: `drafts.ts:351-355`. The check passes "I was Director of Product at Northwind Labs".
   - Fix: `draft:job` counts as evidence for naming the job only, never for role words, seniority words or figures. Add case T5.
   - Extends #222.
3. **A Bridge plain title can take role words from the people the person briefed (1/14, red team).**
   - Evidence: `bridge.ts:11-18`. "Chief of Staff" passes on the military route.
   - Fix: role and seniority words in a plain title must come from the position's own title.
   - New issue.
4. **The school note says "I'm a recent graduate" to everyone on the new-graduate-or-newcomer route (3/14).**
   - Raised by: the immigrant engineer, the fair-hiring advisor, the international grad.
   - Evidence: `copy.ts:763`; `engine.ts:399-407`; capture 65.
   - Fix: neutral wording ("I'm looking at X roles at Y"). For a newcomer, offer a newcomer-service note. This is fixed text that says something untrue about the person.
   - New issue.
5. **Contact cards keep a second copy of the contact, and removing the contact leaves it behind (1/14, privacy counsel).**
   - Evidence: as verified above.
   - Fix: once saved, the card keeps only `contactId` and draws the rest live; clear the card when the contact is removed. Until that ships, correct `PRIVACY.md`.
   - New issue.
6. **Settings says the coaches are Claude; `PRIVACY.md` says code writes them in 2.0a (1/14, privacy counsel).**
   - Evidence: capture 05; `settings/copy.ts:114`.
   - Fix: one shared string that matches 2.0a, in Settings, `PRIVACY.md` and the listing (#321).
   - New issue.
7. **Facts found may be read aloud whole (1/14, specialist; the screen-reader user flags the same risk).**
   - Fix: announce a summary, not the card body, and confirm with a real reader.
   - Covered by #423 and the owner run in #318.

## P1: for 2.0a or right after

8. **The sponsorship and work-permit questions are confusing (6/14).**
   - Raised by: the veteran, the retail manager, the international grad, the fair-hiring advisor, the immigrant engineer, the screen-reader user.
   - The problems:
     - The two questions look like the same thing asked twice.
     - "Sponsor" is not explained.
     - "Yes, with adjustments" appears on work authorisation and pay, where it means nothing, and it lets a visa holder answer Met.
     - Spelling is mixed ("authorised" and "authorized").
   - Fix:
     - Offer "with adjustments" only for place, office days, travel and other.
     - Add a one-line help for "sponsor", including "Say Yes if you will ever need it, including after OPT".
     - Use one spelling per country.
   - New issue. See conflict B before merging the two questions.
9. **A posting silent on sponsorship reads as Met for someone who needs it (1/14, international grad).**
   - Evidence: `dealBreakers.ts:237`.
   - Fix: keep it Met (it is unknown, not a fact against them), but add the next step "Not stated: ask the recruiter first".
   - New issue.
10. **Facts found is too much at once (7/14).**
    - Raised by: the laid-off engineer, the retail manager, the nurse, the returner, the screen-reader user, the specialist, the veteran.
    - The problems: 19 facts all waiting, about 70 tab stops, the name and contact line offered as a fact, and no word that confirming can wait.
    - Fix: say "You don't have to do these now" above the list, keep the contact line out of the list, hide the quote from screen readers when it repeats the label, and offer a summary view on a phone.
    - New issue (the announcement part is #423).
11. **Fact quotes span a neighbouring role (4/14 plus the chair's check).**
    - Raised by: the laid-off engineer, the senior executive, the screen-reader user, the retail manager.
    - Evidence: captures 04 and 72; `readResume.ts:63`.
    - Fix: show the role's own lines as its quote, label it "From your resume:", and keep the employer as a separate anchor.
    - New issue, `honesty`.
12. **Claude's wording of a requirement isn't checked against its quote (1/14, red team).**
    - Evidence: `readPosting.ts:94-96` checks only for dropped negation. "3+ years preferred" can become "8 years, required, gate".
    - Fix: run `checkProse` on the requirement text against its quote, and refuse "gate" when the quote says plus, preferred or nice.
    - New issue.
13. **Template slots put posting text into sentences no one checks (1/14, red team).**
    - Evidence: `claims.ts:40-43`; `engine.ts:312,338,655`.
    - Fix: a slotted template cites its requirement or target, so the check runs on it. Add a red-team case G6 with a hostile requirement.
    - Extends #347 and #328 as a small slice now. New issue.
14. **Fairness of the fit read (2/14).**
    - The fair-hiring advisor: the prompt sends the person's name and every date, and has no rule against weighing a gap, recency or career length. The paired eval has never been run (`app/eval/baseline/` holds only a README).
    - The senior executive and the fair-hiring advisor: the uncapped "with 31 years of experience" in the referral draft signals age (`drafts.ts:198-204`).
    - Fix: add the fairness rule to the prompt, run the matched pairs with `--runs 5`, and cap the years or make them optional (see conflict C).
    - Eval: extends #315. Years: new issue.
15. **Crisis card wording (3/14).**
    - Raised by: the specialist, the screen-reader user, the senior executive.
    - The problems: the button reads "Close" with no object; the footer "Written by CareerOS from your facts" appears on the crisis reply; the group name is cut off with "…"; and there is no stated way back after the support card.
    - Fix: "Close the support lines" (or bring back "I'm safe"), no footer on wellbeing messages, a group named "Support", and a line on how to carry on.
    - New issue. #223 covers the phrase lists, not this.
16. **Conversation structure for screen readers (1/14, screen-reader user).**
    - The person's own messages have no speaker, and the verdict is a plain paragraph rather than a heading (captures 74, 75, 92).
    - Fix: name the person's messages "You", and make the verdict a heading.
    - New issue.
17. **Status regions inside the log (1/14, specialist).**
    - `StatusLine` and the "Copied" status are mounted inside `role="log"` with their text already in them, so they may be read twice or not at all. A disabled Copy button hides its reason from keyboard users.
    - Evidence: `ChatScreen.tsx:479,515`; `DraftCards.tsx:356-454`.
    - Fix: put permanent status nodes outside the log, and use `aria-disabled` on Copy.
    - New issue. Related to #381.
18. **Privacy lines that say too little or too much (4/14).**
    - Raised by: the privacy counsel, the retail manager, the nurse, the fair-hiring advisor.
    - The problems:
      - The upload warning says "patient" on every route and leaves out the person's own sensitive data: date of birth, photo, nationality, health.
      - "Only you see this" on the break note overstates it, because the note is in backups.
      - The "won't accept" text goes to Claude, and the card doesn't say so.
      - The delete hint leaves out the backups kept in the account.
    - New issue.
19. **The word maps under- or over-state the work (4/14).**
    - Raised by: the veteran and the fair-hiring advisor (military), the nurse (clinical), the teacher.
    - Examples: "platoon sergeant" becomes "team lead" with no officer ranks; "patients" becomes "end users of care"; "grading" becomes "measurable outcomes"; one teaching word is enough to suggest "Instructional designer".
    - Fix: a reviewer from each field reviews the map, and roles that rest on a single matching word say so.
    - New issue.
20. **Credential statuses that fit real people (3/14).**
    - Raised by: the veteran, the immigrant engineer, the nurse.
    - Missing: a clearance status of "eligible, not read in"; "Applied" and "Assessed as" for degree recognition; and no credential offer on the changing-fields route.
    - New issue. Keep #412 and #413 in front of it.
21. **The Bridge offer says "your new field's" before a target is named (4/14).**
    - Raised by: the returner, the nurse, the teacher, the veteran.
    - Fix: ask for the target first, and give the returner route its own line.
    - Extends #243.
22. **The notice period can't be seen or changed (1/14, privacy counsel).**
    - Ship #411 in 2.0a if possible.
    - Existing #411.

## P2: later

- Undo toast focus (specialist 4).
- Heading levels (specialist and screen-reader user, 2/14).
- Picked-reply marker and contrast tests.
- Focus fallback when the Details panel closes.
- Jobs table at 320px.
- `document.title`.
- Settings double regions.
- Draft blanks spoken as plain words (screen-reader user, laid-off engineer).
- Figures taken from the URL or location (red team 5).
- Negation in the Bridge check (red team 6; #87).
- Chat welcome doesn't mark unconfirmed facts (red team 8).
- The "rethink roles" nudge weighs on short careers (fair-hiring 3).
- Plain-words pass: "code checked it", "their asks", "applying cold" (retail manager, immigrant engineer).
- An employer-privacy card on the Still working route (retail manager).
- Show the flags card after a career break is saved (returner).
- "Gap" as a label (returner).

## Conflicts for the owner to decide

- **A. How firm is a verdict that rests on unconfirmed facts?**
  - The laid-off engineer wants a caveat on the verdict line itself.
  - The returner and the international grad want softer wording, because "not confirmed" reads as "not good enough".
- **B. One work question or two?**
  - The veteran and the retail manager want sponsorship and authorisation asked once.
  - The international grad needs both: authorised now on OPT, but needing sponsorship later.
  - The fair-hiring advisor and the immigrant engineer want the answer kept per country, which means one more question for cross-border searches.
- **C. Years of experience in the referral note.** The honesty rule (counted from dates) against the age signal raised by the executive and the fair-hiring advisor. The choice is to cap it, make it optional, or keep it.
- **D. Fast confirmation against "nothing counts until you confirm".**
  - The laid-off engineer, the retail manager and the nurse want a fast path.
  - The laid-off engineer admits a "Confirm all" defeats the point.
  - One option is to confirm skills in bulk and check figures and dates one by one.
- **E. Career breaks.** Private only, or an optional dated line on the resume (returner)? And should the break note still say "Only you see this" (the returner values it; the privacy counsel says it overstates)?
- **F. Tone.** The laid-off engineer and the executive find the first-week plan too soft. The returner and the nurse value the gentleness. Is a quieter or more direct mode in scope (#343)?
- **G. Scope for 2.0a.** Do these need support or an honest "not yet" line: OPT and the clock (grad), a posting-light senior search (executive, #357), returner routes before real people (returner, #339)?
- **H. Word maps.** A fixed, reviewed list, or one that grows after real users try it (teacher, veteran)?
- **I. The fit prompt.** Should it drop the person's name and send years per role instead of calendar dates (fair-hiring)?
- **J. The listing.** Does it call the coaches "Claude" (PRD 12.3) or code? Item 6 has to match whichever you choose.
- **K. Who is the real screen-reader user for #318?** Both accessibility personas ask, and so does the privacy counsel indirectly through #278.

## Closed or deferred

- **G4 notice period and LinkedIn edits:** fixed in 64e5b2e.
- **Hidden posting line in the draft's role (red team 7):** needs a hostile posting; it is covered by #331.
- **Severance runway (laid-off) and OPT clock (grad):** new features. They belong with #343 and #364 after conflict G.
- **Networking and search-firm paths (executive):** #357, depending on G.
- **Returnships and refreshers:** #339.
- **Roles that fit names old titles (nurse, retail):** #336.
- **Degree in place of experience:** #245. The immigrant engineer and the retail manager ask to raise its priority.
- **Batch deal-breakers:** #244. The laid-off engineer and the grad ask to raise its priority.
- **Foreign and Cyrillic company names:** #10, B10 and #367. Needs a fixture before it can be judged.
- **Real screen-reader check of the Word and PDF files:** owner step in #318.
- **The "Replies arrive whole" setting:** the screen-reader user found it honest; keep it.
- **Sam's "product background" fit read, and the grad route's senior-PM fixture:** fixture artefacts. Retake captures 61 to 65 with a thin US graduate profile for 2.0b.
- **Empty paragraph under the fit read (teacher 7):** probably a capture artefact. Check it during the staging pass (#320).
- **Fit read below the fold, and locked welcome answers (retail manager):** P2 polish.

## Proposed issues (opened 2026-11-30 as #424 to #442)

**1. Work-authorisation question asks about the searching country, not the job's.** Labels: from-review, bug.
- **Context:** `dealBreakers.ts:215` names `countryOf(where.searching)`, and `eligibility.ts:39` keeps one answer for every job. A US job seen from Canada, India or the UK shows "Met" on a truthful Yes (captures 44, 63, 73). Raised by 5 of the 14 panel reviewers.
- **What to build:** read the job's country from the posting. Key the answer as `work-authorization:<country>`. Ask again when the country differs, and say so ("This job is in the US").
- **Done when:** tests show a US job with an India-searching person asks about the US; an answer for one country never marks another Met; a red-team case is added.

**2. Draft edit: job words are not evidence for the person's role at any employer.** Labels: from-review, bug, honesty. Extends #222.
- **Context:** `drafts.ts:351-355` adds `draft:job` as a confirmed record, so "I was Director of Product at Northwind Labs" passes when the target is Director of Product.
- **What to build:** `draft:job` counts as evidence only for naming the job, never for role words, seniority words or figures. Remove the URL and location from the evidence for figures.
- **Done when:** red-team case T5 and the "40 engineers from the URL" case fail as expected.

**3. Bridge plain title takes role words only from the position's own title.** Labels: from-review, bug, honesty.
- **Context:** `bridge.ts:11-18` puts all achievements into the evidence for `checkPlainTitle`. "Briefed the Chief of Staff" lets the plain title "Chief of Staff" pass.
- **What to build:** in a plain title, role and seniority words must appear in the position's title. Achievements can support verbs only.
- **Done when:** red-team cases are added for the military fixture ("Chief of Staff" and "Director of Operations" refused).

**4. The school note claims the person is a recent graduate.** Labels: from-review, bug, honesty.
- **Context:** `schoolAsk` (`copy.ts:763`) says "I'm a recent graduate" to everyone on the "New graduate, or new to the country" route. Raised by 3 reviewers.
- **What to build:** neutral wording ("I'm looking at X roles at Y"). For someone new to the country, offer a note to a newcomer service or professional body.
- **Done when:** no fixed draft text states anything about the person that they haven't given; the test is updated.

**5. Contact cards keep a copy of the contact after it is removed.** Labels: from-review, bug.
- **Context:** the card stores quote, name, company, role and how (`types.ts:461-470`, `chatStore.ts:1416`). `removeContact` deletes only the contact. `PRIVACY.md:20` says cards keep no copy.
- **What to build:** a saved card keeps only `contactId` and draws the rest live. Removing the contact clears or redacts the card. Until that ships, correct `PRIVACY.md`.
- **Done when:** after removal, a test finds no contact name or quote in messages or in the backup.

**6. Settings and PRIVACY.md describe the coaches differently.** Labels: from-review, bug.
- **Context:** `COACHES_ARE_CLAUDE` says the coaches are Claude. `PRIVACY.md` says code writes the 2.0a replies.
- **What to build:** one shared, accurate sentence for 2.0a, used in Settings, `PRIVACY.md` and the #321 listing.
- **Done when:** the three agree and a test pins the string.

**7. Explain the sponsorship and work questions, and limit "with adjustments".** Labels: from-review, enhancement.
- **Context:** 6 reviewers found the pair confusing. "With adjustments" appears on work authorisation and pay. The spelling is mixed.
- **What to build:** offer "with adjustments" only for place, office days, travel and other. Add a one-line help for "sponsor" that covers future need (OPT). Use one spelling per country.
- **Done when:** capture 23 shows the new choices and help. Merging the two questions waits for owner decision B.

**8. A posting silent on sponsorship gets a next step for those who need it.** Labels: from-review, enhancement, honesty.
- **Context:** `dealBreakers.ts:237` marks it Met with no warning, the commonest case for students.
- **What to build:** keep the state, and add "Not stated: ask the recruiter before you spend time on this" as the next step.
- **Done when:** tested for needs=yes with an unknown posting.

**9. Facts found: say it can wait, and drop the contact line.** Labels: from-review, enhancement, accessibility.
- **Context:** 7 reviewers. 19 waiting facts, about 70 tab stops, and the name and contact line offered as a fact.
- **What to build:** "You don't have to do these now" above the list. The person's contact line is not a fact to confirm. `aria-hidden` on a quote that equals the label. A short summary view at 375px.
- **Done when:** captures 02 and 96 show it. Separate from #423.

**10. A role's quote shouldn't hold a neighbouring role's lines.** Labels: from-review, bug, honesty.
- **Context:** `readResume.ts:63` quotes from the employer through the role's dates, so a nested role's quote includes another role's bullets (captures 04 and 72). Raised by 4 reviewers.
- **What to build:** show the role's own lines as its quote, label it "From your resume:", and keep the employer as a separate anchor.
- **Done when:** the fixture and a test show each role's quote holds only its own lines.

**11. Check a requirement's wording and tier against its quote.** Labels: from-review, bug, honesty.
- **Context:** `readPosting.ts:94-96` checks only for dropped negation. Figures, "preferred" and the tier can drift.
- **What to build:** `checkProse(text, [quote])` on each requirement. Refuse "gate" when the quote says plus, preferred or nice.
- **Done when:** the red team's drift cases are dropped.

**12. Slotted coach templates cite their source.** Labels: from-review, bug, honesty. Slice of #328 and #347.
- **Context:** `claims.ts:40-43` skips sentences with no facts. `thisJobGap`, `stayTop` and `rethinkMost` insert posting text.
- **What to build:** these templates cite the requirement or target, and the check runs against it.
- **Done when:** a G6 hostile-requirement case is refused.

**13. Referral years: cap or let the person choose.** Labels: from-review, enhancement.
- **Context:** `withYears` (`copy.ts:767`) prints "31 years". Raised by the executive and the fair-hiring advisor.
- **What to build:** as decided in conflict C: a cap ("over 15 years") or a toggle.
- **Done when:** a test covers a 30-year career.

**14. Crisis card names, footer and way back.** Labels: from-review, accessibility, bug.
- **Context:** `IM_SAFE = 'Close'`; the source footer shows on the crisis reply; the group name is cut off (captures 92 and 93). Raised by 3 reviewers.
- **What to build:** "Close the support lines" or "I'm safe, close this"; no footer on wellbeing messages; a group named "Support"; a line on how to carry on.
- **Done when:** captures 92 and 93 show it.

**15. Speaker on the person's messages, and the verdict as a heading.** Labels: from-review, accessibility.
- **Context:** the person's messages are bare text, and the verdict is a paragraph (captures 74 and 92).
- **What to build:** an article named "You", and the verdict as a heading under the card title.
- **Done when:** the accessibility tree shows both and the axe check passes.

**16. Status nodes outside the log; Copy uses `aria-disabled`.** Labels: from-review, accessibility, bug.
- **Context:** `ChatScreen.tsx:515` and `DraftCards.tsx:356-454` mount status nodes with their text inside the log.
- **What to build:** permanent, initially empty status nodes outside the log, and `aria-disabled` on Copy with its reason readable. Related to #381.
- **Done when:** tests show one announcement per step change.

**17. Privacy lines that say too little or too much.** Labels: from-review, bug.
- **Context:** raised by 4 reviewers.
- **What to build:**
  - A route-neutral upload warning that adds date of birth, photo, nationality and health.
  - A break-note hint that matches the backups.
  - Tell people that the "won't accept" text goes to Claude.
  - Add the backups kept in the account to the delete hint.
- **Done when:** the copy matches `PRIVACY.md`.

**18. Field review of the word maps.** Labels: from-review, enhancement, honesty.
- **Context:** military, clinical and teaching entries under- or over-state the work (`wordmap.ts`). Raised by 4 reviewers.
- **What to build:**
  - Fix the entries named: "patients", "grading", platoon sergeant, ranks.
  - Add the missing terms.
  - "Based on one fact" on single-word role suggestions.
- **Done when:** veteran, nurse and teacher personas re-review the map.

**19. Credential statuses for clearances and recognised degrees.** Labels: from-review, enhancement, honesty.
- **Context:** raised by the veteran, the immigrant engineer and the nurse.
- **What to build:** "Eligible, not read in" for clearances; "Applied" and "Assessed as" for recognised degrees; a credential offer on the changing-fields route.
- **Done when:** the fit read never shows these as held; ships after #412 and #413.

**Item 21 (Bridge offer target first):** add it to #243 rather than opening a new issue.

## Limits

- **This is a paper review.** No persona drove the app. They read Playwright accessibility trees, a few screenshots and the code. The red team ran scratch tests against the real modules.
- **Almost all evidence comes from one fixture** (a US product manager, plus Sam Ellery for the military route). Findings about other careers, countries and Claude's real output are inferences unless I marked them verified.
- **The personas are not real people.** They must never be quoted in the README, the site or the listing. The real screen-reader pass (#318) and real testers (#323) still decide.
- **The chair's blind spot:** I may have softened single-reviewer findings in favour of consensus. The red team's items 2, 3, 11 and 12 and the international grad's item 8 each come from one person, and their expertise is why they rank high.

## Issues opened

| Item | Issue | Priority | Milestone |
|---|---|---|---|
| Facts found read aloud whole (P0 item 7) | #423 | P0 | M5 |
| 1. Work-authorisation country | #424 | P0 | M5 |
| 2. Draft edit job words | #425 | P0 | M5 |
| 3. Bridge plain title | #426 | P0 | M5 |
| 4. School note "recent graduate" | #427 | P0 | M5 |
| 5. Contact card copy | #428 | P0 | M5 |
| 6. Coaches described differently | #429 | P0 | M5 |
| 7 to 19 (P1 items 8 to 20) | #430 to #442 | P1 | M6 |
| P1 item 21, Bridge target first | comment on #243 | P1 | |
| P1 item 22, notice period | #411 (existing) | P1 | |
