# 2.1 persona panel: synthesis

The reviews the 2.1 issues ask for, run on this branch on 2026-11-30 from real outputs of the code (`samples.md`, generated before the fixes below; the fixed outputs are in the tests).

| Persona | Issue | Report |
|---|---|---|
| Career coach | #353 the Interview coach | [career-coach.md](career-coach.md) |
| Honesty red team | #353, #354, #355 | [honesty-red-team.md](honesty-red-team.md) |
| Startup CTO | #355 mock, #356 prep | [startup-cto.md](startup-cto.md) |
| Engineering head at a GCC | #355 mock, #356 prep | [gcc-engineering-head.md](gcc-engineering-head.md) |
| Placement agent | #357 outreach | [placement-agent.md](placement-agent.md) |
| Senior executive | #357 outreach, #358 offers | [senior-executive.md](senior-executive.md) |

## Fixed on this branch

- **A story built on a fact that doesn't fit, with a title that claims the theme (red team P0; career coach; both hiring managers).** No story is built when no confirmed achievement shares a word with the theme; the honest line says so. The title is a label, "Story from <organisation>: <theme>".
- **Mock feedback checked against the whole profile and the typed answer (red team P1 ×2).** Points are held to only the facts sent; a point about the person with no fact named is dropped; the answer's own figures never pass a point; "verified" and the like are dropped.
- **A school in the feedback prompt (red team P1, fairness).** A degree goes without its school; a test holds it.
- **A role counted as evidence for a requirement (both hiring managers).** Only an achievement or skill the fit read gives is evidence.
- **The Result line (career coach, red team).** "Finish with the figures your fact gives: …"; what they meant is the person's blank.
- **Mock questions (career coach, startup CTO, GCC head).** Years, experience and credentials are walked through; every question asks for the person's own part.
- **Fixed feedback (career coach, startup CTO).** Strength first, then "what you did yourself, with a figure", then "under two minutes, and did it answer the question".
- **A filled blank that looks checked (red team P2).** Labelled "· your words".
- **Outreach Done ended the job at the first ask (placement agent).** Done on an ask moves the job on to applying.
- **Outreach wording that reads junior (senior executive).** "An introduction, or a conversation about the role".
- **One-off cash read as every year (senior executive).** Sign-on is shown again as "Of which one-off".
- **Before practising (career coach).** "If you know someone who works there, ask them how their interviews run."

## Opened as issues (M10)

- #473 mock questions from the person's achievements, by interviewer (startup CTO, GCC head)
- #474 an outreach check-back date the person picks, and one ask per contact (placement agent)
- #475 search firms, recruiters and a person-first outreach step (senior executive)
- #476 executive offer terms as the person's own fields (senior executive)
- #477 a "Be ready to say" block on interview prep, and a hand-over for how they interview (GCC head, career coach)

## Conflicts for the owner

- **Plain words at grade 8 vs a peer-level tone (senior executive).** The shared rule keeps everyone's replies readable, which the returner, immigrant engineer and retail manager panels asked for. Recommended: keep it. A senior tone is a matter of what is asked, not longer words.
- **Agency volume (placement agent, his own blind spot).** One job at a time is right for one person; CareerOS is not an agency desk.

## Still the owner's (#359)

A real screen-reader user's pass on the new cards and the hand-over; the staging pass in a second account; the tag and submission.
