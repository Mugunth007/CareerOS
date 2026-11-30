# Walkthrough of the 2.0a dev build

Captures of the 2.0a dev build (branch `feat/m5-2.0a-release`, `app/package.json` 0.1.4) taken on 30 November 2026 for the persona panel (#319) and the accessibility paper pass (#318). Each file is one screen: what had just happened, the address, and the accessibility tree as Playwright reads it.

How they were made: a throwaway Playwright script, built from `app/e2e/welcome.spec.ts`, played each welcome route against `npm run dev` with the e2e seed (`app/e2e/seed.ts`), so Claude's answers are the fixtures' and the people are fictional (Jordan Rivera, and Sam Ellery for the military route). Full-page screenshots were taken at the same moments and given to the personas, but are not committed.

| Files | What |
|---|---|
| 01 to 07 | Laid off: the First-week plan, Facts found, then the Jobs table, Profile, Settings, the sample and the permissions screen |
| 21 to 25 | Still working and looking |
| 31 to 35 | Changing fields |
| 41 to 46 | Coming back after a break, searching in the UK, with the Career break card |
| 51 to 57 | Leaving the military, with the Your words card and the clearance |
| 61 to 65 | New graduate, or new to the country, searching in India |
| 71 to 75 | Something else, searching in Canada |
| 91 to 93 | It's been hard: distress, then a crisis message |
| 96 | Changing fields at 375px |

Every route but "It's been hard" ends with the Acme job: its deal-breaker questions, the fit read, and the "who do you know?" draft.
