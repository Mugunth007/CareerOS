# Design review, 29 November 2026 (CareerOS 0.1.4, the 2.0 Coaching room)

Ten personas reviewed the 2.0 design, each as its own subagent, following [PROTOCOL.md](../PROTOCOL.md). They looked at:

- the approved prototype (`docs/prd/v2-prototype.html` on the PRD branch)
- [SYSTEM.md](../../design/SYSTEM.md) and [COMPONENTS.md](../../design/COMPONENTS.md)
- the pages built in PRs #159 to #178, running on the dev server

The personas were chosen for design: how it shows AI work, accessibility, words and feel, honesty, and the users who would find it hardest.

- **[SYNTHESIS.md](SYNTHESIS.md)**: the 30 improvements merged and ranked P0 to P3, with who raised each.
- **[DECISIONS.md](DECISIONS.md)**: the owner's answers to the eight open questions.
- **[reports/](reports)**: the ten reports.

## Limits of this run

All ten shared one browser and one local store, so reviewers sometimes moved each other's tabs and saw each other's test conversations. The dev runtime has no real Claude. As a result:

- The resume read, the fit read, drafts and the Facts found card were judged from the code, the specs and the component gallery.
- Three reviewers filled the composer with a tool rather than pasting. That counts as typing, which is how they found item 7.
- The honesty red team ran the real check functions on fictional fixtures. Its cases are listed in its report, as input, expected result and actual result.
- No one used a real screen reader.

## Reports

- [`review-agent-ux-designer`](reports/review-agent-ux-designer.md): Mateo Alvarez, interfaces for AI agents
- [`review-accessibility-specialist`](reports/review-accessibility-specialist.md): Kiran Shah, WCAG 2.2 AA
- [`review-pro-screen-reader-user`](reports/review-pro-screen-reader-user.md): Samuel Osei, NVDA and VoiceOver, keyboard only
- [`review-ux-writer`](reports/review-ux-writer.md): Beth Lindqvist, content design
- [`review-honesty-red-team`](reports/review-honesty-red-team.md): Noor Haddad, AI red-teamer
- [`review-wellbeing-psychologist`](reports/review-wellbeing-psychologist.md): Dr. Hiroshi Tanaka, job loss and wellbeing
- [`review-career-coach`](reports/review-career-coach.md): Dr. Elaine Okafor, career transitions
- [`review-pro-laid-off-engineer`](reports/review-pro-laid-off-engineer.md): Kevin Tran, the core user
- [`review-pro-retail-manager`](reports/review-pro-retail-manager.md): Denise Carter, low confidence with software
- [`review-pro-nurse-to-informatics`](reports/review-pro-nurse-to-informatics.md): Grace Adeyemi, on a phone after long shifts
