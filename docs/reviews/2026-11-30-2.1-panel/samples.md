# Samples for the 2.1 persona reviews

Generated from the real code with the fictional Jordan Rivera profile (app/src/test/fixtures). Nothing here was written by hand.

## Jordan Rivera’s confirmed facts

- rec_person (person): {"name":"Jordan Rivera"}
- rec_pos_senior (position): {"organization":"Northwind Labs","title":"Senior Product Manager, Monetization","start":"2025-01","end":"present"}
- rec_pos_growth (position): {"organization":"Northwind Labs","title":"Product Manager, Growth","start":"2023-03","end":"2024-12"}
- rec_pos_dash (position): {"organization":"Acme Analytics","title":"Product Manager, Dashboards","start":"2022-01","end":"2023-02"}
- rec_skill_sql (skill): {"name":"SQL"}
- rec_skill_stakeholder (skill): {"name":"Stakeholder management"}
- rec_rejected (skill): {"name":"Kubernetes"}
- rec_skill_pricing (skill): {"name":"Pricing and packaging"}
- rec_ach_pricing (achievement): Led the migration to usage-based pricing: added $2.4M ARR in two quarters with under 1% churn
- rec_ach_conv (achievement): Raised trial-to-active conversion from 31% to 37% across 14 experiments in the self-serve onboarding redesign
- rec_ach_dash (achievement): Shipped self-serve dashboards and cut analyst ticket volume by 40% within a quarter of launch
- rec_link_site (link): {}
- rec_link_gh (link): {}
- rec_link_third (link): {}
- rec_edu_mba (education): {"school":"Lakeshore University","degree":"Master of Business Administration","end":"2023"}
- rec_edu_bsc (education): {"school":"Lakeshore University","degree":"BSc","end":"2018"}
- rec_cred_cpo (credential): {"name":"Certified Product Owner"}

## Sample prep card 1: Acme, Senior Product Manager

Saved stories: "5 or more years in product management: Northwind Labs" (rests on rec_pos_senior, rec_ach_pricing)

What they’ll likely ask about (from the job’s requirements, in the posting’s words; stories matched by code):
- 5 or more years in product management: 5 or more years in product management: Northwind Labs
- Experience shipping payments or billing software: 5 or more years in product management: Northwind Labs
- Comfort with SQL and dashboards: No story yet [Build a story]
- Excellent communication skills: No story yet [Build a story]

Buttons: Open, Copy, Practise this (with an interviewer by role).

## Sample prep card 2: Globex, Staff Platform Engineer

Saved stories: "8+ years building distributed systems: Northwind Labs" (rests on rec_pos_senior, rec_ach_pricing)

What they’ll likely ask about (from the job’s requirements, in the posting’s words; stories matched by code):
- 8+ years building distributed systems: No story yet [Build a story]
- Experience with system design for high-traffic payments APIs: No story yet [Build a story]
- Kubernetes in production: No story yet [Build a story]

If there is a system design round:
- General advice, not about you: a system design round usually starts with a broad problem.
- Ask questions to narrow it, sketch the main parts, then talk through the trade-offs you would make and why.
- To prepare, practise out loud with one system you built or worked on yourself.

Buttons: Open, Copy, Practise this (with an interviewer by role).

## Sample story (built by code for the theme "raising conversion")

Title: Raising conversion: Northwind Labs
- situation: At Northwind Labs, as Product Manager, Growth. (rests on rec_pos_growth)
- task: [blank for the person, in their own words]
- action: I raised trial-to-active conversion from 31% to 37% across 14 experiments in the self-serve onboarding redesign. (rests on rec_ach_conv)
- result: End on the figure: 31% and 37% and 14. (rests on rec_ach_conv)

## Sample mock interview (Startup CTO, for the Acme job)

Interviewers by role: Startup CTO; Enterprise operations director; Engineering head at a global capability centre; NHS ward manager; Retail regional manager

Questions by code:
1. Tell me about a time your work showed this: 5 or more years in product management.
2. Tell me about a time your work showed this: Experience shipping payments or billing software.
3. Tell me about a time your work showed this: Comfort with SQL and dashboards.
4. Tell me about a time your work showed this: Excellent communication skills.

After each answer: up to three points from Claude, each checked against the facts it was given (a point that says more than them is dropped), or, when Claude can’t answer, these fixed points:
- Did you say what you did yourself, not only what the team did?
- Did you say how it turned out?
- Could you say it in under two minutes?

The feedback prompt holds the question, the answer, what the interviewer cares about (from its persona’s "What you care about" only) and up to five confirmed facts without dates. No name, location, school or dates.

## Sample outreach plan

- When you're ready: ask Priya Okonkwo at Acme for a referral for Senior Product Manager.
- When you're ready: ask your own network who knows someone at Acme.
- When you're ready: ask someone on the team at Acme for a short informational chat.
- When you're ready: apply for Senior Product Manager at Acme, with a resume made for it.
- When you're ready: ask your own network who knows someone at Globex.
- When you're ready: ask someone on the team at Globex for a short informational chat.
- When you're ready: apply for Staff Platform Engineer at Globex, with a resume made for it.

The card shows only the first of these, with Draft it (or Open the job), Done and Not this one; then the next. No counts or quotas.

## Sample offer comparison

- Acme: first-year cash {"USD":198000}; equity 4000 units, 4 years, monthly, cliff 1 year
- Initech: first-year cash {"GBP":120000}; equity none
- Mixed currencies: true (the card says they aren’t compared).
