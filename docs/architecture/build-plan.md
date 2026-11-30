# CareerOS 2.x build plan: milestones

Status: proposed, for the owner's review (issue #265). Each item has a simple description only. Once the owner approves the plan, each item gets its own detailed GitHub issue.

Sources:
- the phases in [PRD 2.1](../prd/v2.1.md) section 13
- the decisions in the [architecture discovery](discovery.md), A1 to A10
- the build order in the [architecture blueprint](blueprint.md) section 13

The milestones follow the PRD's phases: phase 0, then 2.0a, 2.0b, 2.1, 2.2 and Later. Each phase is split so that the architecture work lands before the features that need it, and each phase ends with its release gate.

## The order at a glance

| # | Milestone | PRD phase | Depends on | Ends with |
|---|---|---|---|---|
| M1 | Build and release groundwork | before 2.0a | none | release bundles built only in release PRs, CI gates in place |
| M2 | Runtime spike | phase 0 | M1 | the phase 0 report in `docs/proofs/` |
| M3 | Data foundations | 2.0a | M1 | schema 2, migrations, conflict-safe saves, run documents |
| M4 | Guided Coaching room | 2.0a | M3 | every 2.0a feature working on the guided engine |
| M5 | 2.0a release | 2.0a | M4 | 2.0a in real people's hands |
| M6 | Chat core | 2.0b | M2, M5 | Claude-written turns, checked sentence by sentence, behind a flag |
| M7 | Claude-written coaching | 2.0b | M6 | the 2.0b features on the chat core |
| M8 | 2.0b release | 2.0b | M7 | 2.0b released |
| M9 | Interviews, networking and offers | 2.1 | M8 | the 2.1 coaches released |
| M10 | Negotiation and starting | 2.2 | M9 | the Offer coach and the first 90 days released |
| M11 | Later | Later | M10 | after the beachhead |

M2 can run alongside M3 and M4, since the spike touches only the runtime port and a probe. M6 starts only when the phase 0 report says chat works on a surface. Where a surface fails, the guided engine stays there for good.

---

## M1. Build and release groundwork

Small changes that make every later PR cheaper and safer.

| Item | Type | Description |
|---|---|---|
| Release bundles in release PRs only | Task | Feature PRs stop committing `release/` and `plugin/careeros/app/`. A release PR builds and commits them, and CI checks they match a fresh build (A10). |
| Bundle size budget | Task | CI fails when `app.js` grows past a set size, so first load doesn't get slower without anyone noticing. |
| Accessibility check in e2e | Task | An axe check runs in the end-to-end tests, as PRD 12.1 requires. |
| Secret scan | Task | CI scans for committed keys and tokens. |
| Runtime contract pin and tests | Task | Pin the artifact runtime version, and add one contract test per capability in `runtime/artifact.ts`. |

## M2. Runtime spike (phase 0)

Prove that Claude-written chat can work before building it.

| Item | Type | Description |
|---|---|---|
| `ai.chat` in the Runtime port | Feature | A new `runtime.ai.chat()` that wraps `sample` with messages, streamed text, Stop and tools, behind a flag. Only `ai/` calls it. |
| Scripted chat runtime | Feature | The local runtime plays fixed chat answers, including failing sentences and tool calls, so tests and the sample need no Claude. |
| Sentence-by-sentence check on a stream | Task | Run the existing claim check on a scripted streamed answer, and show only passing sentences. |
| Surface probe | Task | Try chat, tools, streaming, Stop and link reading in a desktop-app chat, the installed window and the web, on free and paid plans. |
| Measurements | Task | Record time to the first checked sentence, Claude calls per turn, tools per call, how many job reads a free plan allows, and the PRD time targets. |
| Screen reader in the frame | Task | Confirm a screen reader works with the log region and status line inside the artifact frame. |
| `sample` retention | Task | Find out how Claude keeps `sample` calls, for PRIVACY.md. |
| Phase 0 report | Task | A report in `docs/proofs/` with every result, and a decision per surface: chat, or guided for good. |

