# Immigrant mechanical engineer (Oleksandr Bondarenko): review of CareerOS 0.1.1

## Verdict
I would try it, because "no invented facts" and "skip this one" are what I need after months of silence from employers. I would not yet recommend it to a friend with a Ukrainian resume: nothing in the code or specs deals with translated sources, non-English names, or "Canadian experience", and I fear the checks would drop true facts. English copy is mostly plain; a few words I must guess.

## What works
1. Honest skip advice with reason and at most three gaps, no score (`app/src/ai/tasks/assessFit.ts` RULES; `fit/copy.ts` "Skip this one"). Words I can read.
2. Nothing counts as confirmed without me; every fact shows its source words (`docs/specs/honesty.md`). Useful when a translator may have changed my words.
3. Work authorization and licences are "gate" requirements checked first (`assessFit.ts`, `readPosting.ts` gate line). I am a permanent resident, so this matters.
4. Data stays in my Claude account; backup, restore and "Type DELETE to confirm" are clear (`settings/copy.ts`). Honest line: "What you add is sent to Claude to be read."
5. Unicode-aware text handling (`honesty/text.ts` NFKC, `\p{L}` word matching), so Cyrillic text is at least read as words, not garbage.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker (assumption: untested, paper only) | Honesty checks, translated sources | Every fact's key words (organization, title, school, degree) must appear in its own quote, and the quote must be copied "letter for letter" from the source. If my resume is Ukrainian or a mix, Claude would write "Zaporizhstal" or "Mechanical Engineer" in English while the quote says "Запоріжсталь" / "інженер-механік". The English field is not in the quote, so the fact is dropped and counted as "left out". My true 18 years could vanish. | `docs/specs/honesty.md` "A fact must be held by its own quote"; `readResume.ts` RULES ("copied letter for letter", "Every field ... written in its own quote"); no mention of translation or transliteration anywhere in specs or prompts (grep: none). | Decide a rule for non-English sources: keep fields in the source language and add an optional English display name that I confirm, or accept a person-confirmed translation. Add a test with a Ukrainian resume. |
| 2 | Major | Honesty checks, proper terms | Resume lines in English must use proper names that are in my records. If the record holds "Запоріжсталь" and the line says "Zaporizhstal", the proper-term rule refuses the line as "term not in records". Ukrainian companies and products (ДСТУ, ХТЗ) have no fixed English spelling. | `honesty.md` Resume lines, proper-term rule; `text.ts` WORD compares exact lower-case words. | Let me store two spellings of a name (original and English) and treat them as the same term. |
| 3 | Major | Resume PDF | PDF uses only the built-in Times font. A name or employer with Ukrainian letters (є, ї, Cyrillic) or even Škoda makes PDF refuse; I am told to use Word. Many Canadian employers ask for PDF. Already known, postponed. | `resume/copy.ts` NO_PDF_NAME, NO_PDF_LINE; `resume.md` line 50; issue #8 "PDF can't show characters outside the built-in font". | Raise #8 priority for my group. Also offer an ASCII form of my name for the PDF. |
| 4 | Major | "Canadian experience" | The tool never mentions it. My problem is employers asking for it, and the fit read marks my plant work as "new" or "transferable" for Canadian roles. No help to show standards I know (ISO, ASME, GD&T) as equal, nor Canadian items I lack (P.Eng, EIT, WHMIS, Engineers Canada recognition). | Grep for "canad", "recogni" in README, specs, copy: no hits. `fit/copy.ts` RESULT_LABELS only met/partly/transferable/new. | Add a plain gap note: "This asks for Canadian experience. Your records show X abroad." Name licensing (P.Eng) as a gate that I can state as "in progress". |
| 5 | Major | Profile: degree and licence in progress | My degree "needs recognition". I can only store facts written in a source. A status like "credential assessment in progress" has no place; if the gate asks for P.Eng or recognised degree, verdict is "skip" even if I am applying for it. | `assessFit.ts` ("If a gate has nothing in the profile ... the verdict is skip"); profile kinds are person/position/education/credential/skill/link/achievement. | Allow a confirmed note "in progress" with date, and let the fit read say "partly". |
| 6 | Major | Gate: work authorization | No place to say "permanent resident". If a posting says "must be authorized to work in Canada", nothing shows it and I get "Skip". The profile cannot hold a fact that is not in a resume. | `readPosting.ts` gate wording; `assessFit.ts` gate rule; `profile.md` has no authorization field (grep: none). | Add one confirmed line "Work authorization" I type myself. |
| 7 | Minor | Download file name | File name replaces every character outside "letters, digits and hyphen" with a hyphen. If "letters" means ASCII, my Cyrillic name gives an empty part. Assumption: not checked in code. | `resume.md` line 46. | State and test that non-Latin letters or transliteration give a sensible name. |
| 8 | Minor | Digits in other scripts | A line with non-ASCII digits is refused. Fine for safety, but the message to me is unknown; I may not understand "a figure that is not in the records". | `honesty.md` Numbers; `checks.numbers.test.ts:127`. | Say in plain words which line and why. |
| 9 | Minor | Language of the interface | Idioms and jargon slow me: "fit read", "Read the fit", "Work on these", "Standard wording", "Records behind", "Reject", "Apply, with a referral". "Referral" and "gate" I knew only after thinking. Most other strings are short and clear. | `fit/copy.ts` lines GROUPS, READ_THE_FIT, STANDARD_WORDING, WORK_ON_THESE; `firstrun/copy.ts`. | Replace "fit read" with "job check"; add one-line help for "referral" ("someone who works there tells the company about you"). |
| 10 | Minor | Lists of dropped facts | "N were left out because their words aren't in ..." tells me facts are lost but I would not know it is because of language. I would think the tool failed. | `honesty.md` gate paragraph; `readResume.ts`. | Show which facts and why, with the option to add by hand (exists: `ADD_BY_HAND`). Say "Your resume is in another language" when the source is not English. |
| 11 | Idea | LinkedIn | I may have a Ukrainian-language LinkedIn. The edits write English text from records; nothing explains language choice. | `linkedin/copy.ts` NEED_LINKEDIN; `linkedin-edits.md`. | Ask which language the profile should be in. |

