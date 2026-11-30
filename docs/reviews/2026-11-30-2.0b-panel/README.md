# Persona panel on the 2.0b dev build, 30 November 2026

Twelve personas from `.claude/agents/` (nine job seekers and three trust experts) reviewed the 2.0b dev build on branch `feat/346-m8-release-gates`, each on the welcome route that fits them, following [PROTOCOL.md](../PROTOCOL.md) (#350). The other two, the accessibility specialist and the screen-reader user, are in [the accessibility pass](../2026-11-30-2.0b-accessibility/README.md). `facilitators/panel-chair` merged all fourteen.

- [SYNTHESIS.md](SYNTHESIS.md): findings ranked blocker to P2, what the chair checked in code, conflicts for the owner, and the issues opened (#448 to #471).
- [reports/](reports/): the twelve reports.

## Limits
- **A paper review.** The personas read the specs, copy, code and tests; none drove the app. The honesty red team ran scratch tests against `checkChatSentence` and deleted them.
- **Fixtures.** Most routes used Jordan Rivera, a fictional US product manager. What they say about other careers and about Claude's real answers is inference unless the synthesis marks it verified in code.
- **Personas are not real people.** Their output is a cheap first pass, never evidence of quality, and is never quoted in the README, the site or the listing. The real screen-reader pass and real testers still decide.