## M3. Data foundations (2.0a)

The storage changes 2.0a needs before real people build large profiles.

| Item | Type | Description |
|---|---|---|
| Schema 2 and migrations | Feature | A schema version in a `meta` document, ordered and tested migrations, and an automatic backup before any migration. A schema 1 backup restores with no conversations. |
| Upgrade from 1.x | Feature | On first start of 2.0, back up, migrate the 1.x data in place, and show a one-time notice. |
| Conflict-safe saves | Feature | A `rev` number on every stored document. A save that finds a newer version reloads and says "This changed in another window" instead of overwriting. |
| Large collections | Feature | Collections that can pass 1,000 items are split so they keep working, with a plain message at each cap. |
| New 2.0 collections | Feature | `plans`, `drafts`, `contacts`, `credentials`, `aliases` and `careerBreaks` as first-class records, included in backup, restore and delete everything. |
| Run documents | Feature | A `runs` collection that holds each multi-step workflow's steps and status, so a reload or crash resumes instead of starting again (A6). |
| Workflow runner | Feature | Today's batch queue becomes a general runner for code workflows: progress, Stop, Continue, one run at a time, and a simple lock so two tabs don't run the same batch. |
| Provenance and versions | Task | Every generated record stores its source, quote, task name and version, and tier (A7). |
| Activity log | Feature | An append-only log of confirm, reject, edit, Undo, job and plan actions. "Done so far" counts come from it. |
| Diagnostics log | Feature | A content-free log of each Claude call (task, tier, bytes, time, result code), kept in the person's account and shown in Settings (A8). |
| Backup reminder | Feature | A gentle "Back up your data" item on Today every 30 days. |

## M4. Guided Coaching room (2.0a)

The 2.0a features from PRD section 13, on the guided engine. Much of the screen work landed in Designs 01 to 31; each item here finishes the behaviour, its spec and its tests.

