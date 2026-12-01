# Sample: a First 90 days plan (#361)

Generated from the real code on 2026-11-30 (`ninetyItems` in `app/src/features/chat/plans.ts`, over `firstNinetySteps` in `app/src/domain/firstNinety.ts`), for the test fixture person Jordan (`app/src/test/fixtures/resumeFixtures.ts`) with the fixture job marked Accepted, after the 2.2 panel's fixes. Nothing here was written by hand or by Claude. The spec is `docs/specs/plans.md`, First 90 days.

## The person and the job

- **Job:** Senior Product Manager, Payments at Acme, status Accepted.
- **The job's requirements** (tier, then the posting's words):
  - gate: "Legally authorized to work in the United States without sponsorship"
  - core: "5 or more years in product management"
  - core: "Experience shipping payments or billing software"
  - listed: "Comfort with SQL and dashboards"
  - boilerplate: "Excellent communication skills"
- **Its fit read:** years in product management met (by three roles); payments software transferable (from a pricing achievement the person has not confirmed yet); SQL met (by a confirmed SQL skill).

The plan never names a must-have only the person can say (work authorisation), standard wording (communication), or an ask for time in a role ("5 or more years"). It names a requirement only in the posting's own words, in quotation marks after a plain lead-in, and never a fact's words. A requirement met only by a fact the person hasn't confirmed is a gap.

## What the person sees

The coach says: "Congratulations on the new job. Here is a plan for your first few months, from the job’s own requirements."

The card: **First 90 days**, "Your first 90 days at Acme", with the note "Take it at your own pace. Skip or change any step: it’s a guide, not a test." and a **Save this plan** button. No ticks, counts or dates until it is saved; after Save, each step has a tick, and Today lists the same steps.

### 1. With the fit read as it is (payments software rests only on an unconfirmed fact, so it is a gap)

- Month 1. In your first week, agree with your manager what good looks like in your first few months, get it in writing, and ask when your first formal review is, or when any probation ends.
- Month 1. In your first week, tell the people who helped you, such as anyone who referred you, people you talked to and the recruiter, where you landed, and thank them.
- Month 1. Ask what training, system access, safety or compliance steps the role needs, and when each is due.
- Month 1. Set up a regular one-to-one with your manager, to talk about how it is going.
- Month 1. Meet the people you will work with most, and ask each what they need from you.
- Month 1. Find out who makes the decisions about your work, and how they like to hear from you.
- Month 1. See how the team plans and tracks its work, and ask for one recent example.
- Month 1. Find someone who knows this part of the job well, and ask how it is done here: “Experience shipping payments or billing software”.
- Month 2. Agree with your manager one thing you will own, and how you will both know it went well.
- Month 2. Where it helps the team, offer what you already know about this part of the job: “Comfort with SQL and dashboards”.
- Month 2. Finish one small piece of work from start to end, and share it.
- Month 2. Do one small piece of work on this part of the job, and ask for feedback: “Experience shipping payments or billing software”.
- Month 3. Ask your manager what is going well and what to change.
- Month 3. Write down what you did in your own words, and add it to your profile.

### 2. After the person confirms the pricing achievement (no gap)

- Month 1. In your first week, agree with your manager what good looks like in your first few months, get it in writing, and ask when your first formal review is, or when any probation ends.
- Month 1. In your first week, tell the people who helped you, such as anyone who referred you, people you talked to and the recruiter, where you landed, and thank them.
- Month 1. Ask what training, system access, safety or compliance steps the role needs, and when each is due.
- Month 1. Set up a regular one-to-one with your manager, to talk about how it is going.
- Month 1. Meet the people you will work with most, and ask each what they need from you.
- Month 1. Find out who makes the decisions about your work, and how they like to hear from you.
- Month 1. Ask for one recent example of how the team does this part of the job: “Experience shipping payments or billing software”.
- Month 2. Agree with your manager one thing you will own, and how you will both know it went well.
- Month 2. Where it helps the team, offer what you already know about this part of the job: “Comfort with SQL and dashboards”.
- Month 2. Finish one small piece of work from start to end, and share it.
- Month 3. Ask your manager what is going well and what to change.
- Month 3. Write down what you did in your own words, and add it to your profile.

### 3. With no fit read

- Month 1. In your first week, agree with your manager what good looks like in your first few months, get it in writing, and ask when your first formal review is, or when any probation ends.
- Month 1. In your first week, tell the people who helped you, such as anyone who referred you, people you talked to and the recruiter, where you landed, and thank them.
- Month 1. Ask what training, system access, safety or compliance steps the role needs, and when each is due.
- Month 1. Set up a regular one-to-one with your manager, to talk about how it is going.
- Month 1. Meet the people you will work with most, and ask each what they need from you.
- Month 1. Find out who makes the decisions about your work, and how they like to hear from you.
- Month 1. See how the team plans and tracks its work, and ask for one recent example.
- Month 2. Agree with your manager one thing you will own, and how you will both know it went well.
- Month 2. Finish one small piece of work from start to end, and share it.
- Month 3. Ask your manager what is going well and what to change.
- Month 3. Write down what you did in your own words, and add it to your profile.

## Around it

- Asked with no job marked Accepted: "Once you accept an offer, mark that job Accepted on Jobs, and I can make a plan for your first 90 days there." Nothing is made.
- Asked of the Offer coach: "Congratulations. The Career coach helps with the first 90 days in a new job." and a Hand-over card to the Career coach.
- With chat on, Claude may reword any step by its id; a wording with a figure, a course, a provider, a link or a claim the person's facts don't support is dropped, and the fixed step stays.
- Once a job is Accepted, Today shows "You’ve accepted a job, so Today no longer suggests search steps. To see them again, change that job’s status on Jobs." and, under it, "Before you start: once it’s safe, tell the other employers your decision, and keep in touch with the people who helped you." It drops follow-ups, questions, job steps and learning plans' Meanwhile steps; a decision on another job's offer stays. The plans section is headed "Your plans" while it holds the First 90 days plan.
