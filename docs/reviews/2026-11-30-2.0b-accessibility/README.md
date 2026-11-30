# Accessibility paper pass on the 2.0b dev build, 30 November 2026

`trust/accessibility-specialist` and `job-seekers/screen-reader-user` read the 2.0b additions on branch `feat/346-m8-release-gates`: streamed replies, the status line and Stop, sentences withdrawn by the second opinion, the narrower-question fallback, fact chips and "Show checks", "hear replies as they arrive", quieter mode and Take a break, and the keyboard map (#350).

- [review-accessibility-specialist.md](review-accessibility-specialist.md)
- [review-screen-reader-user.md](review-screen-reader-user.md)

Their findings are merged in the panel's [SYNTHESIS.md](../2026-11-30-2.0b-panel/SYNTHESIS.md). The blocker (a withdrawn sentence is spoken before it is withdrawn) is #448; the other spoken-mode gaps are #449; keyboard, focus and announcer fixes are #463; chips are #461.

This is a paper pass. What only a real run can settle (double reads, `aria-busy`, Alt keys in NVDA browse mode and the artifact frame) waits for the owner's real screen-reader user (#350's checklist, #318, #277).
