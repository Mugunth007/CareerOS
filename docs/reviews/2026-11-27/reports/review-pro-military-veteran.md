# Military veteran (retired Army E-7, logistics): review of CareerOS 0.1.1

## Verdict
I would try it, and I would trust its "skip this one" more than the transition office's workshop, because it says no and gives a reason. But it does not translate my service into civilian terms. By design it only repeats my own words back, so my 20 years of NCOER-speak would come out as acronyms civilians can't read, or get cut by the checks. I'd tell a buddy to use it for the skip/apply read and for keeping a clean data trail, and to do the translation by hand.

## What works
1. Skip advice is blunt and has a reason. assessFit.ts: "Be honest, not encouraging. Telling someone to skip is as useful as telling them to apply." Never a score (assessFit.ts RULES). Matches how I'd brief a mission.
2. Clearance is treated as a gate. readPosting.ts line 27 and assessFit.ts line 27: a clearance or citizenship requirement with nothing in the profile means "skip". Cleared jobs sort out fast.
3. Every fact keeps its source words and nothing counts until I confirm (profile.md "Reading the screen"; copy.ts "Where this came from"). That is how I want an evaluation: show me the source.
4. Headings, titles, companies and dates in the resume come from the profile record only (resume.md "The page"). No quiet title inflation.
5. Backup, restore and delete are plain. DELETE must be typed, and failures say what to do (settings.md). No server (PRIVACY.md). Good for someone who guards his records.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker (for me) | Translation | The honesty checks block civilian translation. A line is dropped if a role word (manager, director, officer, chief, head of) is not in the records. Acronyms and proper terms must be in the records. Words from the job's requirements (5+ letters) not in the records drop the line. So "NCOIC of supply" cannot become "operations manager" or "inventory control", and Claude can't expand "S4", "MTOE" or "PBO". Nothing tells me this happened except "N lines left out". | honesty.md "A role word anywhere in a line"; resume.md "A line Claude writes is dropped when it uses a word from the job's requirements"; resume.md "dropped" count | Add a "civilian wording" field on a record, typed by me and shown next to the military wording, so a checked bridge exists. Say in the UI why a line was cut (which word). |
| 2 | Major | Titles and ranks | Resume heading is "title · organization · dates" verbatim from the position record (resume.md). A veteran gets "First Sergeant · Charlie Co, 2-505 PIR" at the top of a civilian resume. Editing the title to "Operations Manager" is allowed but replaces the real title, and the source quote becomes "Typed by you" (profile.md "Editing by hand"). The honest record is lost, and the fit and LinkedIn checks then see a title I wrote. | resume.md "The page"; profile.md "Editing by hand" | Keep two titles per position: as served, and as civilians read it. Resume shows civilian first with the real one in brackets. |
| 3 | Major | Acronym reading | Resume reader prompt requires every field in its own quote (readResume.ts line 47). NCOER bullets are all-caps shorthand and often scattered over blocks (rater/senior rater comments, "Rated NCO"). Nothing in the copy or spec says NCOERs, DD-214 or ERBs are a supported source. Fallback is paste or add by hand. I assume (not seen) a DD-214 or a scanned ERB would hit "We couldn't read text from this file" (profile copy SCANNED_FILE). | profile/copy.ts; readResume.ts; honesty.md "Known limits" | Name military documents in the add-source screen and in the reader prompt (rank, MOS, unit, deployments). Test with a fictional NCOER fixture. |
| 4 | Major | Clearance | A clearance can only be a "credential" record: name, issuer, issued (readResume.ts line 43). No level, status (active/inactive), investigation date, or whether it's reinstatable. Gate check says skip if "nothing in the profile shows it", so a clearance I left off the resume (OPSEC habit) gives a wrong "skip". The resume also prints it as "name, issuer and the year" with no warning about putting it on a document. | readResume.ts:43; resume.md "Education and credentials lines"; assessFit.ts:27 | Give clearance its own fields (level, status, last investigation year). When a gate is cleared by a record, say "Skip because no clearance is in your profile - add one if you hold it." |
| 5 | Major | Honesty vs "led/helped" | The checks cannot see scope: "led" versus "helped". Military writing blurs this ("responsible for", "oversaw 140 soldiers"). I read every line myself, but a fast read on a 60-line resume isn't a check. | honesty.md "Known limits" | Show verbs Claude changed against my words (redline per line, not just the list). |
| 6 | Minor | Numbers | Figures like "$14M of equipment" or "140 personnel" pass only if exact. Claude may not round or convert (writeResume.ts line 24). Good, but "Soldiers" vs "staff" is again a term outside the records. | writeResume.ts:24 | Let me add a one-line bridge ("soldiers = staff") that the checker treats as my words. |
| 7 | Minor | Tone | Site and first-run copy ("This takes about ten minutes", promises up front) read a bit like marketing to me. I'd still believe it because the checks are code. Believe-it test: "Where this came from" quote on each fact. | firstrun/copy.ts; site/index.html | Lead with the proof (screenshot-resume.png shows the yellow "confirm" bars) not the promise. |
| 8 | Minor | Screenshots | Resume screenshot shows 15 of the lines flagged. For a veteran with a long profile, "15 lines rest on facts you haven't confirmed" is a lot of clicks. "Confirm all from this source" helps (profile.md), but it also hides the "check each one" intent. | site/screenshot-resume.png; profile.md | Fine. Keep per-source confirm, but show a count of changed words. |
| 9 | Idea | Jobs | No federal or contractor job help (USAJOBS format, KSAs, Skillbridge). Job finding is in "Not yet". | README "Not yet" | Later. |

