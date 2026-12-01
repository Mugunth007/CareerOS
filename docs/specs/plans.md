# Plans

The plans the person keeps: the First-week plan, learning plans and the First 90 days plan. Each is its own document in the `plans` collection (model.md); a card in a conversation points at it, so the conversation and Today show the same steps and ticks, and a tick in either place is the same saved change.

## The First-week plan

See [chat.md](chat.md) (First-week plan) and [today.md](today.md). Its money item follows the country (chat.md, Country lines).

## Learning plans (PRD 6.5, 7, 8.2 and 10; #305, #341)

- **Where they come from.** "Make a learning plan" on the Gaps card (skills.md), the guided engine's learning questions, or, with chat on, the coach's `savePlan` tool ("Make me a four-week plan"). Older plans stored inside a conversation's card were moved to their own documents by migration step `2-plans`, with their ticks kept (`model/plans.test.ts`).
- **One gap, its jobs.** A plan is for one gap across jobs, from `gapsAcrossJobs`, and the jobs that ask for it. `savePlan` keeps only saved jobs.
- **Never for a role gap.** A gap usually learned in a role (years, leading people, a track record, a clearance) never gets a plan: `savePlan` refuses it and the coach offers "What roles fit my background?" instead.
- **Length.** Two to six weeks, chosen by code from what was asked; three when nothing was asked. The card is titled "<Two…Six> weeks toward <gap>". The steps are fixed templates: read how the jobs describe it; do one small piece of hands-on work (one more week of it, "Take that work one step further…", for each week past three); write it down in your own words. Two weeks folds the work and the writing into the second.
- **Learning never replaces the search.** Every week has a Meanwhile search step from the person's own jobs: who they know at a company first, then applying and following up in turn. A plan with a week without one fails its check (`keepsSearching`). Once a job is Accepted the weeks have none (First 90 days, below).
- **Claude's wording.** With chat on, Claude may word each week's step (`wording`). Each is checked (`checkPlanStep` in `honesty/planWording.ts`): no course, provider, certificate, bootcamp or link it has no source for, no figure, and the chat claim check (a step that names one of the person's facts is held to the line rules). A step that fails keeps the fixed step. Steps stay tied to the gap and jobs code chose. The card still says "I left out courses and links, because I don’t have a source for one I’d stand behind."
- **Ticks and Remove** are saved to the plan, and Today lists the same weeks (`weekPlans`).

## First 90 days (PRD 7 and 9.6, #361)

Approved by the owner's delegation, 2026-11-30.

- **What it is.** A plan for the person's first 90 days in the job they accepted: "Your first 90 days at <Company>", a plan of kind `first-90` in `plans` (no new collection and no schema version: a new kind in the union, like `outreach`). Its one job is in `targetIds`; `done` holds the steps ticked by their id; `wording` holds Claude's checked wording by step id.
- **Only for an accepted job.** The plan is offered only for a job whose status is Accepted: the job of a job's conversation, or in a topic conversation the job accepted most recently. Asked with none, the coach says "Once you accept an offer, mark that job Accepted on Jobs, and I can make a plan for your first 90 days there." and makes nothing.
- **Who leads it.** The Career coach. The Offer coach leads the offer up to a yes; asked about the first 90 days, it offers a Hand-over to the Career coach (its rules say so, and the guided engine shows the Hand-over card). The Career coach's tool is `firstNinetyDays`, offered only once a job is Accepted: in a topic conversation it takes the place of `firstWeekPlan` (the search's first week is behind them), and in an accepted job's conversation the place of `recruiterFlags` (the screens are over), so the Career coach's lists stay at 16 with `leaveOut` kept.
- **Asked how.** The guided engine answers "first 90 days", "first ninety days" and "starting my new job"; with chat on, the Career coach calls `firstNinetyDays`. Neither saves anything.
- **Its shape.** Steps from fixed templates, grouped by month, each shown as "Month <n>. <step>":
  - Month 1, listen and learn: agree with your manager what a good first few months looks like; meet the people you will work with most and ask what they need from you; see how the team does the job's first core requirement (its own words), with one recent example; and, when the job's latest fit read found a gap, find someone who knows it well and ask how it is done there.
  - Month 2, start to help: offer what you already know about a requirement the person's confirmed facts meet (the requirement's words, never the fact's); finish one small piece of work from start to end and share it; and, with a gap, do one small piece of work on it and ask for feedback.
  - Month 3, settle in: agree with your manager one thing you will own and how you will both know it went well; ask your manager what is going well and what to change; write down what you did in your own words and add it to your profile.
  - A requirement is named in the posting's own words, in quotation marks. A gap is a core or listed requirement the read found new or partly met. None of the named requirements is a must-have only the person can say (work authorisation, location and the like), standard wording, or one that asks for time in a role (years, a track record, leading people). With no fit read, the plan has no gap or strength steps and the "see how" step falls back to "how the team plans and tracks its work".
- **Claude's wording.** With chat on, Claude may word any step by its id (`wording`). Each is checked like a learning plan's (`checkPlanStep`): no course, provider, certificate or link, no figure, and the chat claim check. A step that fails keeps the fixed step. Code adds "Month <n>." after the check, and code picks the steps and the requirements they name. Employer-specific onboarding content and calendar events are out of scope.
- **Saved only from its card.** The First 90 days card shows the steps and "Save this plan"; nothing is stored until the person presses it. Then the card shows the same steps with ticks, and Today lists the plan under This week's plan with the same ticks; a tick in either place is the same saved change (`tickPlan`), logged as a plan step done.
- **No pressure.** The card's note: "Take it at your own pace. Skip or change any step: it’s a guide, not a test." No count of steps done, no dates and no score, in any mode; in quieter mode Today shows its first step only, as with any plan.
- **The search stops once the person has started.** Once any job is Accepted, a learning plan's weeks have no Meanwhile search step (`planWeeks`), and Today stops search nudges (today.md, Once you've accepted a job). Changing that job's status brings them back.
