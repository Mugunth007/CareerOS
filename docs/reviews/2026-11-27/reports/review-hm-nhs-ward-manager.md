# Hiring manager (NHS ward manager, Band 7): review of CareerOS 0.1.1

## Verdict
I would not shortlist on CareerOS output alone, but I would trust a candidate who used it more than one who pasted AI text, because every line must rest on a record. It helps against essential criteria only partly: it maps requirements to evidence, but it is built around US private-sector postings and does not treat NMC PIN, right to work or a returner's gap as first-class. It would be fair to an overseas nurse only if their history parses cleanly into position/credential records. (Blind spot: I weigh compliance and patient safety over polish, and "Apply / Skip" language reads as private-sector to me.)

## What works
- Gates first: a must-have that is "new" forces Skip (docs/specs/fit.md "The answer is checked"). Registration and right to work are exactly my gates.
- Nothing invented: lines dropped if a figure, name, tool or acronym is not in the records (resume.md). I fear fabricated competencies on a supporting statement; this blocks them.
- Honesty marks: yellow "Confirm before sending" plus a count before download (site/screenshot-resume.png). I would trust a CV where the candidate had confirmed everything.
- Plain ATS-safe Word/PDF: one column, no tables, real headings (resume.md "Download"). Fine for NHS Jobs upload.
- Skip is stated honestly with a reason (fit.md), which saves my inbox from unsuitable applications.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Credentials/registration | Credential record is only name, issuer, issued year. No registration number, expiry or revalidation date. NMC PIN, DBS, mandatory training and Band are things I check first. A rejected-or-missing gate can't be distinguished from "not stated". | readResume.ts line 43 (`credential: name, issuer, issued`); resume.md builds credentials as name, issuer, year | Add optional identifier and expiry to credential records, shown and confirmable, printed on the resume. |
| 2 | Major | Gates | Gate wording is US-centred: the example knockout is "legally authorized to work in the United States without sponsorship". UK terms (right to work share code, Certificate of Sponsorship, NMC registration, OH clearance, DBS) are not named, so Claude may not classify them as gates. | readPosting.ts lines 27, 31 | Add UK examples to the gate definition; keep "only when the posting states it". |
| 3 | Major | Returners | Gaps are not handled. Position headings print dates only; there is no way to explain a career break, and the fit prompt has no notion of a gap or return-to-practice course. Returners and carers are common in my pool. | resume.md "The page" (headings from position record only); assessFit.ts RULES have no gap handling | Allow a confirmed "career break" position kind (reason, dates) and tell the fit read not to penalise it. |
| 4 | Major | Overseas nurses | Dates, titles and "organization" come only from the position record; overseas titles (Staff Nurse vs Registered Nurse), registration with a foreign body, OSCE/CBT and IELTS/OET are not modelled; US-style spelling and "Austin, TX" header assume US. Names with characters outside Times fail the PDF (resume.md; issue #8 Unicode font is deferred). | resume.md "Download" PDF rule; issue #8 | Raise Unicode PDF font from postponed; add UK date and address conventions. |
| 5 | Major | Supporting statement | Output is a CV (summary, experience, skills), not a statement against the person specification. NHS Jobs asks for evidence per essential criterion, usually STAR-shaped. Cover letters are on the "Not yet" list. | README "Not yet"; resume.md sections | A supporting-statement draft, built per criterion from the fit items, same checks. |
| 6 | Minor | Fit read | Fit items map to requirements and show records, which is the right shape for essential vs desirable, but tiers are gate/core/listed, not essential/desirable; and "Apply, with a referral" does not apply to NHS shortlisting, which is anonymised. | fit.md "Reading it"; assessFit.ts tierFor | Treat NHS "Essential" as gate/core and "Desirable" as listed; hide referral advice when the posting is a public-sector one. |
| 7 | Minor | Verification | Confirmed marks are the candidate's own say-so; I can't verify them. The downloaded file carries no marker. | resume.md Download: marks do not appear in files | Fine for promise 1, but tell candidates employers will check PIN and references; add a "evidence you can show" next step. |
| 8 | Minor | Language | "Skip this one", "Apply", "ATS-safe" and "ARR" style samples (screenshot) read as sales and US. Samples use $ and Austin. | screenshot-resume.png | Add a UK/NHS example fixture. |
| 9 | Idea | Advice | Nothing tells candidates about my kind of role: values-based answers, Band descriptors, shortlisting being scored against each essential criterion, and that unmet essentials are rejected without reading further. | no mention anywhere in app/specs | A short "public sector postings" note in the fit panel. |

## Missing for someone like me
1. NMC PIN, expiry and revalidation on the credential record.
2. A returner's gap and return-to-practice course that is stated, not hidden.
3. Per-essential-criterion supporting statement.
4. UK conventions (dates, address, no photo/age, referees) and overseas-registration fields.
5. UK right-to-work wording as a gate.

## Questions for the owner
1. Is CareerOS meant for non-US and public-sector postings, or is US private-sector the stated scope?
2. Should credentials carry identifiers (registration numbers) given they are sensitive personal data held in the user's own account?
3. Is "no referral advice for anonymised shortlisting" a case you want to support?

## How I reviewed
On paper only, as instructed (no browser, dev server or tests). I read PROTOCOL.md, docs/specs/resume.md and fit.md, readResume.ts, readPosting.ts and assessFit.ts prompts, resumeModel.ts, the README "Not yet" list, the open issues list, and site/screenshot-resume.png. I did not open screenshot-targets.png or the fixtures. Findings about overseas names and UK terms in the prompts are inferred from the absence of such terms (grep found none for NMC, UK or returners).

## Features to build
| # | Feature | Why | Who it is for | Priority | Rough effort | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Credential identifier and expiry (NMC PIN, DBS, training) | credential record has name/issuer/year only (readResume.ts:43) | Regulated professions: nurses, teachers, engineers | Now | S | Yes, confirmed and sourced |
| 2 | UK/public-sector gate wording (right to work, registration, DBS) | gate examples are US-only (readPosting.ts:27,31) | UK and non-US candidates | Now | S | Yes |
| 3 | Career break / gap record, shown and not penalised | no gap handling in resume.md or assessFit rules | Returners, carers, laid-off | Next | M | Yes |
| 4 | Unicode PDF font (open, issue #8) | PDF refuses some name characters | Overseas candidates | Next | M | Yes |
| 5 | Per-criterion supporting statement (extends the "cover letters" Not yet item) | NHS Jobs scores each essential criterion | Public-sector applicants | Next | L | Yes if each line is code-checked |
| 6 | UK locale for dates, address, and fixtures | sample is Austin, TX and $ | UK users | Later | S | Yes |
| 7 | Public-sector notes in fit panel (anonymised shortlisting, no referral) | referral tier does not fit NHS Jobs | Public-sector candidates | Later | S | Yes |
