# Owner decisions on the 2026-11-29 PRD review

The review left 12 questions for the owner, who adopted the recommended answer on each. The item numbers refer to [SYNTHESIS.md](SYNTHESIS.md). The PRD is not changed yet.

1. **Rebaseline the phases.** 2.0a is the guided engine already built, plus the design review's P0 and P1 items, released to real people. 2.0b is Claude-written chat, gated on the phase 0 spike. The guided engine stays as the fallback. (Item 6)
2. **Stories, screen prep and the pitch move to 2.1.** In 2.1 they join the Interview coach, together with interview prep for each job and a simple offer comparison that handles equity, vesting and bonus. (Items 12 and 27)
3. **Deal-breaker answers never go to Claude.** Code fills every line that uses them, including the `prepSheet` lines. Anything the person types about a visa goes to Claude like any other message, and PRIVACY.md says so. (Item 1)
4. **Contacts.** "How you know them" comes from a fixed list, and the free-text sentence about the contact is not stored. The coach sees only an ID and the company, and code inserts the name into the finished draft. (Item 3)
5. **Ask "Where are you searching?" once, at first run.** Countries without their own lines get neutral items only. (Item 17)
6. **Returners in 2.0b.** The "Coming back after a break" welcome button, the career-break record and the returnship, contract and part-time routes ship in 2.0b. The coming-back plan follows later. (Items 15 and 16)
7. **Accessibility gate.** 2.0a and 2.0b cannot ship with an open accessibility blocker, and a real screen-reader user must confirm it, even if that delays a release. (Item 11)
8. **Distress replies.** They use fixed text until the runtime ships. After that they are short Claude replies under fixed rules, with the claim-check exemption in item 9.
9. **Fairness.** Add the "Yes, with adjustments" answer. It counts as Yes, the coach never asks what the adjustment is, and it never carries over to other jobs. Also flag posting phrases that may not be needed for the job. (Item 14)
10. **Total years in drafts.** Drafts show total years only if the person adds them. (Item 14)
11. **Directory submission.** Submit 1.x first (issue #5), and ship 2.0 as an update to that listing. (Item 20)
12. **The daily driver.** Chat is how people come in. The Jobs table is the surface used every day, and it gets its polish in 2.0a. (Item 22)
