# CareerOS 2.5 design mockups

Design boards for [PRD 2.5](../../prd/v2.5.md), tracked in #500. Each board is a static HTML page built on the real tokens and component CSS in `app/src/ui/`, so it renders the way the app does. Each board's last section lists the new components and patterns it adds, for `docs/design/COMPONENTS.md`.

They are references for the implementation issues in milestones M14 to M20, not app code.

| Board | Issue | Screens |
|---|---|---|
| [nav.html](nav.html) | #491 | The 2.5 tab set, the From Claude count, phone More, Feedback in Settings |
| [agent-turn.html](agent-turn.html) | #492 | Next steps, working status, the limit, Do this in Claude chat, the fallback with its reason |
| [inbox.html](inbox.html) | #493 | From Claude on Today, Accept and Dismiss, briefings, missed briefings, Take a break |
| [coaches.html](coaches.html) | #494 | The Coaches list and a coach's page |
| [coach-editor.html](coach-editor.html) | #495 | Templates, the editor, Reset to default, scheduling |
| [network.html](network.html) | #496 | Network views, the contact page, logging an interaction, This week |
| [network-import.html](network-import.html) | #497 | Events and communities, the LinkedIn connections import |
| [learn.html](learn.html) | #498 | What to learn next, paths, the learning log, proposed facts |
| [us-tech.html](us-tech.html) | #499 | The US-only note, tech sample people, total compensation, welcome moods |

Screenshots are in `png/`, one each for light, dark and phone (390 px). Regenerate them from the repo root with:

```
node docs/design/2.5/shoot.mjs [board ...]
```

## Open design questions

These came up while building the boards. The boards take the choice shown; the owner decides.

1. **Sentence case for labels.** Card kickers, rail titles and menu labels are set in capitals today. The boards override that to sentence case, which needs a change to `SYSTEM.md` section 3 and the CSS.
2. **Coach colours.** Only the Career coach (and the Skill coach) have `--coach-*` tokens. The Interview, Networking and Offer coaches, and people's own coaches, show in the Career colour until they get tokens.
3. **Times.** Schedules show "9:00" as in the PRD. US readers may expect "9:00 AM".
4. **Two new reason messages** for the fallback: `not_granted` ("you haven't allowed this page to use Claude") and signed out ("you're not signed in to Claude").
5. **Events are a fifth view** in the Network view switch. An event's step reads "Open the event", not Draft.
6. **No day counts.** The briefing writes a date ("your note went on Nov 24"), not "after 8 days", to keep the Today rule.
7. **Checkbox text is 13.5 px**, under the 14 px floor. The boards use the checklist style instead.