## Missing for someone like me
1. A civilian-wording bridge for titles, MOS, and duty descriptions that I author and the checks accept.
2. NCOER, ERB, DD-214 and VMET as named sources, with a fictional sample.
3. A clearance record with level and status, and a handling note for what goes on a resume.
4. A way to see why a line was cut, with the word that failed.
5. Skip advice that says a gate can be met by a record I haven't added yet.
6. Federal resume format (long form with hours per week).
7. Spouse/family-friendly: nothing needed, but a transition-office hand-off (export a plain text of the profile) would be useful.

## Questions for the owner
1. Is a human-typed civilian bridge ("served as" and "civilians call this") acceptable under promise 1, as long as the words are mine and sourced as "typed by you"?
2. Do you want to support military documents (NCOER, ERB, DD-214) as named sources, or leave veterans to paste text?
3. Should a clearance be a first-class record, given it decides gates?

## How I reviewed
On paper only, because many reviewers run in parallel. I did not use the browser, start the dev server, or run tests, e2e or build. I read docs/reviews/PROTOCOL.md, README.md, PRIVACY.md, docs/specs (honesty, profile, resume, firstrun, linkedin-edits, settings, targets), app/src/features/*/copy.ts (firstrun, profile, resume), the prompts in app/src/ai/tasks (assessFit, readPosting, readResume, writeResume), open GitHub issues, and site/screenshot-resume.png. Claims about how the app behaves with a real NCOER or DD-214 are assumptions from the prompts and specs. I did not see them run. I did not read my-trial/. Blind spot: I distrust marketing, so I weighted code-checked behaviour over copy.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Civilian-wording bridge: a typed "civilian title / plain description" on positions and achievements, shown beside the original | Role-word, acronym and requirement-word checks drop translated lines (honesty.md; resume.md). Editing the title replaces the real one (profile.md) | Veterans, and anyone with industry jargon (government, academia, nonprofits) | Now | M | Yes, the words are the person's and sourced as typed |
| 2 | Clearance record: level, status, last investigation year, with a resume handling note | Clearance is a credential with name, issuer, year only (readResume.ts:43); gate "skip" depends on it (assessFit.ts:27) | Cleared veterans and contractors | Now | S | Yes |
| 3 | Military sources: NCOER, ERB, DD-214 prompts and a fictional sample | Reader needs every field in its own quote (readResume.ts:47); no mention of military documents anywhere | Veterans | Next | M | Yes |
| 4 | "Why this line was cut": show the word that failed, per dropped line | Only a count is shown (resume.md "dropped"). Open issue #10 covers fact-check gaps in part | Everyone, veterans most | Next | S | Yes (#10 related) |
| 5 | Skip advice that names the cheapest fix for a gate ("add your clearance if you hold it") | Gate with no record gives "skip" (assessFit.ts:27) even when the fact is just missing | Everyone with eligibility gates | Next | S | Yes |
| 6 | Per-line redline against my original words, with changed verbs flagged | "led" vs "helped" is a known limit (honesty.md) | Everyone | Next | M | Yes |
| 7 | Cover letters | In README "Not yet" | Everyone | Later | L | Needs the same checks |
| 8 | Mock interview (issue #7) | Veterans know the field but not the civilian interview. Roadmap issue #7 | Veterans, career changers | Later | L | Yes if it uses the profile only |
| 9 | LinkedIn write-back (issue #6) | Copy-and-paste works; priority is right at Later | Everyone | Later | L | Yes |
| 10 | Federal resume export (long form) | USAJOBS needs hours/week, supervisor, salary per role; not offered | Veterans going federal | Later | M | Yes if fields are typed by the person |
