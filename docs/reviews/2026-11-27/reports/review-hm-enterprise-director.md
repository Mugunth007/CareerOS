# Hiring manager, enterprise supply chain director: review of CareerOS 0.1.1

## Verdict
The file format is right for Workday: one column, real headings, real bullets, a text-based PDF, a Georgia or Times serif, no tables, headers or footers, and a ".docx" named by name and company. The content is honest. It would reach my shortlist only if the candidate's profile already has scope numbers (team size, spend, sites), the certifications and the dates. CareerOS never asks for those and never tells the candidate to supply them. I would trust its fit read more than most candidates' own judgment. As a screener I would still pass a resume that has no leadership scope.

## What works
- ATS-safe export. docs/specs/resume.md "Download": Letter, 0.75 inch margins, one column, real heading paragraphs, real bullet list, no tables, text boxes or images. app/src/export/resumeDocx.ts uses HEADING_1/2/3 and a single font. The PDF is text, not an image.
- Predictable section order and headings: Summary, Experience, Skills, Education, Credentials. Workday and HR parsers read these names correctly. Titles, organizations and dates come from the position record, so dates are never invented (headingOf in resumeModel.ts, "Jan 2025 – Present").
- Credentials are built by code from records (resume.md "The answer is checked"). A candidate cannot get a "PMP" onto the page unless a credential record exists, and Claude cannot add it. That protects me from padded certifications.
- Numbers are code-checked. A figure in a line must be in the records it rests on. That is what I want for "$2.4M" or "reduced inventory 18%".
- Fit read refuses to flatter and forces Skip when a gate is missing (fit.md). That saves me applications from people who lack a required licence or work authorization.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Content gap | Nothing prompts for management scope. The Achievement record holds only text and numbers; the Position record has title, organization and dates. There are no fields for team size, direct reports, budget, sites or spend. I screen on "managed 40 people across 3 DCs". | app/src/model/types.ts lines 44-66; writeResume.ts RULES say never add "a scope or an ownership" the records do not show. | Have the resume reader and profile builder ask for scope per position (reports, budget, sites). Prompt the candidate to add it as a fact. |
| 2 | Major | Credentials | Credentials appear at the bottom, after Education. My HR keyword screen looks for PMP, CPIM, CSCP, Six Sigma Black Belt and APICS. There is no option to surface them in the summary or near the top. The summary is only 1-2 lines written by Claude and limited to what records support. | resume.md "Sections in this order". The Credential record has name, issuer, issued only, with no expiry or ID number. | Allow a code-built "Certifications" line under the header. Add expiry and a verification ID or number as optional fields. |
| 3 | Major | Keywords vs honesty | Claude drops any line using a job-requirement word not in the records. A candidate who did "S&OP" but wrote "sales and operations planning" can lose the line, and the posting's exact term never reaches the page. The screen is a keyword match; the tool avoids keywords by design. | resume.md: "The job's wording is not evidence" and the 5-letter prefix rule. fit.md bans any mention of ATS. | Be open with the candidate: tell them to add the posting's term to their profile as their own skill if it is true. Show which required keywords the resume does not contain, as plain words, never a score. |
| 4 | Major | Fit read vs my posting | Gates are only legal or eligibility conditions (work authorization, clearance, licence). A "PMP required" or "10+ years in operations" line is probably tier core, so the read says "partly" and not Skip. In practice HR will screen out those candidates. The candidate should hear that. | app/src/ai/tasks/readPosting.ts line 27 defines gate narrowly. fit.md "Gaps" puts must-have failure first only for gates. | Treat a stated certification or years of experience as a screen risk, and say "HR will likely filter on this". Do not call it a gate. |
| 5 | Minor | Header | Header has no LinkedIn when the link is unconfirmed, and only two links are allowed. I expect LinkedIn and city/state. This is fine, and the yellow "Confirm before sending" is clear. | resume.md "The page"; screenshot-resume.png shows "Austin, TX · email · phone". | Keep. Warn the candidate that an unconfirmed LinkedIn is dropped silently. |
| 6 | Minor | Review screen | Yellow marks on 15 lines in the screenshot ("15 lines rest on facts you haven't confirmed") tell me the sample candidate downloads before confirming. The download dialog warns but allows it. | screenshot-resume.png; resume.md "Download". | Fine for a free tool. I would block nothing. |
| 7 | Minor | Tenure | Experience shows dates as "Jan 2025" or only "2025". Fine. There is no gap explanation, and for a laid-off candidate there is no way to write "Career break, caring for family". | resume.md "Experience"; headingOf in resumeModel.ts. | Allow a position-like record with no employer for a career break or contract period. |
| 8 | Idea | Verification | The honesty marks are invisible in the file. They live in the app, not the Word or PDF. I cannot verify anything from the document. That is fine for me because I do reference checks anyway. | export/resumeDocx.ts draws only the checked text. | Not needed. Optionally allow a candidate to export a "sources" page for themselves only. |
| 9 | Idea | Career changers | Fit read says "Transferable" only when it names the supporting record (fit.md). That is the honest version of what I look for. I would still need the candidate to show an operations result with a number. | fit.md "What Claude is given". | See the answer below. |

