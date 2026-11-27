# ATS and resume-parsing specialist (Tom Becker): review of CareerOS 0.1.1

## Verdict
The export is better than most hand-made resumes. It is single column, text-only, with real headings, real bullets and no tables, images, headers or footers. I would recommend it for ATS submission after one structural fix: the job heading is a single "Title · Company · dates" string, which is the most likely thing to mis-parse. Default to Word and keep the PDF as the second choice.

## What works
1. Word file: Letter, one column, Heading 1/2/3 styles, a real numbered bullet list, no tbl/txbx/drawing/header/footer. Evidence: resumeDocx.ts, and the XML assertions in export.files.test.ts.
2. PDF is text drawn in standard Times, with no image and no embedded font program. Text order follows draw order, and a test checks the extracted text order. Evidence: resumePdf.ts, export.files.test.ts "holds no image".
3. The contact block is in the body, not in a page header (the classic parser killer). It sits on one line under the name.
4. Skills are one comma-separated line of plain names, which is the most robust skills format. Dates are "Jan 2025 – Present" (month-name format). Evidence: resumeModel.ts dateWords/headingOf.
5. The keyword rule (a line is dropped if it uses a job-requirement word the records do not support) prevents stuffing by construction. Evidence: docs/specs/resume.md.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Job entries | Title, company and dates are fused in one Heading 3 line, joined by middle dots and an en dash. Parsers (Taleo, older iCIMS, Workday) often take the whole line as the title or lose the employer and dates. | resumeModel.ts headingOf (l.86-93) | Use a layout where employer, title and dates are separately recognizable. For example, "Company, Location" on one line and "Title" and "Mon YYYY - Mon YYYY" on the next. At minimum use a plain hyphen or "to" between dates and a comma or pipe rather than "·". |
| 2 | Major | Dates | Partial dates become "From 2023" or "Until 2024", which no parser reads as a range, so tenure and years-of-experience calculations break. | headingOf l.91 | Always emit "start - end". If one end is unknown, show the year only on the known side, but do not add the words From or Until. |
| 3 | Major | Section names | "Credentials" is not a heading parsers map (they expect Certifications, Licenses). "Experience" is accepted by most, though "Work Experience" or "Professional Experience" maps more reliably. "Summary" is fine (Professional Summary is safer). | SECTION_TITLES in resumeModel.ts | Rename Credentials to "Certifications" (or "Certifications and Licenses"). Consider "Work Experience". |
| 4 | Major | PDF vs Word default | The PDF is untagged and its fonts are not embedded. The PDF also fails outright for any character outside WinAnsi (Vietnamese, CJK, many Eastern European names), which is issue #8. People who fall back to Word are fine, but a PDF-first user with a non-Latin name has no PDF. | resumePdf.ts writable(); issue #8 | Make Word the default and recommended download for applications. Keep the PDF for email or human readers. Fixing #8 matters for name fidelity, not for parse rate. |
| 5 | Minor | PDF text layer | Each wrapped visual line is a separate drawText call, and the bullet is a separate glyph run. Extractors usually join these, but some break sentences at every wrap, which hurts keyword phrase matching across the break. | resumePdf.ts draw() | Low priority. Prefer Word. If the PDF stays, set the document language and add structure tags if the library allows it. |
| 6 | Minor | Education | Education lines are "Degree, Field, School, Year" in one comma string. Most parsers want school and degree recognizable, and a graduation year is fine. Acceptable, but it depends on the data. | codeLines in resumeModel.ts | Keep. Make sure the school comes before a bare year when the degree is missing. |
| 7 | Minor | Font | Georgia is not embedded in the docx. Word substitutes it if missing, which does not affect parsing. | resumeDocx.ts | None. If a safer choice is wanted, use Calibri or Arial. |
| 8 | Minor | Keywords | The honesty rule can drop a line whose phrasing the job uses (the job's wording is not evidence). That is right for honesty, but the person gets no hint that adding their own matching term to a record would help. | spec "A line ... is dropped when it uses a word from the job's requirements" | Show which requirement words the resume still lacks, so the person can add real evidence. |
| 9 | Idea | Plain-text check | No "what a parser sees" preview exists. Even a plain-text view of the final document would let the person catch a mis-parse. | ResumePage has a plain-text form (resumeModel.ts l.202-211) | Expose it in the Download dialog. |

## Missing for someone like me
1. Separable employer, title and dates (finding 1).
2. A standard "Certifications" heading and optional "Professional Summary" and "Work Experience" naming.
3. A parser-view (plain text) preview.
4. A keyword-coverage list against the job post that shows only supported terms, with no score.
5. A Word-first recommendation in the download dialog.

## Questions for the owner
1. Are you willing to change the job heading layout (finding 1) even if it takes more vertical space and pushes a resume past two pages?
2. Should Word be the pre-selected download, with the PDF labeled "for email or people"?
3. Do you want issue #8 (Unicode font) to embed a font, which makes the PDF larger and changes the "standard fonts only" promise in the spec?

## Answers to the two verdict questions
- Which parses better, and should one be the default? Word (.docx), and yes, make it the default. It carries real heading and list structure, and every ATS I know (Workday, Greenhouse, Lever, iCIMS, Taleo) reads docx reliably. I am most confident about Taleo and iCIMS preferring docx, and less sure about the exact Workday behavior today. The PDF here is a clean text PDF, so it will parse in the modern systems too, but it has no structure tags and no Unicode.
- Most helpful single change: restructure the job heading (findings 1 and 2) so employer, title and dates are separate and always in "Mon YYYY - Mon YYYY" form. Renaming Credentials is the cheapest second change.

## How I reviewed
Paper review only, because many reviewers run in parallel. I read PROTOCOL.md, docs/specs/resume.md, app/src/export/resumeDocx.ts, resumePdf.ts, resumeModel.ts (heading, date and education sections), export.files.test.ts, the README "Not yet" list, and open issues (#8 in particular). I looked at the file list of app/fixtures/jordan (resume.txt, resume.docx, resume.pdf, scanned.pdf) but those are inputs, not generated exports, and pdftotext is not installed, so I did not inspect a generated file's text layer. I did not start the app or run tests. Parser behavior claims are from experience and not tested here. I am not confident about the exact behavior of any particular parser version today.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority | Rough effort | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Parser-safe job entries: separate employer, title, dates; no "From/Until" | Fused heading mis-parses; resumeModel.ts headingOf | Everyone applying through an ATS | Now | S | Yes |
| 2 | Rename Credentials to Certifications (and Work Experience, Professional Summary) | Parsers map standard headings only | Everyone | Now | S | Yes |
| 3 | Word as default download, with PDF labeled for email and people | Docx has real structure; PDF is untagged | Everyone | Now | S | Yes |
| 4 | "What a parser sees" plain-text preview in the download dialog | Lets the person catch layout surprises; text form already exists | Career changers who are new to ATSs | Next | S | Yes |
| 5 | Keyword gap list against the job post, only terms the person could truthfully add; no score | The honesty rule drops unsupported words with no hint to the person | Career changers | Next | M | Yes (no score, no invented facts) |
| 6 | Unicode PDF font (open issue #8) | PDF refused for names outside WinAnsi | People with non-Latin names | Next | M | Yes (offline; changes the "standard fonts" claim) |
| 7 | Cover letters (README "Not yet") | Often a required upload field | Everyone | Later | M | Yes if built on confirmed facts |
| 8 | Plain-text (.txt) export | Some portals ask for paste-in text | Everyone | Later | S | Yes |
