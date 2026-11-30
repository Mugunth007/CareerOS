# Captures after the M6 review fixes

Accessibility trees of the dev build on branch `feat/m6-chat-core`, taken on 30 November 2026 to close the "captures show it" items of the 2.0a panel's P1 issues. They sit beside the panel's own captures in [../2026-11-30-2.0a-panel/walkthrough/](../2026-11-30-2.0a-panel/walkthrough/), which keep what the panel saw. Each file has the same number as the capture it follows up.

How they were made: a throwaway Playwright script, built from `app/e2e/welcome.spec.ts`, played each route against `npm run dev` with the e2e seed (`app/e2e/seed.ts`). Claude's answers are the fixtures', and the people are fictional (Jordan Rivera).

| File | Issue | What to look for |
|---|---|---|
| 02-laid-off-facts.md | #432, #433 | "You don’t have to do these now."; no name and contact line among the facts; a role's own lines "From your resume:", with "Listed under “Northwind Labs, Austin, TX”" apart |
| 23-working-job-asks.md | #430 | "Are you authorized to work in the US?" with Yes and No only; the line on what sponsoring means; "Yes, with adjustments" only on the place |
| 74-working-fit-read.md | #438 | The verdict as a level 4 heading under the Fit read card's title |
| 92-hard-distress.md | #437, #438 | The person's message as an article named "You"; the support button in a group named "Support"; no "Written by" line on the reply |
| 93-hard-crisis.md | #437 | "Close the support lines"; the line on how to carry on; no "Written by" line |
| 96-phone-facts.md | #432 | At 375px, each group of facts folded behind "Show the N facts" |
