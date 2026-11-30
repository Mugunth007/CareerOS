# Accessibility paper pass on the 2.0a dev build, 30 November 2026

The paper half of the 2.0a accessibility gate (#318, PRD v2.1 section 12.1). Two personas from `.claude/agents/` reviewed the dev build on branch `feat/m5-2.0a-release`, following [PROTOCOL.md](../PROTOCOL.md):

| Persona | Report |
|---|---|
| Kiran Shah, accessibility consultant (`trust/accessibility-specialist`) | [review-accessibility-specialist.md](review-accessibility-specialist.md) |
| Samuel Osei, blind data analyst, NVDA and VoiceOver (`job-seekers/screen-reader-user`) | [review-screen-reader-user.md](review-screen-reader-user.md) |

Both are also two of the fourteen reports in the [2.0a persona panel](../2026-11-30-2.0a-panel/README.md) (#319), and its synthesis ranks their findings with the rest.

## How it was done
The personas did not drive the app. They read the [walkthrough pack](../2026-11-30-2.0a-panel/walkthrough/README.md) (the accessibility tree of each screen on every welcome route, as Playwright reads it, plus screenshots), the code, `docs/specs/accessibility.md` and the export code for the Word and PDF files. Everything about what a screen reader says is judged on paper.

The automated part: the axe check (`app/e2e/axe.ts`, WCAG 2.2 A and AA rules) now runs at the end of every e2e test on the dev build (first-run, layout, timing, welcome and accessibility), and all pass. `app/e2e/release.spec.ts` tests the packaged release files, not the screens, so it has no axe check.

## Blockers
| Finding | Issue |
|---|---|
| The log may read the whole Facts found card (19 facts, with quotes and buttons) aloud when it arrives. Judged on paper; it stays a blocker until a screen-reader run clears it. | #423 |

The screen-reader user found no blocker. Their Majors and the specialist's are ranked in the panel synthesis and get issues there.

## Still to do (owner)
The real assistive-technology pass in #318's checklist: one person who uses NVDA, JAWS or VoiceOver every day, on the release candidate, in the desktop app chat and on the web, with fictional data. Their confirmation goes in `docs/proofs/RESULTS.md`, without personal details. Both personas ask for the same thing, especially for #423 and for the downloaded Word and PDF files.

These are not real people. They are a cheap first pass and are never quoted in the README, site or listing.
