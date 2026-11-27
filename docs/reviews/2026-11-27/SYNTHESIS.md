# Panel synthesis: CareerOS 0.1.1

Chair's note on evidence. All 33 reviews were done on paper. A few were more than reading: the honesty red team ran scratch vitest files against the real `gateDraft`, `inspectLine`, `assessFit.check` and `readPosting.check` (test IDs A1 to C1), the OSS maintainer ran git checks, the plugin directory reviewer unzipped and diffed the local plugin, and the accessibility specialist computed contrast ratios from the token hex values. I weighted those findings above findings inferred from prompts and specs. Persona findings about how Claude will actually behave (tone, what gets marked "new" or "transferable") are inferences, and I counted them as supporting votes, not proof. Anything I add myself is marked **[Chair]**.

Reviewer short names: a11y = accessibility-specialist, agent-ux = agent-ux-designer, apm = agentic-pm, ats = ats-specialist, coach = career-coach, arch = claude-architect, fair = fair-hiring-advisor, gcv = global-cv-specialist, hm-ent / hm-gcc / hm-nhs / hm-retail / hm-cto = the five hiring managers, red = honesty-red-team, oss = oss-maintainer, buyer = outplacement-buyer, place = placement-agent, dir = plugin-directory-reviewer, priv = privacy-counsel, returner / immigrant / intl-grad / laid-off / veteran / nurse / retail-mgr / sr-user (screen-reader) / exec / teacher = the ten professionals, pmm = product-marketing, rec = recruiter, uxw = ux-writer, psych = wellbeing-psychologist.

## Top five

1. **Stop forcing "Skip this one" when the profile is silent on a must-have, and give eligibility a place to live.** 20 of 33 reviewers raised it, 9 of them as a Blocker. A gate with no record forces Skip in code (`assessFit.ts:160-168`), no record kind can hold work authorization, relocation, languages, notice period or a clearance (`model/types.ts`), and the job then drops to tier 4 and off Today (`nextActions.ts`). The repo's own test expects this outcome for a fictional Austin candidate (`assessFit.test.ts:168-174`). Fix: person-confirmed eligibility answers that are never printed, an inline "Can you meet this? Yes / No / With sponsorship", Skip only on an explicit No, gates narrowed to legal and licence items, and a gate that counts as met only from a record that could actually show it (red team F1: a SQL skill "meets" US work authorization). This is the single biggest threat to promise 2.
2. **Make "Confirm" mean something.** The red team showed with real code that an achievement's text is never compared with its quote (A1 "Helped" becomes "Led", A6 drops a "not") and that one long quote can stitch a title, organization and "present" from different roles (A3, A5). "Confirm all from this source" then confirms all of it in one click. 12 reviewers want a review pass with the source words visible. Fix: show the difference between text and quote, leave changed records out of Confirm all, cap quote length per kind, anchor "present" to the end date, show source words inline on unreviewed facts, move Confirm all to the foot with a count, and add undo (#8). The copy also says "Nothing is used until you confirm it", but unreviewed records feed the fit and the resume. Make the copy match the behaviour.
3. **Close the fit read's unchecked free text.** `nextStep`, `reason` and `note` are Claude prose that reaches Today and the Jobs list with only a length cap and a score-word regex (arch 1-2, red F1/P1). A hostile posting has a direct path to an on-screen instruction aimed at a laid-off person, a group that job scams target. The verdict is also never floored against the checked items (arch 3). Fix: build the next step from fixed templates (`DEFAULT_APPLY`, `findReferrer`, `NOTHING_TO_DO` already exist), run the existing line rules on notes and reasons, add a floor so code can only lower a verdict, show each requirement's quote and flag negation mismatches, then back all of it with an owner-run eval and a red-team regression file.
4. **Clear the launch and privacy blockers before #5 (going public).** LinkedIn: the randomised `humanPause` and the missing own-profile check (priv Blocker, dir Major; #8). The plugin ships a 2 KB shell, and the 483 KB app it runs can change without a new version or a new review (dir Blocker). Four PRIVACY.md sentences say more than the code does: the feedback note sits in the URL, Delete everything stops at 1,000 items per collection, backups and downloads sit unencrypted on the device, and the claim that it is "the same as a conversation" has not been verified (priv). Fonts and libraries load from third parties (arch, priv, dir, oss). The "free" claim leaves out that a Claude account, maybe a paid plan, and the desktop app are needed (pmm, buyer). #3 and #4 are still open.
5. **Show what the checks left out, and why.** 15 reviewers asked for this. Only a count is shown today (`resume/copy.ts:17`, `profile/copy.ts:30-37`, `linkedin/copy.ts:98`), and on LinkedIn one failing sentence drops the whole About. Show each dropped line or record with its first failing term and "Add this to your profile" prefilled, and drop LinkedIn sentences one at a time. This one feature is the product marketer's launch proof point, the honest way across for career changers (teacher, veteran, nurse, retail), and the fix for silent date drops (#9). It never weakens promise 1, because dropped text never reaches a download.

Next in line: status dates and follow-ups on Today (7 reviewers; Offer currently disappears from Today), and the low-cost accessibility token fixes in #12.

## Where the panel agrees

