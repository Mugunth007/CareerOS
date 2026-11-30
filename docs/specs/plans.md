# Plans

The plans the person keeps: the First-week plan and learning plans. Each is its own document in the `plans` collection (model.md); a card in a conversation points at it, so the conversation and Today show the same steps and ticks, and a tick in either place is the same saved change.

## The First-week plan

See [chat.md](chat.md) (First-week plan) and [today.md](today.md). Its money item follows the country (chat.md, Country lines).

## Learning plans (PRD 6.5, 7, 8.2 and 10; #305, #341)

- **Where they come from.** "Make a learning plan" on the Gaps card (skills.md), the guided engine's learning questions, or, with chat on, the coach's `savePlan` tool ("Make me a four-week plan"). Older plans stored inside a conversation's card were moved to their own documents by migration step `2-plans`, with their ticks kept (`model/plans.test.ts`).
- **One gap, its jobs.** A plan is for one gap across jobs, from `gapsAcrossJobs`, and the jobs that ask for it. `savePlan` keeps only saved jobs.
- **Never for a role gap.** A gap usually learned in a role (years, leading people, a track record, a clearance) never gets a plan: `savePlan` refuses it and the coach offers "What roles fit my background?" instead.
- **Length.** Two to six weeks, chosen by code from what was asked; three when nothing was asked. The card is titled "<Two…Six> weeks toward <gap>". The steps are fixed templates: read how the jobs describe it; do one small piece of hands-on work (one more week of it, "Take that work one step further…", for each week past three); write it down in your own words. Two weeks folds the work and the writing into the second.
- **Learning never replaces the search.** Every week has a Meanwhile search step from the person's own jobs: who they know at a company first, then applying and following up in turn. A plan with a week without one fails its check (`keepsSearching`).
- **Claude's wording.** With chat on, Claude may word each week's step (`wording`). Each is checked (`checkPlanStep` in `honesty/planWording.ts`): no course, provider, certificate, bootcamp or link it has no source for, no figure, and the chat claim check (a step that names one of the person's facts is held to the line rules). A step that fails keeps the fixed step. Steps stay tied to the gap and jobs code chose. The card still says "I left out courses and links, because I don’t have a source for one I’d stand behind."
- **Ticks and Remove** are saved to the plan, and Today lists the same weeks (`weekPlans`).
