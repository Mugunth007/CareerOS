# Grace Adeyemi, ICU nurse moving to clinical informatics: review of CareerOS 0.1.1

## Verdict
I would try it once on my phone after a shift, and I would keep using it only if the profile step kept my RN licence and my Epic super-user work as real, quoted facts. It is honest and calm, and the "skip" call is what I want, because I cannot afford to waste an evening on a job that needs a licence or degree I lack. But nothing in the code is built for a nurse. Licences are a name, an issuer and a year (no state, no number, no expiry). The tailored resume refuses the job's own wording, which is the vocabulary I need to bridge into informatics. I cannot say it works on a phone, because I could not run it. I judged the phone only from the CSS.

## What works
- The tool will not invent facts. Each record keeps its quote, and anything unquoted is dropped (docs/specs/profile.md "What is kept"). I trust that more than a generic resume builder, because my certifications and unit numbers must be exactly right.
- The fit read names "transferable" and requires the record that supports the bridge (assessFit.ts line 32; spec fit.md). That is the right idea for nursing to informatics.
- Skip advice: a missing must-have forces "Skip this one" with a plain reason (fit.md "The answer is checked"). Licences are listed among the gates in assessFit.ts line 27 and readPosting.ts line 27.
- First run is short and says "You can stop and come back" (firstrun/copy.ts). Progress is read from data, so I can resume after falling asleep mid-step (firstrun.md).
- Phone basics exist: the sidebar becomes a top bar below 720px, icon-only below 520px (shell.css 114-165), and the edit buttons are always visible on touch screens (resume.css line 20, resume.md).

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Resume honesty vs bridging | The resume check drops any line that uses a requirement word (five letters or more) which none of its supporting records contain. "The job's wording is not evidence." For me this means a summary line like "Epic super-user bringing bedside workflow insight to clinical informatics" is dropped if "informatics" is in no record. The bridge sentence is the one I most need. | resume.md "The answer is checked", the word rule | Allow a clearly marked "target" line the person writes and confirms as an aspiration (not a fact), or a headline slot that is not a claim of experience. Tell me which word caused the drop. |
| 2 | Major | Credentials | A credential has only name, issuer and issued (YYYY or YYYY-MM). RN licence needs state, number and expiry or status. BLS, ACLS, CCRN, PCCN and the compact-licence (multistate) status are the first thing a hiring manager checks. Expiry matters for the gate check too. | types.ts lines 47-52; readResume.ts line 43 | Add optional "state", "expires" and "status" fields. Use them in the gate check so "RN licence in Texas" can be met, and keep the licence number out of the resume. |
| 3 | Major | Fit and bridge | The fit read can say "transferable", but the prompt gives no help with nursing-to-tech translation. Examples are charge-nurse as coordination, Epic super-user as system adoption and training, and downtime procedures as incident response. Without that, I expect "New to you" on "requirements gathering" and "stakeholder management" even though my super-user work shows them. A false "Skip" would also push me out of the right jobs. Reading on paper, I cannot confirm the actual output. | assessFit.ts lines 27-32 | Add a short prompt block on clinical-to-product bridges, still requiring a named record. Show the bridge in the row ("Transferable: your Epic super-user work") and not only the verdict. |
| 4 | Major | Phone | I cannot confirm it works on a phone between shifts. The CSS has breakpoints at 720px and 520px, but only the shell, drawer, menu and field are covered. There is no phone screenshot in site/ (only desktop 1280px, such as screenshot-targets.png), and issue #4 lists desktop checks still open. Paste-heavy steps (resume, posting) are long text on a small keyboard. A resume DOCX/PDF download from a phone browser or the Claude app is unproven. | shell.css; site/screenshot-*.png; gh issue 4 | Add phone screenshots for all three first-run steps, the fit panel and the resume. State where download works on mobile. Offer "Save for later" for a pasted job link. |
| 5 | Major | Reading a posting by link | Links only work inside the Claude desktop app's browser. On a phone I would have to paste the full posting, which is at least 200 characters and long. | targets.md "Adding a target" (the desktop app message) | Say on the add-job screen up front, before I try, that a phone needs pasted text. Say whether the share sheet or paste-from-clipboard works. |
| 6 | Minor | Super-user evidence | Achievements are bullets with numbers. Super-user work, such as training 40 nurses on an Epic go-live, is informal and often has no number and no title. Nothing nudges me to add it, and readResume only reads what the resume says. | readResume.ts line 46; profile.md "Add by hand" | After the resume read, prompt: "Anything you did that is not on your resume? Go-lives, training, build feedback, committees." Each answer becomes a typed, confirmed record. |
| 7 | Minor | First run | "What kind of role do you want next?" is free text. I would write "clinical informatics or health-tech product". It is saved as direction and sent to the fit read, but nothing says it changes how a bridge is judged. Step 3 asks for a job straight away, though I may not know which roles are realistic (Clinical Informaticist, CMIO-track, product analyst). | firstrun/copy.ts; fit.md "What Claude is given" | Offer example roles under the field. Say that the direction shapes the read. |
| 8 | Minor | Certification study | I am studying for an informatics certification. Credentials do not have "in progress". The tool would drop it or misstate it as held. | types.ts credential; resume.md (credentials line, one per record) | Allow "In progress, expected <date>" on a credential, shown as such on the resume. |
| 9 | Minor | Tired-reader copy | Copy is calm and short (good). The fit panel has many labels: "Must have", "Core", "Also listed", "You have this", "Partly", "Transferable", "New to you", "Work on these", "Standard wording". At the end of a 12-hour shift I want the verdict and one line first. | fit/copy.ts | Keep the verdict and reason above the fold on a phone, with the requirement list collapsed by default. |
| 10 | Idea | Privacy for clinical work | Resume text may include patient-adjacent details (unit, case examples). Nothing warns me not to paste anything that identifies a patient. | PRIVACY.md (not checked in detail); readResume prompt | One line at the paste box: "Leave out patient details." |