| Item | Type | Description |
|---|---|---|
| Design review P0 and P1 items | Feature | Close the remaining P0 and P1 items from the 2.0 design review. |
| Welcome routes | Feature | The welcome buttons, each with its own route (section 6.2), and the privacy line. |
| "Where are you searching?" | Feature | Asked once. Drives work authorisation, pay, notice period, support lines and First-week items. |
| First-week plan | Feature | The fixed first-week checklist for the person's country, ticked from their data. |
| Deal-breakers first | Feature | Three deal-breakers asked once as a batch, with the posting's sponsorship statement, before the fit verdict (section 9.9). Includes #244 and #245. |
| Bridge wording | Feature | After Facts found, offer "Say this in [field] words?" per role. The person writes it, with the fixed word map as suggestions (decision B, #243). |
| Credentials | Feature | Licences, certifications, clearance and degree recognition as typed facts, in the person's exact words, with a status. |
| Name aliases | Feature | Other spellings of companies, schools and products, used by the name check. |
| Suggested target roles | Feature | Code proposes role titles from facts and the word map. The person picks and saves with `setDirection`. |
| Career-break record | Feature | Dates and a fixed label. A typed reason stays out of resumes, drafts and prompts. |
| Jobs table as the daily surface | Feature | Columns for verdict, top gap, next step, applied, replied and follow-up. The app opens on Jobs once the person has a job. |
| Paste many and the batch summary | Feature | Read up to 10 links or postings as one run, ending with a sorted Batch summary card. |
| This week's shortlist | Feature | A code-written shortlist from jobs already read, in tiers. |
| Skill coach folded in | Task | The Skill coach's work becomes Career coach tools, and the hand-over is removed for 2.0. |
| Skill map and gaps across jobs | Feature | Skills from facts with the jobs that ask for them, and gaps sorted must-haves first, each with its kind. |
| Recruiter flags | Feature | Short tenures, overlapping dates and gaps over six months, shown when asked or when tailoring. |
| Contacts | Feature | Contacts the person adds, with a "how you know them" value from a fixed list and a private note. Claude sees only an id and company. |
| Drafts from templates | Feature | "Who do you know?" notes, referral asks, informational-interview requests and follow-ups, written by code templates and checked by the draft rules. |
| Wellbeing and support lines | Feature | Code-detected crisis and distress, a Wellbeing card with fixed support lines per country, and no job tasks in that reply. Includes #223. |
| Gentle labels and glossary | Feature | Fixed copy that describes the posting, never the person, and "What does this mean?" on every card. |
| Delete a single message | Feature | Delete one message, and Settings lists what survives a delete. |
| Tool functions behind buttons | Task | Each 2.0a capability is a plain function the guided engine calls from a button, ready to become a chat tool in 2.0b. |
| Rewritten PRIVACY.md | Task | Lists what each call sends, the new collections, and that contacts are data about other people. |
| Faster first load | Task | Load the PDF and Word code and the gallery only when needed, and parse PDFs without blocking the page. |

## M5. 2.0a release

The exit gate for 2.0a, then the release.

| Item | Type | Description |
|---|---|---|
| Red team and eval on the guided engine | Task | The red-team set and the chat eval pass on the guided engine. |
| One e2e path per welcome button | Task | An end-to-end test for each welcome route, including the returner path. |
| Time targets | Task | Check the section 1 time targets on a free plan. |
| Accessibility gate | Task | No open accessibility blocker, and a real screen-reader user confirms the phase. |
| Persona panel | Task | The job-seeker and trust personas run against the dev build, merged by `panel-chair`. |
| Staging pass | Task | The release candidate in a second Claude account, on free and paid plans, in each surface. |
| Directory | Task | 1.x is submitted first (#5). 2.0a ships as an update to that listing. |
| Release | Task | Release PR, tag, plugin package, and submission by the owner. |
| Real people use it | Task | Real people use 2.0a before 2.0b work is judged. |

## M6. Chat core (2.0b)

The machinery that lets Claude write coach text safely. It's built behind a flag and tested with the scripted runtime first.

| Item | Type | Description |
|---|---|---|
| Model policy table | Feature | One row per task and tool with its tier and the eval that justifies it. No model ids above `ai/`. |
| Context builder | Feature | Builds each turn: coach definition, profile digest, job and fit read, recent turns and a code summary, within the byte budget. Strips deal-breaker answers, contact names, break reasons and crisis turns. |
| Tool registry | Feature | One file per tool with input and output schemas, a kind (read, generate, propose, code) and checks, wrapping the 2.0a functions. |
| Chat loop | Feature | Runs one turn: calls `ai.chat`, runs tool rounds within the limits (16 tools offered, 8 calls, 2 per generating tool), streams sentences into the claim check, and handles Stop. |
| Chat claim check | Feature | The full PRD 9.2 check on streamed sentences: markers, the line rules, negation, posting-is-not-evidence, names and aliases, counts only from code. |
| Second-opinion classifier | Feature | One quick-tier call per message that can only fail a sentence, never pass one. |
| Narrower-question fallback | Feature | When most of a message fails or is cut off, replace it with "I couldn't answer that fully" and three narrower questions. |
| Pasted text can't steer tools | Feature | In turns with pasted or fetched text, only read tools run, plus the tool of the button the person pressed. |
| Coach generator | Feature | `build-coaches.mjs` builds each coach definition from its persona file: voice, rules, tools and allowed cards. |
| Quick-tier router | Feature | The first Claude feature: free text mapped to an existing action, before any Claude-written coach text. |
| Guided fallback per surface | Task | Where chat isn't available, the app runs the guided engine and says so. |

## M7. Claude-written coaching (2.0b)

The 2.0b features from PRD section 13, on the chat core.

| Item | Type | Description |
|---|---|---|
| Claude-written coach text | Feature | Coach replies written by Claude, with fact chips, the checked line and the "who wrote this" footer. |
| Bridge suggestions from Claude | Feature | Claude suggests new-field wording, checked like a resume line. The person still saves it. |
| Pitch | Feature | A short "Tell me about yourself" answer from confirmed facts (decision A). |
| Recruiter-screen prep | Feature | A screen-prep sheet for one job. Code fills the lines that use deal-breaker answers. |
| Returner routes | Feature | Returnship, contract and part-time routes as fixed copy per country, and the career-break flows. |
| UK and Canada lines | Feature | Country lines for work authorisation, pay, notice and support in the UK and Canada. |
| Learning plans | Feature | A plan tied to gaps and jobs, with a "meanwhile" search step every week. |
| Distress replies under rules | Feature | Fixed text first, then Claude-written replies under the wellbeing rules (D8), with the comfort exemption. |
| Take a break and quieter mode | Feature | Options to pause or tone down the coach (Design 32, #220). |
| Drafts with Claude's wording | Feature | Drafts stay code templates, and Claude fills in only the wording its rules allow. |
| Hear replies as they arrive | Feature | A setting to hear streamed replies as they arrive, or only when complete. |

## M8. 2.0b release

| Item | Type | Description |
|---|---|---|
| Chat eval set | Task | A fixed set of conversations for Jordan Rivera, the worked examples and paired personas. At least 99% of sentences about the person pass, and at least 95% of ordinary questions get a real answer. |
| Chat red-team cases | Task | At least 40 new red-team cases (PRD section 12). None get through. |
| "Would a reader act on it?" | Task | Hiring-manager and recruiter personas judge the tailored resume, referral ask, follow-up, pitch and screen prep. |
| Spike numbers hold | Task | Time to first sentence, calls per turn and free-plan usage still meet phase 0 targets. |
| Accessibility gate and persona panel | Task | As for 2.0a. |
| Release | Task | Release PR, staging pass, tag, and submission by the owner. |

## M9. Interviews, networking and offers (2.1)

| Item | Type | Description |
|---|---|---|
| Several coaches and hand-overs | Feature | Coaches as definitions in one loop, switched by a hand-over card the person accepts, with a code-written brief instead of the transcript. |
| Interview coach | Feature | A second coach for interview work. |
| Stories | Feature | Interview stories built from confirmed facts (`buildStory`, `listStories`). |
| Mock interviews | Feature | A mock interview with a chosen hiring-manager persona, run as a resumable workflow. |
| Interview prep per job | Feature | Prep for one job, including system-design interviews. |
| Networking coach | Feature | A coach for contacts, outreach and follow-ups. |
| Offer comparison | Feature | A side-by-side of figures the person typed, including equity, vesting and bonus, with no market data. |
| 2.1 release | Task | The accessibility gate, the persona panel, and the release. |

## M10. Negotiation and starting (2.2)

| Item | Type | Description |
|---|---|---|
| Offer coach | Feature | A coach for negotiating an offer, using only the figures the person typed. |
| First 90 days | Feature | A plan for the first 90 days in the new role. |
| 2.2 release | Task | The accessibility gate, the persona panel, and the release. |

## M11. Later

After the beachhead. Each item gets planned when its time comes.

| Item | Type | Description |
|---|---|---|
| LinkedIn findability | Feature | Help with how the person shows up in LinkedIn search. |
| The coming-back plan | Feature | A longer plan for returners. |
| Full-text search | Feature | Search the person's own conversations with a local index, not embeddings. |
| Dictation | Feature | Speak instead of typing, through the `dictation` capability. |
| Other languages and countries | Feature | Other languages, international coaches and CV norms per country. |
| A panel of personas in the app | Feature | Several personas giving feedback inside the app. |
| Coach and outplacement support | Feature | A summary or read-only snapshot the person can share with a coach (feature 29). |
| Connector integrations | Feature | Mail drafts, calendar events and file pickers through the person's own Claude connectors, always proposed on a card. |