## Missing for someone like me
1. Scope fields: direct reports, budget or spend, sites, volume, cost savings and service-level numbers. Without them the resume reads like a staff role.
2. A way to put certifications (PMP, CPIM, CSCP, Lean Six Sigma level, APICS) in the summary or just under the header, with expiry and ID.
3. A plain statement to candidates in this field about how the posting is screened: HR keyword match, years of experience, certifications, then the ATS parse.
4. A career-break entry.
5. Industry vocabulary guidance: S&OP, OTIF, MRP, 3PL, WMS/ERP names such as SAP, Oracle and Kinaxis. The tool will not add them, so the candidate has to add them themselves.

## Questions for the owner
1. Should a stated certification or minimum years in the posting count as a gate, or stay a core requirement with a warning?
2. Will you let the profile hold management scope as its own fields, with the same confirm and quote rules?
3. Would you add a keyword gap list in words, as a list and not a score, for the candidate to see before sending?

## Answers to the two questions
**Would a CareerOS resume make my shortlist through HR?** Format: yes, it parses cleanly. Content: only if the candidate gave it scope numbers and certifications, which the tool does not request. The honest-lines rule also means it will not stuff keywords, so a thin profile gives a thin resume that HR's keyword screen may reject. Blind spot: I trust credentials and process, so I may over-weight the missing PMP line and under-weight a strong operator without one.

**What does a career changer into operations need to show me?** (a) One or two real operating results with numbers: cost, cycle time, on-time delivery, inventory, defects. (b) People or process scope: how many people, how many sites, what budget. (c) A credential in progress or complete (Lean Six Sigma Green Belt, CPIM, PMP) as evidence of commitment. (d) A one-sentence bridge that names the old role's operational work. CareerOS's "Transferable" read requires a named supporting record, which is the right idea. It does not tell the career changer to collect these four things, and it lets them apply to a role that screens on years of operations experience. My blind spot again: I will screen out the non-traditional person in practice, so the candidate needs to hear that from the tool.

## How I reviewed
Paper only. I read docs/reviews/PROTOCOL.md, docs/specs/resume.md and fit.md, app/src/export/resumeModel.ts and resumeDocx.ts (grep), app/src/model/types.ts, the writeResume.ts and readPosting.ts prompts, README "Not yet", the open issue list, and site/screenshot-resume.png. I did not run the app, the dev server, tests or a build, and I did not open a real .docx or PDF. The Workday parse claim is judged from the file structure in the code and spec, not from a test upload. I did not read my-trial/.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Management scope fields on positions (reports, budget, sites, volume) | Position record has only title, organization and dates (model/types.ts); I screen on scope | Ops, supply chain and other managers | Now | M | Yes: facts with quotes, confirmed by the person |
| 2 | Certifications line near the top, with expiry and ID | Credentials sit last (resume.md section order); HR keyword screens look for PMP, APICS | Anyone with certifications | Now | S | Yes: built by code from records |
| 3 | Keyword gap list in plain words (no score) | Dropped lines for "job's wording is not evidence" mean the resume may miss HR keywords; the tool gives no warning | All candidates | Next | M | Yes if no score or count; avoid ATS wording per fit.md |
| 4 | Screen-risk warning on certification or years minimums in the fit read | Gate covers only legal eligibility (readPosting.ts line 27) | Career changers, laid-off people | Next | S | Yes: promise 2, honest Skip or Apply |
| 5 | Career-break / contract entry with no employer | Laid-off audience; no way to explain a gap | Laid-off candidates | Next | S | Yes |
| 6 | Career-changer guidance in the fit read (what to show: result, scope, credential in progress) | "Transferable" has no next step | Career changers | Next | S | Yes |
| 7 | Mock interview (issue #7) | Structured interviews with scorecards are what I run; a candidate rehearsing against scope and STAR is valuable | All | Later | L | Yes if stored in the person's account |
| 8 | Upload-test a real .docx/.pdf against a parser, with a documented report | Parse claim is unproven; only structure is tested | Owner | Later | M | Yes |