## Missing for someone like me
1. A clear statement of what happens with a resume not in English, or translated by a service.
2. A way to name a company in both spellings (original and English).
3. Permanent resident status and credential-recognition status as honest, confirmed notes.
4. Help explaining Ukrainian experience in Canadian words (for example plant job titles to Canadian titles), with my confirmation of each.
5. Working PDF with Cyrillic or accented letters.
6. A first-run message that says what languages work.

## Questions for the owner
1. Is a translated or non-English resume a supported source? If yes, what is the rule for fields in two languages?
2. May the profile hold person-typed, confirmed status facts (work authorization, credential in progress) that are not in a resume?
3. Should "Canadian experience" gaps get their own plain explanation in the fit read?

## How I reviewed
Paper only, by request: the browser, dev server, tests and build were not used, because many reviewers run in parallel. I read `docs/reviews/PROTOCOL.md`, `docs/specs/honesty.md`, `resume.md`, `fit.md` greps, the copy.ts files for firstrun, fit, settings and linkedin, `readResume.ts`, `assessFit.ts`, `honesty/text.ts`, the open issue list (#3-#14, #45) and the README "Not yet" list. I did not open the site screenshots. Findings 1, 2, 7 are inferences from the rules and prompts, not seen running (assumption). Could I understand every screen: I could judge only the strings; most are clear, a few terms (finding 9) need guessing. Did checks wrongly drop true facts because of foreign names: probably yes for Cyrillic or mixed sources, by the rule in finding 1; not tested. I read English slowly; idioms like "Work on these" and "Standard wording" cost me time.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Non-English source support: keep original-language fields and a confirmed English name | True facts dropped when key words are not in quote (`honesty.md`, `readResume.ts`); no translation rule in specs | Immigrants, translated resumes | Now | M | Yes, I confirm each pair; quote stays the original |
| 2 | Two spellings of a name treated as one term | Proper-term rule refuses "Zaporizhstal" vs "Запоріжсталь" (`honesty.md`) | Same | Now | M | Yes |
| 3 | Unicode font in PDF (open issue #8) | `NO_PDF_NAME` / `NO_PDF_LINE` push me to Word | People with accented or Cyrillic names | Now (raise priority) | M | Yes |
| 4 | Self-stated status facts: work authorization, credential in progress | Gate rule gives "skip" with nothing to show (`assessFit.ts`) | Newcomers, PR holders | Next | S | Yes, typed and confirmed by me; labelled as my words |
| 5 | "Canadian experience" gap explanation in the job check | No mention anywhere; employers' main block | Newcomers | Next | S | Yes, no score |
| 6 | Plain-language glossary and "simple English" pass on fit copy | Jargon in `fit/copy.ts` | Second-language readers | Next | S | Yes |
| 7 | Show why facts were left out, by name, with reason | Only a count is shown now | Everyone | Next (related to issue #9/#10 items) | S | Yes |
| 8 | Title and standard mapping helper (plant titles to Canadian titles, ISO/ASME) with my confirmation | Titles differ across countries; fit read says "new" | Engineers and trades from abroad | Later | L | Yes if each mapping is confirmed |
| 9 | LinkedIn write-back (open issue #6) | Copying edits by hand (`linkedin/copy.ts` FOOTNOTE) | Everyone | Later (copying works) | L | Yes, with consent |
| 10 | Cover letters (README "Not yet") | Many Canadian employers ask for a letter explaining foreign experience | Newcomers | Later | M | Needs same fact checks |