| Finding | Raised by | Severity | Recommendation |
|---|---|---|---|
| A must-have with no record forces Skip; no record kind holds eligibility; a tier-4 job vanishes from Today | apm, coach, fair, rec, place, immigrant, intl-grad, veteran, hm-retail, hm-gcc, laid-off, hm-cto, priv, red, hm-nhs, nurse, returner, retail-mgr, teacher, hm-ent (20) | Blocker (9 rate it so) | Eligibility answers plus an inline question; Skip only on No; narrower gates (fair 6, hm-retail 1); gate met only by a record kind that could show it (red F1) |
| Dropped lines and records are only counted, never shown with a reason | apm, agent-ux, pmm, ats, hm-ent, hm-retail, veteran, immigrant, intl-grad, retail-mgr, exec, teacher, nurse, laid-off, arch (15) | Major | "Left out, and why" with Add by hand prefilled; drop LinkedIn sentences one at a time |
| Confirm all invites rubber-stamping; the source words are two clicks deep; the text can differ from its quote | agent-ux, red, apm, coach, hm-retail, hm-cto, exec, laid-off, veteran, retail-mgr, uxw, sr-user (12) | Blocker (red, tested) / Major | Text-vs-quote diff, inline quote, Confirm all at the foot with a count, guided review in first run |
| Mock interview (#7) should come before LinkedIn write-back (#6) | coach, apm, arch, place-adjacent, returner, teacher, buyer, oss, veteran, nurse, intl-grad, laid-off, exec, retail-mgr, psych, hm-cto, hm-retail, hm-gcc, dir, pmm, uxw, sr-user, hm-ent (about 23 mention #7; none rank #6 higher) | Idea / roadmap | Move #7 to Next. Keep #6 Later or drop it (apm, dir, priv cite LinkedIn's terms) |
| Cover letters (README "Not yet") are the first thing people will ask for next; there is no issue | apm, ats, hm-nhs (as a supporting statement), arch, oss, buyer, dir, pmm, hm-cto, immigrant, nurse, retail-mgr, veteran, exec (14) | Idea | Open a roadmap issue; reuse the per-sentence check from LinkedIn edits; wait until the fit-prose checks land (arch) |
| Unicode PDF font (#8) is postponed but blocks non-Latin and accented names | ats, gcv, hm-nhs, immigrant, laid-off, exec, place, oss, sr-user (9) | Major | Raise it from postponed to Now; bundle the font (not CDN); add RTL to the docx |
| Tone and jargon: "Deprioritize", "Opportunistic", numbered tiers, "record" vs "fact", "Read the fit", the cold Skip lines, the ungrammatical forced reason | uxw, coach, returner, retail-mgr, psych, pmm, teacher, immigrant, fair (9) | Major | Glossary plus a copy lint; plain tier names (tier 4 using "Skip", per pmm); "honest and kind" prompt; a fixed line under Skip |
| Referral verdict gives one sentence and no help | apm, coach, rec, hm-gcc, exec, pmm, fair, intl-grad, place (9) | Minor / Major | Copy-only outreach helper built from confirmed records; a fixed referral checklist (rec) |
| The tracker has no dates; the next step goes stale after Applied; `_today` is unused | apm, coach, place, laid-off, retail-mgr, exec, intl-grad (7) | Blocker (place) / Major | `statusChangedAt`, an optional follow-up date, a next step that follows the status |
| Undo for confirm, reject, move, remove (#8 covers Reject only) | agent-ux, returner, sr-user, psych, exec, pmm, uxw (7) | Major | Undo toast (`useToast` exists) and a "Rejected (n)" list with Bring back |
| Credentials need an ID, state, expiry, status and "in progress"; a clearance needs a level and status | hm-nhs, nurse, veteran, rec, hm-ent, hm-retail, immigrant (7) | Major | Optional structured fields, usable by the gate check; the ID printed only if the person chooses |
| Career changers cannot get true new-field wording through the checks | coach, veteran, teacher, nurse, immigrant, hm-retail, retail-mgr (7) | Blocker (veteran) / Major | Person-typed bridge wording ("Describe this in your own words", a civilian title kept beside the real one) |
| Thin resumes: nothing asks for scope, ownership or numbers | hm-ent, hm-gcc, hm-retail, hm-cto, teacher, nurse, retail-mgr, exec (8) | Major | Guided evidence prompts after the resume read; scope fields |
| Exports: no document language; untagged PDF; Word should be the default | a11y, sr-user, ats (3, all experts) | Major | Set the language on both files; make Word the default; say plainly that the PDF is not tagged |
| Third-party code and fonts beside resume data | arch, priv, dir, oss (4) | Major | Bundle the libraries (`BUNDLE_LIBS=1`) and self-host the fonts |
| Stale listing assets (the Settings screenshot shows 0.1.0; a draft says "one HTML file") | agent-ux, buyer, dir, pmm, priv (5) | Minor | Regenerate the screenshots in RELEASING; add a version drift guard |
| Calls can't be cancelled, and nobody passes an `AbortSignal` | agent-ux, apm, arch (3) | Minor | Thread the existing signal through; add Cancel and a "still working" message |
| Career break or gap: no record and no rule | returner, hm-nhs, hm-ent, hm-retail, rec, fair (6) | Blocker (returner) / Major | A typed break record shown only if chosen; date-derived notes (rec); a prompt rule against penalising gaps (fair) |
| Letter only; no A4 | gcv, place, (hm-nhs on UK conventions) (3) | Major | A4/Letter choice, defaulted from the person's location |
| Owner-side evals are missing (model drift, fairness, red-team cases) | arch, fair, red (3, all experts) | Major | `npm run eval` on fictional fixtures; a counterfactual persona set; a regression file built from the red-team table |

## Conflicts for the owner to decide

1. **A silent must-have: Skip, or ask?** hm-ent, hm-nhs and place like gates that force Skip, because it saves recruiters' time. Twenty others say a silent profile is "unknown", not "failed". A related cost: asking means storing self-declared visa, sponsorship, notice period or clearance status, which is sensitive data (fair Q2, intl-grad Q2, priv 10, hm-gcc Q2 on CTC). **Panel lean:** ask inline, store the answer locally, never print it, Skip only on No.
2. **Honesty vs translation and intent.** coach (Q2), nurse, teacher, veteran and immigrant want person-written bridge wording and a labelled "intent" or "aspiration" line in the headline and summary. The red team (finding 6, test B9) showed that the headline already lets "Aspiring engineering manager" support the title "Engineering manager". rec and hm-cto side with strict honesty. **Panel lean:** text the person types is allowed as "Your words", but it never counts as evidence for a role word or a title. Strip aspirational words from the headline before it is used as evidence.
3. **Speed of confirmation vs rubber-stamping.** laid-off, hm-cto, hm-retail, exec and coach want a fast "confirm all, then review exceptions". agent-ux, red, apm and uxw say bulk confirm turns promise 1 into a single click. **Panel lean:** keep Confirm all, but only for records whose text equals their quote, with undo and a count in the label.
4. **What the resume may leave out.** exec (age bias, 30 years) and rec want per-resume omission of roles, years and graduation dates, plus an earlier-career fold. That is honest omission, not invention, but it changes how "nothing is hidden" reads. fair shares the age concern. Owner call: is omission chosen by the person (and shown in the redline) inside promise 1?
5. **Keywords vs "the job's wording is not evidence".** hm-ent, hm-gcc and ats want keyword coverage for HR screens. rec, hm-cto and the honesty rules say no stuffing. **Panel lean:** a list of the posting terms the resume lacks, in words and never as a score, with "add it to your profile if it is true".
6. **Outcome measurement under "no tracking".** apm (Q2), buyer (Q3) and arch want opt-in, shown-before-sending counts (applied, screens, interviews) or a local log of what the checks dropped, attached to feedback. Promise 3 and `feedback.md:19` currently rule that out. Owner call.
7. **Who is the beachhead?** pmm says laid-off tech workers who already pay for Claude. Other reviewers each ask for their market to be in scope: international users (gcv, hm-gcc, hm-nhs, place, immigrant), frontline people with no resume (hm-retail, retail-mgr), new graduates (intl-grad), returners, and executives (exec). Each choice pulls the roadmap in a different direction. Decide, then say it on the README and the site (gcv Q1).
8. **LinkedIn strategy.** priv and dir: make LinkedIn's own data export the default, the browser reader opt-in, and drop or park write-back (#6). Users (retail-mgr, nurse, laid-off) want less copying. dir Q2: ship the first listing without the LinkedIn import at all?
9. **Tone: blunt or kind.** The prompt says "Be honest, not encouraging" (`assessFit.ts:25`). veteran, laid-off and hm-cto value bluntness. coach, psych, returner, teacher and uxw want "honest and kind", a fixed line under Skip, an acknowledgement of rejection, and a support signpost. Owner call on fixed supportive text (psych Q1).
10. **Plugin packaging.** Ship `app.js` inside the plugin and accept the reviewer hold for its size, or keep the shared artifact and pin its SHA-256 in the shell (dir Q1). Either way, every code change then needs a new plugin version.
11. **PDF.** Tag it (likely a library swap) or name Word as the accessible default (a11y Q2, sr-user Q1, ats Q2). Embedding a Unicode font changes the "standard fonts only" line in the spec (ats Q3).
12. **Strictness of the fit verdict.** How strict should the verdict floor be: should any core item marked "new" block "Apply"? (arch Q1.) And are fixed next-step templates acceptable (arch Q2)? coach wants the Apply step to include finding a contact, which fits a fixed template.
13. **Public history.** The owner's personal email is in 113 commits (oss 6). Keep it, or publish a clean history before forks exist?

## One-reviewer insights worth keeping

- **dir:** the code that runs is not the code that gets reviewed. The shell loads `app.js` from a maintainer-owned artifact that can change without a version bump. This is outside every other reviewer's lens, it is a likely rejection reason, and it carries weight because it sits in this reviewer's area.
- **priv:** "Nothing is sent until you press Submit on GitHub" is untrue, because the note is in the issue URL's query string (`issueUrl.ts:27-33`). Delete everything stops at 1,000 documents per collection and still reports success (`limits.ts:3`, `repo.ts:91-107`).
- **arch:** `nextStep` is a prompt-injection path straight onto Today, the screen a scam would target. There is also no eval, so a model change would degrade the app with nobody noticing.
- **red:** stitched position records. One long quote can turn "Supported the Director of Engineering" into the title, or make "currently" anywhere in the quote into an end date of "present". These are the fields background checks verify.
- **rec:** ask the referrer to submit you before you apply, because many ATS setups won't credit a referral afterwards. Gates should not appear under "Work on these". In the Acme fixture an Austin candidate gets no warning about a Chicago hybrid role. A resume vs LinkedIn consistency check would catch titles and dates that disagree.
- **place:** "Offer" is in `DONE_WITH`, so a live offer disappears from Today at the moment the most is at stake.
- **fair:** the person's name goes into every fit prompt for no reason. Their counterfactual persona set (name, location, foreign education, gap, age by tenure, language and licence gates) is ready to use as an eval.
- **ats:** "Title · Company · dates" fused into one Heading 3 is the most likely line to mis-parse; "From 2023" and "Until 2024" don't read as ranges.
- **gcv:** the proper-term check over-drops in German (every noun is capitalised) and checks nothing in Arabic or CJK (no capitals). The README should say the checks are built for English.
- **immigrant:** English fields drawn from a Cyrillic quote fail the "key fields in their own quote" rule, so true facts are silently dropped.
- **intl-grad:** most postings say nothing about sponsorship. A neutral note, "This posting does not say whether it sponsors", is a fact about the posting, not a guess.
- **retail-mgr:** "Install as an app" in Settings quietly breaks link reading, and a low-confidence user will blame herself and leave.
- **sr-user:** status regions are mounted only while a call is busy, so many screen readers never announce them.
- **agent-ux:** one yellow Tag means five things (unconfirmed, status, must have, you have this, new to you), so the "unconfirmed" signal gets ignored.
- **a11y:** the switch off-state track is 1.35:1 and the marker bar is 1.8:1, and the marker bar is the main visual cue for "unconfirmed".
- **pmm:** the hero screenshot shows neither promise, and the word "Skip" never appears on the Jobs list, which is the screen in that image.
- **buyer:** no doc says a Claude account or plan is needed. A "free" benefit that needs a subscription is not free to the person receiving it.
- **oss:** the issue templates apply the labels `problem` and `idea`, which don't exist, so new reports arrive unlabelled.
- **psych:** a static support signpost, plus a one-line prompt rule to stop the task and give support information if someone writes of self-harm. No detector, just the minimum.
- **hm-nhs:** referral advice does not apply to anonymised public-sector shortlisting.
- **hm-gcc:** notice period and CTC decide Indian shortlists, and nothing models them.
- **exec:** network-led searches start from a person, not a posting, and the app cannot represent that.
- **nurse:** add a one-line "leave out patient details" at the paste box.
- **hm-cto and hm-gcc (agreeing):** confirmation is invisible to the hiring manager. Do not add any badge to the file that implies third-party verification.

**[Chair]** Things I noticed that no reviewer said directly:
- #8 and #12 are umbrellas holding items the panel now ranks very differently. The Unicode font, the own-profile check and Reject undo are each Now for some reviewers, while other items in the same issue are Later. oss (finding 3) and a11y (Q1) both asked for umbrellas to be split. I recommend splitting the high-priority items out rather than adding more checkboxes.
- Several fixes touch one data model: eligibility answers, structured limits (pay floor, location), notice period, career break and structured credentials. Design them together so you don't ship five separate "typed by you" record kinds.
- Nothing on the panel was checked against live Claude. The eval harness (arch) is what would turn this panel's inferences into evidence. That is why I ranked it high even though only three reviewers raised it.

## Proposed issues

These are drafts and none has been created. Labels come from CLAUDE.md. "Extends" means: add these items to the existing issue, or cross-link a new issue to it, whichever the owner prefers.

### 1. Gates: stop forcing Skip when the profile is silent; add person-confirmed eligibility answers
- **Labels:** `bug`, `honesty`, `enhancement`
- **Extends:** none (new). Cross-link #10.
- **Body:**
  A gate with no record is treated as "new", and that forces Skip (`assessFit.ts:160-168`, `assessFit.test.ts:168-174`). No record kind can hold work authorization, sponsorship, relocation, languages, notice period or clearance (`model/types.ts`). The job then drops to tier 4 and off Today (`nextActions.ts`). Raised by 20 of 33 panel reviewers.
  - [ ] An eligibility answer kind, typed by the person, confirmed, never printed, used only by the fit read
  - [ ] Inline "Can you meet this? Yes / No / With sponsorship" on an unknown gate; the answer is saved and the fit is read again
  - [ ] Skip is forced only on an explicit No; an unknown gate shows "Answer this before applying", not "Work on these"
  - [ ] A gate counts as met only from a record kind that could show it (red-team test F1: a SQL skill "met" work authorization)
  - [ ] Gates narrowed to work authorization or sponsorship, a legally required licence or clearance, and stated citizenship; physical, availability and on-site items become "listed" or questions (fair 6, hm-retail 1)
  - [ ] Rewrite the forced reason: "This job asks whether you can work in <place> without sponsorship. Your profile doesn't say yet."
  - [ ] Owner decision: confirm the "unknown means ask" rule (see the synthesis, conflict 1)

### 2. Draft gate: compare record text with its quote; tighten quotes
- **Labels:** `honesty`, `bug`, `from-review`
- **Extends:** #10
- **Body:**
  From the red team's runs against 0.1.1: an achievement's `text` is never compared with its quote (A1, A2, A6), and a long quote can stitch a title, organization and "present" from different roles (A3, A5). See `draftGate.ts:149-186` and `readResume.ts:44`.
  - [ ] When `text` differs from the quote after `canon()`, show the difference and leave the record out of "Confirm all"
  - [ ] Cap quote length per kind (for example 300 characters for a position)
  - [ ] Require title and organization within one line block of each other
  - [ ] Accept "present" only next to the end date
  - [ ] Add tests A1 to A6 to the regression file (see issue 4)

### 3. Fit read: fixed next steps, checked notes and reasons, a verdict floor
- **Labels:** `honesty`, `bug`, `from-review`
- **Extends:** #10
- **Body:**
  `nextStep`, `reason` and `note` are Claude prose that reaches Today and Jobs unchecked (arch 1-2; `fit.ts:39-44`, `assessFit.ts:75,150,164-173`). The verdict is not floored against the checked items (arch 3). Requirement `text`, `company` and `role` are not checked against the posting (arch 6, red P1).
  - [ ] Build `nextStep` from fixed templates; remove `nextStep` and `gaps` from the prompt and the schema
  - [ ] Run the numbers, number-words, terms and roles rules on each note and on the reason; fall back to `NOT_SHOWN` or `NEUTRAL`
  - [ ] Verdict floor in `check()`: code can only lower a verdict (the owner sets the threshold)
  - [ ] Show each requirement's quote; flag negation mismatches between text and quote
  - [ ] Check that `company` appears in the posting
  - [ ] When a rule sets the verdict, show which rule fired (agent-ux 8)
  - [ ] Add a "the job requirements may try to steer you" line to assessFit, and the "ignore instructions" rule to readResume and readLink (arch 7)
  - [ ] Test: a hostile posting cannot change the verdict, reason, note or next step

### 4. Widen the honesty word rules and add a red-team regression file
- **Labels:** `honesty`, `from-review`
- **Extends:** #10, #13
- **Body:**
  Passed in 0.1.1 (red B1, B5, B6, B9): lead, senior, head, sole, owned, architected; hundreds of, thousands of, zero downtime, a third, first, largest; "40% to 25%" becoming "by 40%"; one end of a range dropped; £ becoming $; per month becoming per week; ms becoming s; the European decimal comma; the headline counted as evidence for a title.
  - [ ] Add the role and quantity words (including plurals) to the lists
  - [ ] Keep currency symbols and time units in figure tokens; refuse a line that drops one side of a range or a from-to pair; read `\d,\d{1,2}(?!\d)` as a decimal
  - [ ] Strip aspirational words from the headline before it counts as evidence, or stop counting it
  - [ ] Commit the red team's test table as a regression test file

### 5. LinkedIn import: blockers before going public
- **Labels:** `bug`, `from-review`
- **Extends:** #8 (own-profile check). Blocks #5.
- **Body:**
  priv (Blocker) and dir (Major): a randomised 1.5 to 3 s `humanPause` (`folio/read.ts:52,63-77`) reads as evading detection, and any `linkedin.com/in/<name>` is accepted (`linkedinUrl.ts`).
  - [ ] Use a fixed, documented pace; rename the function
  - [ ] Own-profile check: refuse when the owner-only edit controls are absent (verify that assumption first)
  - [ ] Show the LinkedIn terms notice on the screen where the import starts
  - [ ] Owner action: get counsel's view; decide whether the first listing ships with the import

### 6. PRIVACY.md accuracy and Delete everything that runs to completion
- **Labels:** `bug`, `documentation`, `from-review`
- **Extends:** #11 (data hardening)
- **Body:**
  - [ ] Feedback: the note is in the URL, so reword it, or copy the note to the clipboard and open a blank form (`issueUrl.ts:27-33`, `PRIVACY.md:54`)
  - [ ] Wipe: loop list-and-delete until each collection is empty, verify, report "0 left"; add a test with more than 1,000 documents (`limits.ts:3`, `repo.ts:91-107`)
  - [ ] Say that backups and downloaded resumes are unencrypted files on the device and that Delete everything does not touch them
  - [ ] Replace "the same as typing it into a conversation" with what is actually known about Anthropic's processing (owner action: ask Anthropic)
  - [ ] Add a data-flow table, a retention line (keeps the last 5 versions), an age line, a sensitive-details paragraph, and "You don't need to say why" under limits
  - [ ] Verify or reword "deleting the page deletes everything" in the skill

### 7. No third-party code or fonts at runtime; pin the code the plugin runs
- **Labels:** `tech-debt`, `from-review`
- **Extends:** #11, #5
- **Body:**
  - [ ] Bundle pdf.js, mammoth, docx and pdf-lib (`BUNDLE_LIBS=1`), or fetch them, check a pinned SHA-256 and import from a blob (`libs.ts:8-27`)
  - [ ] Self-host the two typefaces (fonts.googleapis.com and fonts.gstatic.com)
  - [ ] Ship `app.js` and `app.css` in the plugin, or pin their SHA-256 in `careeros.html` and refuse to boot on a mismatch (dir 1; owner decision)
  - [ ] List in the plugin README every capability and what it is for; replace "say yes" (dir 6)

### 8. Show what the checks left out, and why
- **Labels:** `enhancement`, `honesty`
- **Extends:** #9 ("Dates that don't match their quote are dropped without telling the person")
- **Body:**
  Only counts are shown (`resume/copy.ts:17`, `profile/copy.ts:30-37`, `linkedin/copy.ts:98`). Raised by 15 reviewers.
  - [ ] A collapsed "Left out, and why" list for resume lines, LinkedIn edits, dropped records and dropped dates: the text and its first failing term
  - [ ] "Add this to your profile" opens Add by hand prefilled
  - [ ] LinkedIn: drop the failing sentence, not the whole field, and mark the edit as shortened
  - [ ] A list of the posting terms the resume lacks, in words and never as a score: "add it if it's true"
  - [ ] Dropped text never reaches a download (test)

### 9. A review pass that makes Confirm meaningful, plus undo
- **Labels:** `enhancement`, `honesty`
- **Extends:** #8 (Reject undo)
- **Body:**
  - [ ] Show the source quote inline under each unreviewed fact (`RecordRow.tsx:44`)
  - [ ] Move "Confirm all" to the foot of each section, with the count in the label; apply it only to records whose text equals their quote (depends on issue 2)
  - [ ] Undo toast for confirm, reject, move and remove; a "Rejected (n)" list with Bring back
  - [ ] Show the review state and the quote in the fit's "What supports this" (agent-ux 3), and the quote next to Confirm on the resume screen (red 9)
  - [ ] Fix the copy that says "Nothing is used until you confirm it" (`profile/copy.ts:69,89`) so it matches the behaviour
  - [ ] Point Today's "Confirm N facts" item at the job's resume, not the whole Profile
  - [ ] Optional: a guided one-position-at-a-time review in first run (apm, coach)

### 10. Accessibility: contrast tokens, announcements, export language
- **Labels:** `accessibility`, `from-review`
- **Extends:** #12 (split the release-blocking items out, as a11y asked)
- **Body:**
  - [ ] A text token at 4.5:1 or better to replace `--faint` for information (light 2.73-3.04:1, dark 4.05:1)
  - [ ] Control borders, the switch off-state track and the marker bar at 3:1 or better; pair the marker with text
  - [ ] Restore the h1 focus ring; use a 2px outline on inputs
  - [ ] One always-mounted live region per panel with "working / done / failed"; the toast pauses on hover and focus; restore and delete announce at 25% steps
  - [ ] Focus kept and announced after Move, Remove, Confirm and Copy
  - [ ] Set the document language on Word and PDF; make Word the default download; say plainly that the PDF is not tagged
  - [ ] `aria-invalid` and linked error text in Field and TextArea; a 24px minimum for `.revert`; `inert` behind the Drawer
  - [ ] A neutral Tag tone; keep the marker colour for unconfirmed or changed only (agent-ux 4)
  - [ ] Owner decision: is WCAG 2.2 AA a stated target?

### 11. Status dates and follow-ups; Offer stays live
- **Labels:** `enhancement`, `bug`
- **Extends:** none (new)
- **Body:**
  `Target` has no dates besides `addedAt`, `nextActions` ignores `_today`, and "Offer" is in `DONE_WITH`.
  - [ ] Record `statusChangedAt`; add an optional `followUpOn`
  - [ ] The next step follows the status (Applied: follow up on day 7; Interviewing: prepare)
  - [ ] Offer stays on Today with an optional deadline; add Accepted and Declined end states
  - [ ] An optional "Referral asked" status; group or filter the list by status

### 12. ATS-safe export structure and page size
- **Labels:** `enhancement`, `from-review`
- **Extends:** none
- **Body:**
  - [ ] Separate employer, title and dates in each job heading (`resumeModel.ts:86-93`)
  - [ ] Always write "start - end", never "From" or "Until"
  - [ ] Rename "Credentials" to "Certifications"; consider "Work Experience"
  - [ ] Put a confirmed linkedin.com link first in the header
  - [ ] Offer A4 or Letter, defaulted from the person's location
  - [ ] Add AI-tell verbs to `BANNED` unless the person's own record uses them; remove "Vary how the lines begin" (rec 10)

### 13. Plain-words copy pass and glossary
- **Labels:** `enhancement`, `documentation`
- **Extends:** none
- **Body:**
  - [ ] A glossary in the design-system docs plus a copy lint (no "record", "tier", "target" or "basis" in user words)
  - [ ] Plain tier names; tier 4 uses the word "Skip" (pmm 13); drop or demote the numbers
  - [ ] Change the prompt from "Be honest, not encouraging" to "Be honest and kind. You are judging the job, not the person" (owner decision)
  - [ ] A fixed line under Skip; a gentler neutral skip line; a Skip next step that points somewhere
  - [ ] Errors that say "Your work is safe" and give a next step; merge the duplicate strings
  - [ ] "Install as an app": warn that link reading stops working there

### 14. Fairness in the fit read
- **Labels:** `honesty`, `enhancement`
- **Extends:** none
- **Body:**
  - [ ] Leave the name, email and phone out of `listRecords` for assessFit; send location only when a location gate exists
  - [ ] Prompt rules: never infer eligibility from location, schools, employers or name; a gap is never a reason; being overqualified is never a reason to Skip; a limit counts only when there is a named conflict
  - [ ] readPosting: age-proxy or upper-limit experience items become "listed", never a gate or a gap
  - [ ] A "What the fit read never uses" note in the README and the fit spec

### 15. Owner-run eval harness
- **Labels:** `tech-debt`, `enhancement`
- **Extends:** #13
- **Body:**
  - [ ] `npm run eval` on fictional fixtures (Jordan, acme, globex, hostile): schema-fail rate, quote-hit rate, drops by rule, verdict per posting, compared against a committed baseline
  - [ ] fair's counterfactual persona pairs; any verdict flip blocks a release
  - [ ] Run it on every model change and before every release

### 16. Launch disclosures and contributor files
- **Labels:** `documentation`, `owner-action`
- **Extends:** #5, #14
- **Body:**
  - [ ] State the requirements: a Claude account, which plan (after #4), the desktop app for link and LinkedIn reading
  - [ ] Step-by-step install with "what you should see" at each step and a recovery path
  - [ ] Regenerate the screenshots at the release version; make `package:plugin` fail on a version mismatch; fix the "one HTML file" draft
  - [ ] CONTRIBUTING, SECURITY and a Code of Conduct; fix the template labels (`problem`/`idea` to `bug`/`enhancement`); add `good first issue`
  - [ ] Owner decision: the history email; a second maintainer; CI for fork PRs
  - [ ] Lead the directory listing copy with the positioning line (pmm 4)

### 17. Unicode PDF font (split out of #8)
- **Labels:** `enhancement`, `from-review`
- **Extends:** #8 (move the item here and raise it to Now)
- **Body:** Bundle a Unicode font (no CDN), add an RTL flag to docx paragraphs, keep Unicode letters in the file name, and update the "standard fonts" line in the spec. 9 reviewers.

### 18. Cover letters and supporting statements
- **Labels:** `roadmap`, `enhancement`
- **Extends:** none (README "Not yet" has no issue)
- **Body:** Every sentence goes through `checkLine`, using the same per-sentence check as LinkedIn edits. Include a per-criterion mode for public-sector supporting statements (hm-nhs). Build after issue 3. 14 reviewers.

### 19. Referral and outreach helper
- **Labels:** `roadmap`, `enhancement`
- **Extends:** none
- **Body:** For "Apply, with a referral": former colleagues from past employers in the records, alumni of the person's schools, "ask them to submit you before you apply", and a 3-line copy-only ask built from confirmed records and checked like LinkedIn sentences. The app sends nothing. Include an alternative ("or message the hiring manager or recruiter", from fair). Owner decision on scope next to cover letters.

### 20. Career-changer bridge wording
- **Labels:** `roadmap`, `honesty`
- **Extends:** none
- **Body:** "Describe this in your own words" on Transferable and Partly items, opening Add by hand under the right position with the original shown beside it. An optional plain or civilian title kept beside the real title. Alternate spellings treated as one term. Depends on the decision in conflict 2.

### 21. Cancel on every Claude call
- **Labels:** `enhancement`, `tech-debt`
- **Extends:** #11
- **Body:** Thread the screen's `AbortSignal` through the stores (`task.ts:13`, `fit.ts:58`, `build.ts:39`). Add Cancel wherever "Reading" or "Writing" shows, and "Still working" after about 90 s. Confirm what happens if the person leaves the screen mid-call before the copy says "You can keep working".

Re-prioritisations on existing issues (comments, not new issues): **#7** to Next and ahead of #6. **#6** to Later, or close it with a note on LinkedIn's terms. **#8**: split out the own-profile check (issue 5), the Unicode font (issue 17) and Reject undo (issue 9). **#5**: add issues 5, 6, 7 and 16, plus #3 and #4, as prerequisites.

## Consolidated feature list

| Rank | Feature | Why (problem + strongest evidence) | Raised by (agent names, count) | Priority | Effort | Existing issue | Promise risk |
|---|---|---|---|---|---|---|---|
| 1 | Eligibility answers and must-have questions (authorization or sponsorship, relocation, languages, licence or clearance held, notice period; inline Yes / No / With sponsorship; never printed) | Silent gates force Skip; no record kind can hold them (`assessFit.ts:160-168`, `assessFit.test.ts:174`, red F1) | apm, coach, fair, rec, place, immigrant, intl-grad, veteran, hm-retail, hm-gcc, laid-off, hm-cto, priv, red, hm-nhs, nurse, returner, retail-mgr, teacher, hm-ent (20) | Now | M | none | Low; strengthens 1 and 2. Stores sensitive data locally (owner decision) |
| 2 | Review pass: inline source words, text-vs-quote diff, Confirm all only for unchanged records and placed at the foot, guided first-run review, read-through of the facts a resume rests on | Bulk confirm makes promise 1 one click; tests A1-A6 (red); provenance is two clicks deep (agent-ux 1) | agent-ux, red, apm, coach, hm-retail, hm-cto, exec, laid-off, veteran, retail-mgr, uxw, sr-user (12) | Now | M | none (related #9) | None; makes promise 1 real. Tension with speed (conflict 3) |
| 3 | "Left out, and why": dropped lines, records and dates with the failing term; Add by hand prefilled; posting terms you could truthfully add; LinkedIn sentence-level drop | Only counts shown (`resume/copy.ts:17`); this is also the launch proof point (pmm 3) | apm, agent-ux, pmm, ats, hm-ent, hm-retail, veteran, immigrant, intl-grad, retail-mgr, exec, teacher, nurse, laid-off, arch (15) | Now | S-M | #9 (silent date drops) | None, if dropped text never reaches a download |
| 4 | Undo for confirm, reject, move and remove, plus a "Rejected (n)" list with Bring back | Reject is permanent (`profileStore.ts:276-280`); a misclick is distressing (psych 7) | agent-ux, returner, sr-user, psych, exec, pmm, uxw (7) | Now | S | #8 | None |
| 5 | Status dates and follow-ups: `statusChangedAt`, follow-up date, next step that follows the status, Offer live with a deadline, Referral asked, group by status | No dates and `_today` unused (`nextActions.ts:22-26`); Offer in `DONE_WITH` | apm, coach, place, laid-off, retail-mgr, exec, intl-grad (7) | Now | M | none | None; local plain code |
| 6 | Unicode PDF font and RTL support | The PDF refuses names outside WinAnsi (`resumePdf.ts:22-45`) | ats, gcv, hm-nhs, immigrant, laid-off, exec, place, oss, sr-user (9) | Now (raise from postponed) | M | #8 | Low; the font must be bundled (promise 3); spec text changes |
| 7 | Owner-run eval harness: model-drift baseline, counterfactual fairness personas, red-team regression file | Fixtures are hand-written, so CI can't see prompt or model regressions (arch 4); there are no fairness tests (fair 9) | arch, fair, red (3, all experts) | Now | M | #13 | None; fictional data, no telemetry |
| 8 | Person-written bridge wording for career changers ("Describe this in your own words", a civilian or plain title beside the real one, alternate spellings, a per-line choice of your words or the posting's) | The checks block true new-field wording (`postingWords.ts:49-62`, honesty.md role words) | coach, veteran, teacher, nurse, immigrant, hm-retail, retail-mgr (7) | Now / Next | M | none | Medium; the person's words must never count as evidence for role words (red 6) |
| 9 | A4/Letter and international CV basics (page length 1/2/3, optional personal-details block off by default, grades, languages with levels, CV or resume wording) | Letter is hard-coded (`resumePdf.ts:12-13`); there are no personal-detail fields | gcv, place, hm-gcc, hm-nhs, hm-retail (5) | Now (A4) / Next | S (A4) / M | none | Low; sensitive fields must be typed by the person and off by default |
| 10 | LinkedIn data-export import (ZIP/CSV) as the default path; browser reader opt-in | Avoids the s.8.2 automation risk and is the person's own data by construction (priv F1) | priv, dir, buyer (3) | Now / Next | M | #8 (own-profile check) | Strengthens 3; lowers the terms risk |
| 11 | Try-it sample profile, a first-run line on "why this and not ChatGPT", a "What CareerOS can do" permissions screen | Sceptics must upload a resume before they see value (pmm 2, laid-off 3); capability disclosure (dir 6) | pmm, laid-off, dir (3) | Now (launch) | S-M | #5 | None; fictional data |
| 12 | Guided evidence prompts: scope and ownership per position and achievement (team, budget, sites, owned / shared / contributed), "what's not on your resume", frontline mode | Thin honest resumes; no scope fields (`types.ts:44-66`) | hm-ent, hm-gcc, hm-retail, hm-cto, teacher, nurse, retail-mgr, exec (8) | Next | M | none | None; typed and confirmed by the person |
| 13 | Mock interview, with a cheap first step: a phone-screen prep sheet (each number and its source sentence) and gap questions | The week-six job; interviews get no help today | about 23 reviewers; prep sheet from rec, gap questions from coach and returner | Next (ahead of #6) | L (prep sheet S) | #7 | Low, if feedback stays in words with no score |
| 14 | Referral and outreach helper (who to look for from past employers and schools, submit-before-you-apply, a copy-only 3-line ask, an alternative to a referral) | The referral verdict ends in one sentence (`fit/copy.ts` `findReferrer`) | apm, coach, rec, hm-gcc, exec, pmm, fair, intl-grad, place (9) | Next | S-M | none | Low if copy-only and checked; scope sits near cover letters |
| 15 | Structured credentials: ID or number, state, expiry, status, in progress; clearance level and status; optional placement near the top | Credential is name, issuer and year only (`readResume.ts:43`); licence gates decide Skip | hm-nhs, nurse, veteran, rec, hm-ent, hm-retail, immigrant (7) | Next | S | none | Low; numbers printed only if the person chooses |
| 16 | Career break and date notes: a typed break record shown only if chosen; code-computed gaps, short stints, overlaps and years per function | No gap concept anywhere (grep); "5+ years" is judged in Claude's prose (rec 14) | returner, hm-nhs, hm-ent, hm-retail, rec, hm-gcc (6) | Next | M | none | None; computed by code, no invented reasons |
| 17 | Per-resume content control: leave out a role, school, credential or year without rejecting it; fold earlier career; add an unused record line word for word | Every non-rejected position and every year prints (`resume.md`); age bias (exec 1-2) | exec, rec (2) + #8 item | Next | M | #8 (generated lines can't be removed) | Medium; omission must be the person's choice and shown in the redline (conflict 4) |
| 18 | Structured limits compared in code: pay floor with currency, locations and on-site days, named as a clash in the posting's words; never changes the verdict alone | Limits are free text only Claude weighs (`assessFit.ts:33`); Austin vs Chicago (rec 2) | apm, rec, place, hm-gcc, intl-grad (5) | Next | S-M | none | None |
| 19 | Domain-aware fit guidance: career-change analogues, entry-level evidence, UK and India gate examples, "or equivalent experience", screen-risk notes for certifications and years | The prompt is US and generic (`readPosting.ts:27,31`; `assessFit.ts` RULES) | teacher, nurse, hm-gcc, hm-ent, hm-nhs, retail-mgr, intl-grad, returner (8) | Next | S | none | Medium; can push the fit toward flattery (teacher Q1); keep "transferable" tied to a named record |
| 20 | Cover letters and per-criterion supporting statements | README "Not yet"; forms still ask for them; NHS scores each criterion | apm, ats, hm-nhs, arch, oss, buyer, dir, pmm, hm-cto, immigrant, nurse, retail-mgr, veteran, hm-gcc (14) | Next (after fit-prose checks) | M | none | Low, if every sentence goes through `checkLine` |
| 21 | Progress and wellbeing: a "Done recently" line, a warmer empty Today, a rejection acknowledgement, a support signpost, a local "your search so far" | Today shows only what's outstanding; Rejected vanishes silently (psych 2-4) | psych, retail-mgr, apm, coach (4) | Next | S | none | None; counts of the person's own actions only, never a score |
| 22 | "Says more than your record" warning: a quick-tier second check plus a per-line redline of changed verbs; it only adds warnings | led vs helped is a known limit (honesty.md:46) | arch, veteran, hm-cto, red (4) | Next | M | #10 | Low; Claude never overrides a code refusal |
| 23 | Batch triage: bulk add jobs, an automatic fit read after the posting read, "Read the fit for N jobs" | One job at a time; the automatic read happens in first run only (`TargetScreen.tsx:25`) | laid-off, apm (2) | Next | M | none | None; read-only, checked by code |
| 24 | Phone-width pass: 375px screenshots and tests, a stated download path, verdict first and the list collapsed, paste-first on phones | No phone evidence; link reading is desktop-only | nurse, agent-ux, buyer, retail-mgr (4) | Next | M | #4 | None |
| 25 | Privacy controls: a sensitive-details check on upload, a passphrase-encrypted backup, a "what was sent to Claude" log, a retention nudge | Full CVs kept verbatim may carry Art. 9 data (priv 9); backups are plaintext (priv 7) | priv, nurse (2) | Next | M | none | Strengthens 3 |
| 26 | Display and accessibility settings: text size and high contrast, an accessibility statement, keyboard help | Body text is fixed at 14px; there is no conformance statement | a11y, sr-user, buyer (3) | Next | M | #12 | None |
| 27 | Non-English and translated sources: original-language fields with a confirmed English name, an "English-language checks" notice, lakh/crore and non-Western digits | True facts are dropped for Cyrillic sources (immigrant 1); German over-drops, CJK under-checks (gcv 6) | immigrant, gcv, red (3) | Next | M | #10 (partly) | Medium; the checks must stay fail-safe |
| 28 | Projects and coursework record kinds, entry-level framing, portfolio links as evidence | Thin new-grad profiles have nowhere to go (`schemas.ts` RecSchema) | intl-grad, teacher (2) | Next | M | none | None; same quote rule |
| 29 | Coach and outplacement support: a progress summary the candidate makes and sends, an employer page, a one-page employee guide, an opt-in outcome note | No buyer path, and no way for a coach to see progress (buyer 1, place 8) | place, buyer, apm (3) | Later | S-M | none | Medium; must be sent by the person, never collected (conflict 6) |
| 30 | LinkedIn write-back | Saves seconds of copying; needs the write tools `links.md:27` bans; terms risk | listed by most; apm, dir, priv and arch would drop it or rank it last | Later, or close | L | #6 | High (directory and terms risk) |

## Fixes to the current version

| Rank | Defect in 0.1.1 | Severity | Raised by | Evidence | Existing issue |
|---|---|---|---|---|---|
| 1 | An unprovable gate forces Skip and moves the job to tier 4 and off Today; the forced reason is ungrammatical; gates are listed under "Work on these" | Blocker | 20 reviewers (see feature 1); grammar from coach, fair, psych; gaps from rec | `assessFit.ts:160-168`, `assessFit.test.ts:168-174`, `pickGaps` gate rank 0, `assessFit.acme.json` | none |
| 2 | Draft gate: record text is never compared with its quote; long quotes stitch fields; "present" is accepted anywhere in the quote | Blocker | red (tested A1-A6) | `draftGate.ts:149-186`, `cleanDates:45-60` | #10 |
| 3 | LinkedIn reader: a randomised `humanPause`; any profile URL is accepted (third-party scraping) | Blocker (pre-public) | priv, dir | `folio/read.ts:52,63-77`; `linkedinUrl.ts:1-20` | #8 |
| 4 | The plugin runs code that is not in the reviewed bundle (the artifact can change without a version) | Blocker (directory) | dir | `careeros.html` loads `app.js`; RELEASING "Two rules" | #5 |
| 5 | "Free" and install claims leave out the Claude account, plan and desktop-app requirement; the install marker is unresolved | Blocker (launch) | pmm, buyer, retail-mgr, oss | `site/index.html:48`, `README.md:19,25`, RESULTS "free: not run" | #5, #4, #3 |
| 6 | Fit free text (`nextStep`, `reason`, `note`) is unchecked (injection path to Today); there is no verdict floor; requirement text and company are unchecked | Major | arch, red (F1, P1) | `fit.ts:39-44`, `assessFit.ts:75,150,163-173`, `readPosting.ts:76-96` | #10 |
| 7 | Copy says "Nothing is used until you confirm it", but unreviewed records feed the fit and resume, and the fit hides review state | Major | red, agent-ux | `profile/copy.ts:69,89`; `recordList.ts:28`; `FitPanel.tsx:43-47` | none |
| 8 | PRIVACY.md overclaims: feedback note in the URL; delete stops at 1,000 per collection; backups and downloads not covered; "same as a conversation" unverified | Major | priv | `issueUrl.ts:27-33`; `limits.ts:3`, `repo.ts:91-107`; `PRIVACY.md:13,46,54` | #11 (wipe), none (docs) |
| 9 | Role, quantity and figure rules miss common inflation (lead, senior, sole, hundreds, zero, ranges, currency, time units, decimal comma); the headline counts as title evidence | Major | red (tested B1, B5, B6, B9), gcv | `roleWords.ts:7-17`, `numberWords.ts:5`, `numbers.ts:8-9`, `text.ts:10` | #10 |
| 10 | jsDelivr libraries without integrity checks; Google Fonts on every open | Major | arch, priv, dir, oss | `libs.ts:8-27`; font links in `careeros.html` | #11 |
| 11 | Contrast: `--faint` text 2.73-3.04:1; control borders 1.5:1; switch track 1.35:1; h1 focus outline removed | Major | a11y, sr-user, agent-ux | `tokens.css:5,11,36,42`; `shell.css:109`; `Switch.css:11-16` | #12 |
| 12 | Async work not announced (status regions mount only while busy); the toast lasts a fixed 4 s; focus lost after Move or Remove; restore progress chatters | Major | a11y, sr-user | `ResumePanel.tsx:101,122`; `Toast.tsx:28`; `SettingsScreen.tsx:176` | #12 |
| 13 | Exports: no document language on Word or PDF; PDF untagged; Word not the default | Major | a11y, sr-user, ats | `resumePdf.ts:44`; `resumeDocx.ts:52-54` | none |
| 14 | Job heading fuses title, company and dates; "From" and "Until" dates; the "Credentials" heading | Major | ats, rec | `resumeModel.ts:86-93`, `SECTION_TITLES` | none |
| 15 | Fit prompt includes name, email and phone; no rule against penalising gaps or overqualification, or inferring eligibility from proxies; physical and on-site items tiered as gates | Major | fair (+ hm-retail on gates) | `recordList.ts` person case; `readPosting.ts:27` | none |
| 16 | Offer drops out of Today; the next step goes stale after Applied | Major | place, apm, coach | `nextActions.ts` `DONE_WITH`, `_today` unused | none |
| 17 | Jargon and tone: "Deprioritize", "Opportunistic", numbered tiers, record/fact/line used for the same thing, "Read the fit", the neutral Skip line, duplicate strings | Major | uxw, coach, returner, retail-mgr, psych, pmm, teacher, immigrant | `targets/copy.ts:6-11`; `fit/copy.ts:8,22,44`; `assessFit.ts:25,81` | none |
| 18 | "Install as an app" breaks link reading with no warning; job-link claims go beyond what was tested (LinkedIn jobs not run, Workday no result) | Major | retail-mgr, pmm, laid-off, nurse, buyer | `settings/copy.ts` INSTALL; RESULTS browser-read rows | #4 |
| 19 | No Cancel on most Claude calls; `AbortSignal` never passed | Minor | agent-ux, apm, arch | `AddSource.tsx:66`, `FitPanel.tsx:105`, `task.ts:13` | #11 (adjacent) |
| 20 | One yellow Tag means five things | Minor | agent-ux | `Tag.tsx:4-6`, `TargetRow.tsx:79`, `FitPanel.tsx:59` | #12 |
| 21 | Stale listing assets: Settings screenshot shows 0.1.0; "one HTML file" in a draft; stale local `plugin/dist`; plugin README leaves out fonts, the browser capability and `sample` | Minor | dir, pmm, buyer, agent-ux, priv | `site/screenshot-settings.png`; `docs/marketing/r-claudeai.md:7` | #14, #5 |
| 22 | Issue templates apply labels that don't exist (`problem`, `idea`); no CONTRIBUTING or SECURITY | Minor (Blocker for going public per oss) | oss | `.github/ISSUE_TEMPLATE/bug.yml:3`, `feedback.yml:3` | #5 |
| 23 | readResume and readLink lack the "ignore instructions" rule; fullwidth fence lookalikes survive `asData` | Minor | arch, red (C1) | `readResume.ts:36-49`, `readLink.ts:8-19`, `checks.ts:83-90` | #10 |
| 24 | Retry resends the same prompt with no feedback; parse errors are not retried | Minor | arch | `task.ts:15-20` | none |
| 25 | Banned list misses AI-tell verbs, and "Vary how the lines begin" encourages them; "dynamic" is banned in the prompt but not in code | Minor | rec | `writeResume.ts` RULES; `resumeLines.ts` BANNED | none |
| 26 | Today's "Confirm N facts" item opens the whole Profile; the header link order can put a blog before LinkedIn | Minor | agent-ux, rec | `TodayScreen.tsx:9-10`; `headerOf` `.slice(0,2)` | none |
| 27 | Docs pointers: SECOND-ACCOUNT step 1 points to the wrong file; #4 cites `proofs/` instead of `docs/proofs/` | Minor | dir | `docs/proofs/SECOND-ACCOUNT.md:7` | #4 |
