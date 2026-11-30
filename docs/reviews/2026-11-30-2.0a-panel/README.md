# Persona panel on the 2.0a dev build, 30 November 2026

Fourteen personas from `.claude/agents/` (the ten job seekers and the four trust experts) reviewed the 2.0a dev build on branch `feat/m5-2.0a-release`, each on the welcome route that fits them, following [PROTOCOL.md](../PROTOCOL.md) (#319). `facilitators/panel-chair` merged them.

- [SYNTHESIS.md](SYNTHESIS.md): findings ranked P0 to P2, conflicts for the owner, and the issues opened (#423 to #442).
- [walkthrough/](walkthrough/README.md): the screens they reviewed, one accessibility tree per screen on every welcome route.
- [reports/](reports/): twelve reports. The other two, the accessibility specialist and the screen-reader user, are in [the accessibility pass](../2026-11-30-2.0a-accessibility/README.md) (#318).

| Persona | Route | Report |
|---|---|---|
| Kevin Tran, laid-off engineer | Laid off | [review-laid-off-engineer.md](reports/review-laid-off-engineer.md) |
| Robert Klein, senior executive | Laid off; It's been hard | [review-senior-executive.md](reports/review-senior-executive.md) |
| Denise Carter, retail manager | Still working and looking | [review-retail-manager.md](reports/review-retail-manager.md) |
| Grace Adeyemi, nurse to informatics | Changing fields | [review-nurse-to-informatics.md](reports/review-nurse-to-informatics.md) |
| Maria Gonzalez, teacher to L&D | Changing fields | [review-teacher-to-ld.md](reports/review-teacher-to-ld.md) |
| Aisha Rahman, career returner | Coming back after a break | [review-career-returner.md](reports/review-career-returner.md) |
| JT Washington, military veteran | Leaving the military | [review-military-veteran.md](reports/review-military-veteran.md) |
| Li Wei, international graduate | New graduate, or new to the country | [review-international-grad.md](reports/review-international-grad.md) |
| Oleksandr Bondarenko, immigrant engineer | New to the country; Something else (Canada) | [review-immigrant-engineer.md](reports/review-immigrant-engineer.md) |
| Samuel Osei, screen-reader user | Something else | [review-screen-reader-user.md](../2026-11-30-2.0a-accessibility/review-screen-reader-user.md) |
| Kiran Shah, accessibility specialist | All | [review-accessibility-specialist.md](../2026-11-30-2.0a-accessibility/review-accessibility-specialist.md) |
| Patricia Nwosu, fair-hiring advisor | All | [review-fair-hiring-advisor.md](reports/review-fair-hiring-advisor.md) |
| Noor Haddad, honesty red team | All | [review-honesty-red-team.md](reports/review-honesty-red-team.md) |
| Ines Duarte, privacy counsel | All | [review-privacy-counsel.md](reports/review-privacy-counsel.md) |

## Limits
- **A paper review.** The personas read the walkthrough and the code; none drove the app. The red team ran scratch tests against the real modules.
- **Fixtures.** Most routes used Jordan Rivera, a fictional US product manager; the military route used Sam Ellery. What they say about other careers and about Claude's real answers is inference unless the synthesis marks it verified.
- **Personas are not real people.** Their output is a cheap first pass, never evidence of quality, and is never quoted in the README, the site or the listing. The real screen-reader pass (#318) and real testers (#323) still decide.
