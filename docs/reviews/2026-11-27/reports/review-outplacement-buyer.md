# VP of People (outplacement buyer): review of CareerOS 0.1.1

## Verdict
I would not put CareerOS in a severance package today, but I would tell HR to watch it. The privacy design is a real plus for a legal-risk owner, and the "tells you to skip" stance fits how I want departing staff treated. There is no buyer path: no named owner or support, no outcome proof, and the README never says a Claude account (or which plan) is needed. As a buyer I cannot sign off on that.

## What works
1. Privacy that I can defend to counsel. PRIVACY.md: no CareerOS server, no account, no telemetry. It lists the exceptions (Google Fonts, jsDelivr) rather than hiding them. That is rare.
2. Honest limits. README "These checks are code, not a guarantee" and docs/specs/honesty.md. Low legal risk of an employer-endorsed tool producing fabricated resume claims.
3. Exit rights. Settings screenshot (site/screenshot-settings.png): Export backup, Restore, Delete everything. Good for an employee who wants to leave nothing behind.
4. No inflated promises in marketing. docs/marketing drafts claim only the two-days story and a free tool. No fake outcome stats that I would have to defend.
5. "Skip this one" with a reason. It treats people as adults, which is good employer-brand messaging for laid-off staff.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | B2B / procurement | No buyer path. No contact other than GitHub issues, no support commitment, no owner entity, no SLA, no one to call when a laid-off employee is stuck. I cannot offer a benefit with "open an issue" as support. | README "Feedback and help"; PRIVACY.md "Questions"; no B2B page in docs/marketing | Add a one-page "For employers and outplacement partners" doc: who supports it, response times, what is out of scope, a contact address. |
| 2 | Blocker | Access | Requires a Claude account and the plugin, but no doc says so or says which plan or cost. Departing staff may have none; a free plan may not publish artifacts (assumption, not verified). A free tool that needs a paid subscription is not free to the person I am offering it to. | README Install steps 1-3 (and the `<!-- install steps: confirm before launch -->` comment); site/index.html line 64 "free" | State plainly: what account and plan are needed and what it costs. Offer a no-Claude-account fallback or say there is none. |
| 3 | Major | Reporting | "No tracking" blocks any outcome reporting. I cannot show finance or the board that it helped. This is a trade-off I accept for privacy, but it leaves nothing for me to hold. | PRIVACY.md "What is never collected" | Keep the promise. Offer opt-in, person-controlled outputs: a one-click anonymous "I got a job / I used it" note the person sends themselves, or aggregate public stats from GitHub feedback. Do not add telemetry. |
| 4 | Major | Proof of outcomes | No evidence it works: no case study, no interview or offer data, no user count. Issue #4 (second-account proof) is still open. Only feedback is the owner's own story. | docs/marketing/*; open issues #4, #5 | Publish a small pilot with named, consenting users and an honest result, even if modest. |
| 5 | Major | Readiness | Not public and not launched: repo to be made public (issue #5), release artifact not yet shared by link (#3), install steps unconfirmed. Settings screenshot shows Version 0.1.0 while the package is 0.1.1. | issues #3 #5; README line 19; site/index.html screenshot vs app/package.json | Do not market to employers until install is confirmed on a second account. Refresh screenshots. |
| 6 | Major | Employee experience | Reading job links and LinkedIn works only in the Claude desktop app, not in an installed window. Laid-off people on a locked work laptop, a phone or a library PC would hit this. | README line 25; Settings screenshot "Installing as an app works in the Claude desktop app" | List the device and browser requirements up front, in the employee-facing guide. |
| 7 | Major | Legal | LinkedIn import relies on Claude reading the user's own profile, and LinkedIn's terms restrict automated access. If I endorse it in a package, I carry some risk (assumption: counsel would flag it). The doc puts the decision on the user. | README line 46; PRIVACY.md "Links and LinkedIn" | Provide employer-safe wording and let the import be off by default or clearly optional in any package. |
| 8 | Minor | Scope | Missing pieces a package buyer expects: interview prep (issue #7), cover letters, job finding. A package with only resume and fit read is thin next to large providers. | README "Not yet" | Position it as a complement to coaching, not a replacement. Prioritise mock interview (#7). |
| 9 | Minor | Data | Backup is one file the person holds. Good for privacy but easy to lose; no guidance for what happens when the Claude account is closed with the job (assumption: personal accounts only). | Settings screenshot, PRIVACY.md "Export and delete" | Say: use a personal account, never a work one. Put that in the employee guide. |
| 10 | Idea | Distribution | A white-label "starter kit": a one-page employee guide, an FAQ for HRBPs and a manager script, all pointing to the free tool. | none exists | Provide it under docs/ as an optional kit. |

## Missing for someone like me
1. Account and cost requirement stated plainly (finding 2).
2. A contact and support commitment (finding 1).
3. Outcome evidence from real users (finding 4).
4. An employee-facing guide for a severance packet: 1 page, plain language, what it does and does not do, privacy in three lines.
5. A data-protection summary for counsel (what leaves the browser, to whom) that I can attach to a vendor review. PRIVACY.md is close, but written for users.
6. Accessibility statement (issue #12 is open) since a benefit I offer must work for every departing employee.
7. A statement of continuity: what happens if the maintainer stops (the code is MIT and self-contained, which helps, but say it).

## Is there a B2B channel here?
Not today. There is a possible one: employers and small outplacement firms could offer it as a free, no-data-sharing add-on to coaching, and the open-source, no-server design means nothing for my vendor-risk team to review beyond Claude itself. But it is a referral, not a product: nothing to buy, no support, no reporting. To become a channel it would need a named maintainer or partner who offers support, plus the one-page employer doc above. I would treat it as "recommend to staff informally", not "buy".

## The one thing stopping me
No one is accountable for it. I cannot hand laid-off employees a tool whose only help line is a public GitHub issue and whose requirements (Claude account and plan) are not written down.

## Questions for the owner
1. Do you want employers and outplacement firms as an audience at all, or is this strictly person-to-person? That decides whether support and an employer page are worth building.
2. Who supports it, and are you willing to commit to a response time or name a partner to do so?
3. Is a person-controlled, opt-in outcome note acceptable under promise 3, or is any outcome count out of bounds?

## How I reviewed
Paper review only. I read the protocol, README.md, PRIVACY.md, docs/marketing/ (README, newsletter pitch and grep of the others), site/index.html lines found by grep, the open-issue list, and the Settings screenshot (site/screenshot-settings.png). I did not run the app, use the browser, start the dev server or run tests, as instructed. I did not check the plan requirements for Claude artifacts; that is an assumption to verify. Blind spot: I am a buyer, not a job seeker. I judge procurement, risk and reporting well, but I cannot tell how the resume and fit-read screens feel in use, or whether the output is good.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | "What you need" section: Claude account and plan, cost, devices (docs only) | README install never says an account or plan is required; the Claude desktop-only limit is in line 25 only | Departing staff, HR | Now | S | Yes |
| 2 | Employer and outplacement page with support contact and continuity statement | Finding 1; no B2B path in docs/marketing | HR buyers, outplacement firms | Now | S | Yes |
| 3 | One-page employee guide (printable) for severance packets | Missing for me #4; nothing hand-off ready | Departing staff, HRBPs | Next | S | Yes |
| 4 | Opt-in, person-sent "outcome note" (generates text the user chooses to share, no transmission) | Finding 3; no outcome proof possible | Owner, HR buyers | Next | M | Yes, if the person sends it; no telemetry |
| 5 | Mock interview (open issue #7) | Finding 8; thin versus big providers | Job seekers, package buyers | Next | L | Yes |
| 6 | LinkedIn import off-by-default switch / employer-safe mode | Finding 7; terms risk | HR, counsel | Next | S | Yes |
| 7 | Accessibility fixes (open issue #12) | Benefit must work for everyone | All staff, HR legal | Next | M | Yes |
| 8 | Cover letters (README "Not yet") | Expected in any package | Job seekers | Later | M | Yes if fact-checked like resumes |
| 9 | Pilot results page with consenting users (supports open issue #4) | Finding 4; no proof | Buyers | Later | M | Yes |