## Missing for someone like me
1. Licence and certification fields (state, expiry, compact status, in progress) used by the gate check.
2. A way to turn informal super-user work into confirmed evidence, with a prompt.
3. A bridge-aware fit read that shows what carries over and what does not.
4. Proof that the whole journey works at phone width (screenshots, download behaviour).
5. A clear way to state a target role without it being treated as a claim of experience.
6. Job finding. It is in "Not yet", so I would still need to look on other sites.
7. Cover letters ("Not yet"). Many informatics roles still ask for one.

## Questions for the owner
1. Is the "job wording is not evidence" rule worth blocking all target-role language in the summary, or can a marked, confirmed "aspiration" line be allowed?
2. Is phone a supported surface? If yes, which parts must be tested at 375px and which download paths work?
3. Should the gate check understand structured licences (state, expiry) or stay text-only?

## How I reviewed
On paper only, as asked: I did not use the browser, start the dev server or run tests. I read PROTOCOL.md, README, the specs for firstrun, profile, fit, targets and resume, the copy.ts files for firstrun and fit, the prompts in assessFit.ts, readResume.ts and readPosting.ts, the credential type, shell.css breakpoints, the open issue list, and site/screenshot-targets.png (desktop only). I did not read linkedin-edits.md or settings.md in full, so I have no findings on LinkedIn edits, backup or delete beyond the list in the protocol. What I wrote about phone behaviour is inferred from CSS. Whether the fit read finds the nursing-to-informatics bridge is also an inference from the prompt, not from output.

Answers to the two questions: Does it work on a phone between shifts? Unproven. The layout adapts, but there is no phone evidence and link reading is desktop-only. Did it find the bridge from nursing to informatics? Not shown. The mechanism ("transferable" with a named record) is right, but the prompt has no clinical-to-tech guidance, and the resume check would remove my bridge language.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority | Rough effort | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Structured licences and certifications (state, expiry, status, in progress) used by the gate check | Credential has only name, issuer, issued (types.ts 47-52). Licence gates decide Skip. | Nurses, other licensed professions, career changers studying for a certification | Now | S | Yes. Quoted, confirmed by the person. |
| 2 | Phone-width pass: screenshots, tests and a stated download path | No phone screenshot in site/; issue #4 open; link reading desktop-only | Anyone using it after work on a phone | Now | M | Yes |
| 3 | Marked "aspiration" line (target role) allowed in summary and LinkedIn headline, confirmed by the person | The job-wording rule drops bridge language (resume.md) | Career changers | Now | M | Yes, if shown as a goal and not a claim |
| 4 | Bridge-aware fit read (what carries over, what does not, shown in the list row) | Prompt requires a named record but gives no clinical-to-tech guidance (assessFit.ts 32) | Career changers | Next | S | Yes |
| 5 | "What is not on your resume" evidence prompt after the resume read | Super-user and committee work is often unwritten; readResume only reads the file | Nurses, teachers, any informal-role worker | Next | M | Yes. Typed and confirmed records. |
| 6 | Collapsed fit panel on phone (verdict and reason first) | Many labels in fit/copy.ts for a tired reader | Phone users | Next | S | Yes |
| 7 | Mock interview (open issue #7) | Informatics interviews are scenario-based; career changers have no practice | Career changers | Later | L | Yes if it uses only confirmed records |
| 8 | LinkedIn write-back (open issue #6) | Copy-and-paste LinkedIn edits are hard on a phone | Phone users | Later | L | Yes, with the person confirming each edit |
| 9 | Cover letters ("Not yet" list) | Many informatics roles ask for them and the bridge story fits there | Career changers | Later | M | Yes, with the same line check |
| 10 | Role examples under "What kind of role" in first run | Career changers do not know the job titles | Career changers | Later | S | Yes |
