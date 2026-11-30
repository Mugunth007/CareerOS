# CareerOS runtime proofs: results

Status: owner-account runs 1 to 3 and chat run 5 (paid, desktop chat) done, and a second account on the free plan (run 4, owner-reported) works. A second paid account has not been run. The table is filled from those runs; a cell that has not been run says "not run".

The phase 0 report, with the exit gate and a decision per surface, is [PHASE-0.md](PHASE-0.md) (#279).

## Decision table

Decision values: `works`, `degrades to <what>`, `blocks`. Account columns: write what happened (granted / null / error code).

| Capability | Owner account | Second account, paid | Second account, free | Decision |
|---|---|---|---|---|
| publish-from-skill in Claude Code | not run | not run | not run | not run |
| publish-from-skill in Cowork | not run | not run | works with plugin 0.1.3 (run 4); 0.1.2 failed copying files from the release artifact (`not found`, #116) | works |
| sample | granted (runs 1, 2); `maxPromptBytes` 262,144 | not run | works (run 4, owner-reported) | works |
| db | granted (runs 1, 2); largest document 261,130 bytes, 262,154 rejected (`invalid_argument`) | not run | works (run 4, owner-reported) | works |
| user | granted (runs 1, 2); owner, can write data | not run | not run | works (owner only) |
| desktop install | installed window: `installed`, full API (run 1); inside Claude: `install` only (run 2) | not run | not run | works (owner only) |
| downloads | `saved` (runs 1, 2) | not run | not run | works (owner only) |
| browser read: LinkedIn profile | ok inside the Claude desktop app, signed in (run 3); `server_not_connected` in the installed window (run 1) | not run | not run | works in a chat in the Claude desktop app; degrades to pasted text in the installed window (owner only) |
| browser read: LinkedIn job | not run | not run | not run | not run |
| browser read: Greenhouse | ok inside the Claude desktop app (run 3); `server_not_connected` in the installed window (run 1) | not run | not run | works in a chat in the Claude desktop app; degrades to pasted text in the installed window (owner only) |
| browser read: Workday | no result: still running when copied (run 3) | not run | not run | not run |

### 2.0a staging pass (#320)

The release candidate on a second account, following [SECOND-ACCOUNT.md](SECOND-ACCOUNT.md), with the plugin built on the release PR (#322). Pending owner run. Any `blocks` holds the release until it is fixed or accepted by the owner in writing on #322.

| Check | Second account, free | Second account, paid | Decision |
|---|---|---|---|
| Getting started to a fit read and a draft, desktop app chat | not run | not run | not run |
| The same, installed CareerOS window | not run | not run | not run |
| The same, web | not run | not run | not run |
| Link reading: reads in desktop app chat; "Paste the text instead" in the installed window | not run | not run | not run |
| Upgrade from 1.x keeps every record and shows the notice once | not run | not run | not run |
| A shared artifact shows no private data (blueprint V8) | not run | not run | not run |
| Runtime contract tests (#271) pass against the pinned version | n/a | n/a | not run |

### Chat, tools, streaming and Stop by surface (#275)

Six runs: each surface on a free account and on a paid account. Write what the "Copy results" text says (granted / null / error code, and the figures asked for). Surfaces: **Desktop chat** is the page opened from a chat in the Claude desktop app; **Installed window** is the page installed as an app and opened in its own window; **Web** is claude.ai in a web browser.

| Capability | Desktop chat, paid | Desktop chat, free | Installed window, paid | Installed window, free | Web, paid | Web, free | Decision |
|---|---|---|---|---|---|---|---|
| sample messages (three turns, answer uses the first) | granted: replied "teal", 830 ms (run 5) | not run | not run | not run | not run | not run | not run |
| sample tools: 16 tools, calls `echo_3`, answers with its result | granted: called `echo_3` once, answered "probe-3", 1,887 ms (run 5) | not run | not run | not run | not run | not run | not run |
| sample tools: 17 tools | `invalid_request` at once: "at most 16 tools per call (got 17)" (run 5) | not run | not run | not run | not run | not run | not run |
| sample streaming: first delta / first sentence (ms) | 615 / 815 ms, 9 deltas, default tier (run 5) | not run | not run | not run | not run | not run | not run |
| sample Stop: code, Stop to rejection (ms), text after Stop | `cancelled`, 0 ms, no text after Stop; partial text kept (708 chars) (run 5) | not run | not run | not run | not run | not run | not run |
| `sample.limits()` | `maxPromptBytes` 262,144; `tools.maxCount` 16; tiers default, complex, quick, inherit (run 5) | not run | not run | not run | not run | not run | not run |
| browser read (one job posting link) | not run (a LinkedIn profile read: ok, 4,364 ms navigate, 385 ms read, no login wall) (run 5) | not run | not run | not run | not run | not run | not run |

Gate (from the task brief): if publishing from a skill fails on both Claude Code and Cowork, or `sample` or `db` is missing on a paid individual plan, stop and tell the owner.

Documented limits to compare against what the probe measures (from the runtime type definitions, version 0.2.99; not measured yet):

| Item | Documented | Measured |
|---|---|---|
| db: largest document | 256 KiB serialized, 32 levels deep (`db.d.ts`) | not run yet |
| db: documents per artifact | 25,000 (`db.d.ts`) | not run yet (probe writes 100 x 20 KB) |
| sample: `limits().maxPromptBytes` | 262144 (`sample.d.ts`) | not run yet |

Note: the brief's 900 KB document is above the documented 256 KiB cap, so the probe expects it to be rejected and also tries 20, 64, 128, 200, 250, 255, 256 and 512 KiB to find the real ceiling.

## How to run (for a non-technical person)

You need the Claude app (desktop app for the browser test), signed in. Do this once per account you are testing, and once in each place you are asked to.

1. Get the folder `docs/proofs/careeros-probe` from the person who sent you this. Keep the folder as it is.
2. Install the plugin from that folder:
   - Claude Code: in a terminal, go to the folder that holds `careeros-probe` and run `claude --plugin-dir ./careeros-probe`. This loads the plugin for that session only.
   - Cowork: add the plugin from the folder with the plugin upload or "add plugin" option, as the sender shows you. (The exact Cowork steps were not checked here.)
3. Start a new chat and type: `run the CareerOS probe`
4. Claude will publish a test page and give you a link. Open the link on the surface you are testing:
   - **Desktop chat:** open it from the chat in the Claude desktop app.
   - **Installed window:** on the page, press "Ask to install as app", then open the page from its own app window.
   - **Web:** open the same link in a web browser (claude.ai), signed in to the same account.
5. On the page, press each button from top to bottom. If Claude asks you to allow something, allow it. The storage test can take a minute. For the browser test, type one page address in the box, press the button, and repeat for: a LinkedIn profile, a LinkedIn job, a Greenhouse job, a Workday job. On the web and in the installed window, one job posting is enough; "not available" is a result.
6. Section 7 (Chat) has five buttons. Press them one at a time and wait for each to finish:
   - **Send a three-message conversation:** the answer should be "teal".
   - **Stream four sentences:** the answer appears as it is written.
   - **Start a long answer, then Stop:** the page presses Stop for you after one second.
   - **Offer 16 tools, then 17:** two calls; can take a minute.
   - **Read sample.limits():** shows the limits at once.
7. Press **Copy results**. If the page says copying was blocked, the text is already selected: press Ctrl+C (Cmd+C on a Mac).
8. Paste the text into a message back to the sender, and say which account (paid or free) and which surface (desktop chat, installed window or web) you used. Nothing personal is in the text except the page addresses you typed.
9. When done, remove the plugin. Delete the test page from the artifact menu if you like; the storage test cleans up after itself.

If Claude cannot publish the page, send back the exact error message it shows. That is also a result.

## Directory policy findings

Read on 2026-11-26. Pages were fetched through a web fetch tool that returns a model-written summary of each page, not the raw text, so wording below is paraphrased and any decision that matters should be re-checked against the page itself. Pages marked "not opened" were not read.

### Pages opened

- https://claude.com/docs/plugins/submit (opened)
- https://claude.com/docs/directory/publish.md (opened)
- https://claude.com/docs/plugins/pre-submission-checklist.md (opened)
- https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy (opened)
- https://support.claude.com/en/articles/13145338-anthropic-software-directory-terms (opened)
- Not opened: https://www.anthropic.com/aup (Usage Policy, linked from the policy), https://claude.com/docs/directory/submission-status.md, https://claude.com/docs/plugins/platform-support.md, https://claude.com/docs/plugins/build.md.

### Plugins that publish artifacts

- Neither the Directory Policy nor the Directory Terms mention artifacts or generated web pages. The policy summary says it "does not address this directly" (policy URL above). Terms: no mention (terms URL above). I found no rule that allows or forbids a skill telling Claude to publish an artifact. Not verified beyond these two pages.
- Rules that would still apply to a skill that publishes an artifact (policy URL above): sandbox and guardrail evasion is banned (1C); skill and tool descriptions must match what the plugin really does (2B); instructions must be human-readable with nothing hidden or encoded (2G); a plugin must not pull behavioural instructions from external sources (2F); and the developer must own or control any external resource the software retrieves or renders (3F; plugins may use any directory-approved Connector).
- The checklist (pre-submission URL above) says everything a plugin runs must live inside the plugin folder; this is why `probe.html` is copied into `docs/proofs/careeros-probe/`. Non-text binary files, files over 256 KiB (non-image) and over 512 files are "held for a reviewer", so a single-file HTML app is fine in size terms as long as it stays under 256 KiB, or accepts a reviewer hold. The probe page is about 20 KB; the real app, which the plan builds as a single file, must be checked against this limit.
- Unsupported use cases (policy 4): plugins that use AI to generate images, video or audio (except design aids) and plugins that serve ads are excluded without written permission. CareerOS does neither.

### Third-party site automation (LinkedIn, Greenhouse, Workday)

- The Directory Policy does not mention scraping, browser automation, or third-party site terms of service (policy URL above). The Directory Terms say they do not specifically address third-party services or sites beyond privacy (terms URL above). So the directory pages give no explicit permission and no explicit ban.
- Indirect rules (policy URL above): software must comply with the Usage Policy and not infringe others' intellectual property (1A, 1F); it must protect third-party privacy and collect only what its function needs (1D, 1E); and it must not make Claude call external tools or resources unless the user asks (2D). Whether reading LinkedIn pages through the user's own browser fits the Usage Policy was NOT verified: the Usage Policy page (https://www.anthropic.com/aup) was not opened, and LinkedIn's own terms were not checked.
- Data handling disclosures (submit page URL above): the submission form asks whether the plugin reads or stores personal data, whether it sends data to services other than its declared connectors, how long it keeps data, and whether it is for people under 18. A privacy policy link is required for software that collects user data (policy 3A). CareerOS keeps data in the person's own account; this must be stated plainly.
- Security scan (pre-submission URL above): flags behaviour a plugin does not disclose, such as "sends data to an undisclosed destination", hidden code, or changing permission settings. A README must describe everything the plugin runs, sends or fetches.

### Is a version update re-reviewed?

- Yes, automatically. The directory's publish page says plugin bundles are checked "with each new version": every version gets automated validation and a security scan, and a person reviews a new listing before it goes live (https://claude.com/docs/directory/publish.md).
- Submit page (https://claude.com/docs/plugins/submit): the listing keeps serving the last published version until a new one is published. A new version that passes is published according to the plugin's publish setting. Possible settings: a reviewer publishes each version (the default); a reviewer publishes only the first; or the developer publishes the first. Later versions that pass then go live by themselves, unless the plugin is waiting for a reviewer. A new version flagged by the scan can be held for a reviewer; if the security scan fails a new version, later versions also wait until a reviewer clears the plugin. `version` in `plugin.json` must be raised with every release.
- Policy 3H (policy URL above): developers must tell Anthropic about material changes to functionality, tool descriptions, data practices or connected endpoints, and these "may be subject to re-review". "Material" is not defined. The terms say Anthropic can change terms without notice and can remove software at any time (terms URL above).
- Who can submit (https://claude.com/docs/directory/publish.md): Pro, Max, Ultra, Team or Enterprise plans; free accounts cannot submit. The plugin must come from a GitHub repository that is public before the listing goes live. Required for validation: a README of at least 40 words and a LICENSE (pre-submission checklist). The throwaway probe plugin has neither and is not meant to be submitted.

### Not found in the pages read

- Nothing on whether a plugin's skill may pass a `capabilities` value (such as `mcp` with `host:claude_browser`) when publishing an artifact. Not verified.
- No review-time estimate: "Review time isn't fixed" (publish page).

### 2.0a listing check (#321)

Checked on 2026-11-30 against PRD v2.1 section 12.3, on `plugin/careeros/README.md` and `plugin.json`:
- "AI guidance from Claude, not a certified coach, therapist or lawyer": was missing; added to the README's opening.
- No persona is named: none is. The one coach is called "Career coach"; "coaches" is not used in the listing.
- No public "every sentence is checked" claim: none is made.
- What changed in data practices for 2.0a, for the update notes: [docs/releases/2.0a.md](../releases/2.0a.md), "What changed in how your data is handled". The declared capabilities are unchanged from 1.x.

Owner, still to do: #5 (1.x submitted and listed), re-read the directory policy pages and note any change above, submit 2.0a as an update to the same listing after #322, and record the review outcome and date here.

## Screen reader in the frame

The checklist is `SCREEN-READER.md` (#277). Each cell is `ok`, `twice`, `not heard` or `keys taken`, with a short note and a link to the issue for any failure. A run not done says `not run` and why.

Columns: DA = a chat in the Claude desktop app, IW = the installed window, Web = claude.ai in a browser. VO = VoiceOver on macOS, NVDA = NVDA with Chrome on Windows.

| Step | DA, VO | DA, NVDA | IW, VO | IW, NVDA | Web, VO (Safari or Chrome) | Web, NVDA |
|---|---|---|---|---|---|---|
| 1. Getting started opens | not run | not run | not run | not run | not run | not run |
| 2. Answer the first two questions | not run | not run | not run | not run | not run | not run |
| 3. Upload the resume | not run | not run | not run | not run | not run | not run |
| 4. "Reading resume.pdf…" once | not run | not run | not run | not run | not run | not run |
| 5. The finished message once | not run | not run | not run | not run | not run | not run |
| 6. By heading to Facts found | not run | not run | not run | not run | not run | not run |
| 7. Confirm one fact | not run | not run | not run | not run | not run | not run |
| 8. Details opens, focus back on close | not run | not run | not run | not run | not run | not run |
| 9. Paste a job | not run | not run | not run | not run | not run | not run |
| 10. "Reading the posting…" once | not run | not run | not run | not run | not run | not run |
| 11. The job's questions | not run | not run | not run | not run | not run | not run |
| 12. The fit read card | not run | not run | not run | not run | not run | not run |

For each run, also note: the date, the app and browser versions, and whether Details opened as a dialog or a side panel.

Failures: none recorded yet.

## How Claude keeps sample calls

Read on 2026-11-29 for #278. As in the directory findings above, the web pages were read through a fetch tool that returns a model-written summary, so quoted words are as the tool gave them and should be checked against the live page before anything is promised. The runtime type definitions (`sample.d.ts`, runtime contract 0.2.99, served with the `artifact-capabilities` skill) were read as raw text.

CareerOS makes every Claude call through `sample.json` in `app/src/runtime/artifact.ts`, with `cache: false`.

### Sources read

All read on 2026-11-29.

| Short name | URL | Page date |
|---|---|---|
| Runtime types | `sample.d.ts`, runtime contract 0.2.99 (not a public URL; served with the `artifact-capabilities` skill) | contract 0.2.99 |
| Artifacts help | https://support.claude.com/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them | "Updated this week" |
| Consumer retention | https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data | July 1, 2026 |
| Commercial retention | https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-personal-data | July 1, 2026 |
| Commercial training | https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training | August 18, 2026 |
| Privacy policy | https://www.anthropic.com/legal/privacy | effective Sep 10, 2026 |
| Consumer terms | https://www.anthropic.com/legal/consumer-terms | effective Oct 8, 2025 |
| Commercial terms | https://www.anthropic.com/legal/commercial-terms | effective Jun 17, 2025 |
| Consumer terms update | https://www.anthropic.com/news/updates-to-our-consumer-terms | announcement (seen in search results only) |

Not read: the Data Processing Addendum the commercial terms point to, and the help article on custom data retention for Enterprise plans (only its title was seen).

No page read mentions artifact `sample` calls, or how calls that AI-powered artifacts make to Claude are kept. Every answer below about the calls themselves is therefore "not settled". The general rules for chats are listed because they are the closest thing the pages say, not because they are known to cover `sample`.

### 1. Are `sample` calls kept, and where?

- **Not settled.** No page says whether a `sample` call is stored, or whether it sits with the person's chats or apart. The artifacts help page does not cover chat history, retention or training.
- Confirmed by the page: a call runs on the viewer's own account. Runtime types: a call "spends the VIEWER's own Claude usage". Artifacts help: usage "counts against each person's own plan limits".
- Confirmed by the page: a call is sent "under fixed platform framing" and is memory-less (runtime types). This says what Claude sees, not whether Anthropic keeps it.
- The privacy policy covers "Inputs" and "Outputs" in general, which would plausibly include a `sample` call, but it does not name artifacts. Not settled.

### 2. For how long, and does deleting the artifact or a chat delete them?

- **Not settled for `sample`.** No page gives a period for artifact calls, and no page says deleting an artifact or a chat deletes them.
- General consumer rule (Free, Pro, Max), consumer retention page: a deleted chat is "Deleted from our back-end storage systems within 30 days"; with training on, data may be kept de-identified "for up to 5 years". With training off, the consumer terms update (search result) keeps the 30-day period. Confirmed by the page, for chats.
- Flagged content (consumer and commercial retention pages): inputs and outputs kept "for up to 2 years", classifier scores "for up to 7 years". Confirmed by the page, for chats.
- Artifacts help: "Unpublishing a legacy artifact permanently deletes all its stored data." That is the artifact's stored data (`db`), not its `sample` calls, and the page says nothing for current artifacts. Not settled.

### 3. Can they be used for training, and how does the person's setting apply?

- **Not settled for `sample`.** No page says whether the model-training setting covers calls made from an artifact, or whose setting applies (the viewer's, since the call runs on the viewer's account, or the artifact owner's).
- General consumer rule, privacy policy and consumer terms: Inputs and Outputs may be used for training "unless you opt out" in account settings; flagged content and Feedback can still be used after an opt-out. Confirmed by the page, for chats.
- General commercial rule, commercial terms: "Anthropic may not train models on Customer Content". Commercial training page: by default no training on "inputs or outputs from our commercial products". Confirmed by the page.

### 4. Do free, Pro, Max, Team and Enterprise differ?

- **Confirmed in general, not settled for `sample`.** Free, Pro and Max fall under the consumer terms and the training setting (the consumer retention page names "Claude Free, Pro, Max"). Team and Enterprise fall under the commercial terms: no training by default, chats kept in the product, API inputs and outputs deleted within 30 days, custom retention on Enterprise (article title only). The privacy policy "does not apply to content that we process on behalf of customers of our business offerings."
- Not settled: which terms govern a `sample` call when the artifact owner and the viewer are on different plans (for example a Team owner shares CareerOS with a Free viewer).

### 5. What does the 5-minute `cache` option keep?

Confirmed by the runtime types (`sample.d.ts`, `SampleOptions.cache`):

- Caching is on by default. A repeat call with the same input, `modelTier`, `model`, `effort`, images and verb within five minutes replays the stored answer "without contacting Claude".
- Only successful answers are stored; failed calls never are.
- "Entries are per viewer, per artifact, per browser; best-effort; cleared on sign-out."
- `{gcTime}` can keep an answer for up to 24 hours.
- `cache: false`: "always ask Claude, store nothing, share nothing."
- CareerOS passes `cache: false` on every call, so this cache keeps nothing for CareerOS.

Not settled: whether "per browser" means the entry is held only in the browser or also on Anthropic's servers. CareerOS does not use the cache, so this matters only if that changes.

### Proposed paragraph for PRIVACY.md

Not applied here; `PRIVACY.md` is rewritten in #313. It says only what the sources support and says what is not known yet.

> When CareerOS asks Claude to do something, such as tailor your resume, it sends your text to Claude through your own Claude account. It uses your plan's limits, not ours. CareerOS turns off Claude's short-term answer cache, so no copy of Claude's answers is kept for reuse. Anthropic's public pages do not yet say how long Anthropic keeps these requests, or whether your "help improve Claude" setting covers them. For your normal Claude chats, the rules depend on your plan. On Free, Pro and Max, your training setting decides whether chats can be used to train Claude. On Team and Enterprise, Anthropic says it does not train on your content by default. We are asking Anthropic how these rules apply to CareerOS, and we will update this page when we know.

### Questions for the owner to ask Anthropic

1. Are `sample` calls from a published artifact stored by Anthropic? If so, where: with the viewer's chats (in their history or data export), or apart?
2. How long are they kept: on consumer plans with training on, with training off, and on Team and Enterprise? Does deleting the artifact, or the chat it was opened from, delete them?
3. Does the viewer's model-training setting ("help improve Claude") apply to `sample` calls? If the owner and the viewer have different settings, whose applies?
4. When the artifact owner and the viewer are on different plans (for example a Team owner and a Free viewer), are the viewer's calls under the consumer terms or the commercial terms?
5. Are `sample` calls checked by the trust and safety classifiers, and does the 2-year and 7-year retention for flagged content apply to them?
6. Is the 5-minute `cache` held only in the viewer's browser, or also on Anthropic's servers? With `cache: false`, is anything kept for replay?
7. Is there a public page CareerOS can link from `PRIVACY.md` that states these answers?

## Raw results

(Paste each account's "Copy results" text here, under a heading such as `### Owner, Claude Code`.)

For #275, paste the six chat runs under these headings, each in a fenced code block:

### Run 5: paid account, desktop chat

Owner's account (paid), the probe page opened in the Claude desktop app, 2026-11-30. Published from this session with the probe's capabilities (contract 0.2.99), not through the probe plugin. The browser read used the owner's own LinkedIn profile; its address is left out.

```text
CareerOS probe results
taken: 2026-11-30T02:36:45.038Z

== env ==
outcome: granted
error code: none
time: 3 ms
userAgent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Claude/6.28899.6 Chrome/156.0.8078.100 Electron/45.3.3 Safari/537.36
window.claude present: true
viewport: 1351x918
top-level (not framed): false
use('sample'): available (353 ms)
use('db'): available (0 ms)
use('user'): available (0 ms)
use('desktop'): available (1 ms)
use('downloads'): available (0 ms)
use('mcp'): available (0 ms)
use('permissions'): available (0 ms)
permissions.state(): {"db":"granted","desktop":"granted","downloads":"granted","mcp":"prompt","mcp:host:claude_browser":"prompt","sample":"prompt","room":"prompt"}

== sample ==
outcome: granted
error code: none
time: 2802 ms
sample.limits().maxPromptBytes: 262144
limits(): {"maxPromptBytes":262144,"tools":{"maxCount":16},"modelTiers":["default","complex","quick","inherit"]}
reply text: "ok"
truncated: false, modelTierApplied: quick

== user ==
outcome: granted
error code: none
time: 1 ms
id(): present, length 24 (value not shown)
isOwner: true, canEdit: true
can('data.write'): true
can('files.write'): true

== db ==
outcome: granted
error code: none
time: 44836 ms
db max document bytes measured: 261130
write+read p1: ok 385 ms
20 KiB doc (20490 B serialized): ok 367 ms
64 KiB doc (65546 B serialized): ok 370 ms
128 KiB doc (131082 B serialized): ok 407 ms
200 KiB doc (204810 B serialized): ok 496 ms
250 KiB doc (256010 B serialized): ok 520 ms
255 KiB doc (261130 B serialized): ok 739 ms
256 KiB doc (262154 B serialized): rejected invalid_argument 9 ms
512 KiB doc (524298 B serialized): rejected invalid_argument 2 ms
900 KiB doc (921610 B serialized): rejected invalid_argument 2 ms
largest document written and read back: 261130 bytes serialized
100 x 20 KB docs: 100 written in 20285 ms
collection get(): 107 docs in 342 ms
cleanup: deleted 107, failed 0, left in collection 0 (20910 ms)

== desktop ==
outcome: granted
error code: none
time: 8 ms
members: install
install.state(): available

== downloads ==
outcome: granted
error code: none
time: 1842 ms
save(): saved

== browser ==
outcome: granted
error code: none
time: 7254 ms
#1 https://www.linkedin.com/in/<owner's profile>/
  mcp servers: host:claude_browser[unknown]:navigate|get_page_text|read_page
  permission mcp:host:claude_browser: prompt
  navigate: ok 4364 ms
  get_page_text: ok 385 ms, 28687 chars, 850 lines
  final url (no query): https://www.linkedin.com/in/<owner's profile>/
  looks like login wall: false

== messages ==
outcome: granted
error code: none
time: 830 ms
turns sent: user, assistant, user
reply: "teal"
reply uses the earlier turn (says teal): true
truncated: false, modelTierApplied: quick

== stream ==
outcome: granted
error code: none
time: 1370 ms
model tier: default (not set)
time to first delta: 615 ms
time to first finished sentence: 815 ms
deltas: 9 (sizes in chars, first 40: 10,34,59,34,18,28,29,42,16)
sentences found by splitter: 4
answer length: 270 chars, truncated: false, modelTierApplied: default
streamed in more than one piece: true

== stop ==
outcome: granted
error code: none
time: 3061 ms
first delta: 2059 ms
rejected with: cancelled
Stop to rejection: 0 ms
chars on screen at Stop: 708, partial text on error: 708 chars
onText calls after Stop: 0

== tools ==
outcome: granted
error code: none
time: 1889 ms
17 tools: invalid_request
limits().tools: {"maxCount":16}
16 tools: ok 1887 ms
  tool calls: echo_3("probe-3") at 1202 ms
  answer: "probe-3"
  called echo_3 and answered with its result: true
17 tools: rejected invalid_request 0 ms - at most 16 tools per call (got 17)

== limits ==
outcome: granted
error code: none
time: 1 ms
limits(): {
  "maxPromptBytes": 262144,
  "tools": {
    "maxCount": 16
  },
  "modelTiers": [
    "default",
    "complex",
    "quick",
    "inherit"
  ]
}
```

### Run 6: free account, desktop chat

(not run)

### Run 7: paid account, installed window

(not run)

### Run 8: free account, installed window

(not run)

### Run 9: paid account, web (claude.ai in a browser)

(not run)

### Run 10: free account, web (claude.ai in a browser)

(not run)

## Run 1: owner account, installed app window (2026-11-27)

Claude desktop 6.28899.6, macOS, page installed as an app.

| Capability | Result |
|---|---|
| sample | works. Reply in 861 ms. `maxPromptBytes` 262,144; tiers default, complex, quick, inherit; up to 16 tools |
| user | works. Owner, can write data |
| db | works. Largest document 261,130 bytes; 262,154 bytes rejected (`invalid_argument`). 100 documents of 20 KB written in 18.0 s (about 180 ms per write); reading 107 documents took 355 ms; 107 deletes took 19.5 s |
| desktop | works. `install.state()` is `installed`; full desktop API present |
| downloads | works. `saved` |
| browser read | not available in the installed window: `server_not_connected`, "This surface doesn't show Claude's browser yet." Expected; must be re-run inside the Claude desktop app |

What this means for the app:

- Writes cost about 180 ms each and are sequential, so anything that writes many documents (backup restore, a large import, "Delete everything") needs a progress state. Reads are fast.
- One document holds up to about 255 KB, so a 200,000-character source fits in one document unless it is mostly multi-byte text.
- A prompt is capped at 262,144 bytes including instructions, so the 200,000-character source cap is close to the limit for multi-byte text; the too-long check must count bytes.
- Reading links and LinkedIn cannot work in the installed window. The app must say so there and point to opening it inside Claude.

Still to run: browser reads inside the Claude desktop app (LinkedIn profile, LinkedIn job, Greenhouse job, Workday job); a second account (paid and free); publish from Cowork.

## Run 2: owner account, inside the Claude desktop app (2026-11-27)

Same machine and app version, page opened inside Claude (not the installed window).

| Capability | Result |
|---|---|
| sample, user, db, downloads | work, same figures as run 1 (100 writes in 20.5 s) |
| desktop | only `install` is exposed here; state `installed`. The full desktop API exists only in the installed window |
| browser read | works. `host:claude_browser` connected; google.com: navigate 910 ms, `get_page_text` 327 ms, no sign-in wall |

Still to run: browser reads of a LinkedIn profile, a LinkedIn job, a Greenhouse job and a Workday job; a second account (paid and free); publish from Cowork.

## Run 3: browser reads inside the Claude desktop app (2026-11-27)

| Page | navigate | get_page_text | Sign-in wall |
|---|---|---|---|
| Microsoft careers job posting | ok, 1.7 s | ok, 9,804 characters | no |
| LinkedIn profile (the owner's own, signed in) | ok, 1.2 s | ok, 28,690 characters | no |
| Greenhouse job posting | ok, 0.6 s | ok, 10,179 characters | no |
| Walmart careers job posting (Workday-backed) | still running when the results were copied | no result | unknown |

Not yet tried: a LinkedIn job posting, a `myworkdayjobs.com` posting, the LinkedIn `/details/...` pages, and `read_page` (the accessibility tree the LinkedIn reader depends on).

Decision so far: reading job postings by link works; reading the LinkedIn profile page works when the person is signed in to LinkedIn in Claude's browser. The LinkedIn import itself is unproven until the built app runs against the real site.

## Run 4: second account, free plan, Claude desktop app (2026-11-27)

Reported by the owner; the maker did not watch this run.

- Plugin 0.1.2 by link: giving Claude the release artifact's link did not install anything, because the link is not the plugin. The install steps now say to upload `careeros.plugin` (#115).
- Plugin 0.1.2 uploaded under Customize > Plugins > Add > Upload plugin: the upload worked and the skill ran, but copying `app.js` and `app.css` from the release artifact returned `not found`, although the artifact was shared with anyone with the link (#116).
- Plugin 0.1.3 (from the v0.1.3 GitHub release) carries the app files itself (#117). "open CareerOS" published a private CareerOS, the skill confirmed the published files matched the plugin's, and the owner reports that the app and the second-account steps (`SECOND-ACCOUNT.md`) work.
- So the free plan can add plugins, publish a CareerOS with its capabilities, and run it. Desktop link reads, LinkedIn and a second paid account were not part of this run.

## 2.0a time targets

Timed on the 2.0a release candidate with Claude on a free plan, following [TIMING.md](TIMING.md) (#317). Pending owner run. A missed target gets its own open issue, linked in its row.

| Target | Limit | Desktop app chat (3 runs) | Web (3 runs) | Date | Plugin version | Result |
|---|---|---|---|---|---|---|
| Resume to Facts found | under 2 minutes | pending | pending | | | |
| One job to its fit read | under 30 seconds | pending | pending | | | |
| App ready, mid-range phone, cached | under 2 s | n/a | pending (phone: ) | | | |
| A button | under 100 ms | pending | pending | | | |
| A batch of 10 shows progress | within 5 s | pending | pending | | | |

Code alone, from CI (`app/e2e/timing.spec.ts`, local runtime, no Claude): resume to Facts found about 221 ms, job to fit read about 239 ms, on a Mac on 2026-11-30. The budget is 2 s for each.

## 2.0b: spike numbers still hold (#349)

The steps are in [TIMING.md](TIMING.md#20b-the-spike-numbers-on-the-finished-chat-349). Each row is compared with the phase 0 number beside it. A worse number gets an issue, linked here, and the owner accepts it on #349 or it blocks #351.

| Measure | Target | Phase 0 | Desktop chat, free | Desktop chat, paid | Web, free | Web, paid | Date | Plugin version |
|---|---|---|---|---|---|---|---|---|
| First checked sentence on screen, median of 10 turns | about 4 s | 815 ms first finished sentence, desktop chat, paid (probe, run 5) | not run | not run | not run | not run | | |
| Claude calls per turn, median (Settings, "Copy the reply summary") | 3 or fewer | median 2, scripted (M4) | not run | not run | not run | not run | | |
| Claude calls per turn, most | 10 (the loop's backstop) | 3, scripted (M4) | not run | not run | not run | not run | | |
| Bytes sent per turn, median | none set | not measured | not run | not run | not run | not run | | |
| A day's use: a resume read, 10 job reads, 5 chat turns | no usage limit | not measured (M2 pending) | not run | n/a | not run | n/a | | |
| Resume to Facts found | under 2 minutes | not measured (M1 pending) | not run | not run | not run | not run | | |
| One job to its fit read | under 30 seconds | not measured (M1 pending) | not run | not run | not run | not run | | |

## Phase 0 measurements (#276)

The phase 0 exit gate (PRD 2.1 section 13) asks for: at most 16 tools a call; the first checked sentence on screen in about 4 seconds; a median of 3 or fewer Claude calls a turn; how many job reads a free plan allows; and the section 1 time targets (resume to the Facts found card in under 2 minutes, one job to its fit read in under 30 seconds). Blueprint assumptions V2, V4 and V5 rest on these numbers.

Rows marked "pending owner run" need real accounts. Their method is written out below so the owner can run them as written and fill in the cell.

### Summary

| Number | Gate | Value | Method | Date | Plan | Surface | Version |
|---|---|---|---|---|---|---|---|
| Tools offered a call | at most 16 | 16 on all 12 calls | M4, scripted | 2026-11-29 | none (no Claude) | local runtime in vitest | app code at #276 (on #274), `__CHAT__` off, unreleased |
| Claude calls a turn | median 3 or fewer | median 2; per turn 2, 1, 3, 2, 2, 2; most 3 | M4, scripted | 2026-11-29 | none | local runtime in vitest | same |
| Tool calls a message | at most 8; at most 2 of each generating tool | at most 2; each generating tool called once | M4, scripted | 2026-11-29 | none | local runtime in vitest | same |
| Real tool round (16 tools, one call of `echo_3`) | none of its own | pending owner run | M4b, probe 7d | | paid and free | desktop chat, installed window, web | probe plugin 0.0.2 (#275) |
| Prompt bytes a call | none (cost proxy, discovery 10.4) | readResume 3,770; readPosting 3,255; assessFit 4,129 | M5 | 2026-11-29 | none | local runtime in vitest | same as M4 |
| Sentence check time | none of its own; part of the first checked sentence | mean 0.026 ms, p95 0.047 ms, max 0.409 ms (local); mean 0.086 ms, p95 0.166 ms, max 4.151 ms (CI) | M3a, #274's test | 2026-11-29 | none | vitest on a Mac; CircleCI | app code at #274 |
| First checked sentence on screen | about 4 s | pending owner run | M3 | | paid and free | desktop chat, installed window, web | probe plugin 0.0.2 (#275) plus M3a |
| Free-plan job reads | count them; V2 needs a resume read and about 10 job reads in a day | pending owner run | M2 | | free (fresh account) | desktop chat | latest released plugin (0.1.4 today) |
| Resume to Facts found | under 2 minutes | pending owner run | M1 | | free | desktop chat | latest released plugin (0.1.4 today) |
| One job to its fit read | under 30 seconds | pending owner run | M1 | | free | desktop chat | latest released plugin (0.1.4 today) |

What the measured rows mean so far:

- The scripted B.1 conversation needs a median of 2 calls a turn, inside the gate. The "read this job" turn needs 3: read the link, read the fit, then answer. One more tool round on that turn would break the gate for that turn but not the median.
- All three prompts are under 4.2 KB, about 1.6% of the 262,144-byte cap. The Jordan Rivera resume (1,930 bytes) and the Acme posting (1,247 bytes) are short, so a real two-page resume will cost more: readResume's rules and data fences add about 1,840 bytes to the resume's own bytes.
- The sentence check costs well under a millisecond a sentence, so the first checked sentence is, in practice, the probe's time to the first finished sentence.

### M1: time targets (pending owner run)

Plan: a free account. Surface: a chat in the Claude desktop app (desktop chat). Plugin: the latest GitHub release of `careeros.plugin`, uploaded under Customize > Plugins > Add > Upload plugin. Write down the plugin version, the Claude desktop version and the date.

The issue asks for the time to the Facts found card. Release 0.1.4, the latest today, has no Coaching room, so it has no Facts found card. If the latest release has the Coaching room (the conversation screen), time to its Facts found card and its fit read card. With 0.1.4, use the nearest screens and say so in the result:

1. Resume to Facts found. In Profile, under "Add a resume file", choose `app/fixtures/jordan/resume.pdf`. Start the timer when you choose the file (or press the read button, if one shows). Stop it when the message "Added N records from resume.pdf" (or the Facts found card) is on screen.
2. One job to its fit read. In Jobs, paste the text of `app/fixtures/postings/acme-senior-pm.txt` into "Paste the job posting" and start the timer as you press "Read pasted posting". When the job shows, press "Read the fit" at once. Stop when "Claude has read the fit" (or the fit read card) shows. Write down both parts: the posting read, and the press of "Read the fit" to the fit read.
3. Do each five times. Before each resume run, delete the records it added (or use "Delete everything" in Settings), so each run reads the whole resume. Before each job run, remove the job, or the app says "You already have this job".
4. Record the five times, the median and the slowest, for each target.

### M2: free-plan job reads (pending owner run)

Plan: a fresh free account that has not used Claude today. Surface: desktop chat. Plugin: as in M1.

1. Open CareerOS and read the Jordan Rivera resume once, as in M1 step 1.
2. Add the Acme posting as in M1 step 2 (one `readPosting` call), then press "Read the fit" (one `assessFit` call).
3. Keep going one after another: press "Read again" on the fit read, and add the other fixture postings (`globex-gpm.txt`, `hostile.txt`), removing and adding a posting again when the three are used. Each posting read and each fit read is one Claude call. Note the time of each.
4. Stop at the first refusal: "Claude is busy. Try again in a minute." (`rate-limited`) or any other message. Write down its exact words.
5. Record: the number of posting reads and fit reads that worked, and the time from the first call to the refusal. Then wait one minute and try once; if it is still refused, try again after an hour. This tells a short-term limit apart from a daily one.
6. V2 asks whether a resume read and about 10 job reads fit in one day. A job read here is one posting read and one fit read, so V2 needs 21 calls in a day. Record yes or no.

### M3: first checked sentence (pending owner run)

For each of the six surfaces in the #275 table (desktop chat, installed window and web, each on a paid and a free account), press the probe's "Stream four sentences" button (section 7b) and take its "time to first finished sentence" line. The first checked sentence on screen is that time plus the sentence check time from M3a. Use the CI p95, 0.166 ms, so the sum is the probe's figure to the millisecond. Record one value a surface; the gate is about 4 seconds.

The probe asks a fixed short prompt on the default tier without caching, like the chat. The app's real chat call carries more (standing instructions, tool definitions, the conversation so far), so a real first sentence may come later than the probe's. Read the probe figure as a lower bound.

#### M3a: sentence check time

`app/src/ai/checkedStream.test.ts` ("the sentence check time (#276)") splits the 9 sentences of the Jordan Rivera `cited`, `inflated` and `unknownMarker` fixtures, then runs `checkSentence` (markers and the claim check over the 17 Jordan Rivera records) 200 times on each: 1,800 checks after a warm-up. It prints a `CHECK-TIME #276:` line. Local, 2026-11-29, on a Mac: mean 0.026 ms, p95 0.047 ms, max 0.409 ms (an earlier local run had mean 0.027 ms, p95 0.05 ms). CircleCI, on the #274 branch: mean 0.086 ms, p95 0.166 ms, max 4.151 ms.

### M4: calls a turn and tools a call

`app/src/test/phase0/callsPerTurn.test.ts` plays the conversation in PRD 2.1 appendix B.1 with the scripted chat (#273) on `fakeRuntime`. There is no chat loop yet, so the test has the smallest loop the PRD allows: each call offers the conversation's tools; a call that stops for tools gets their results (stubbed as `{}`), and the next call goes on; the message ends at the first call that answers. It counts the calls from `chatCalls` and checks the section 10 caps. It prints a `CALLS-PER-TURN #276:` line.

The 16 tools offered, from the section 10 table, for a job-search conversation: `profileStatus`, `listFacts`, `skillMap`, `gapsAcrossJobs`, `listJobs`, `getJob`, `getFitRead`, `explainLine`, `listContacts`, `readResume`, `readLink`, `readPosting`, `assessFit`, `draftMessage`, `proposeFact`, `savePlan`. Every call offers all 16.

| Turn (appendix B.1) | Calls | Tool calls |
|---|---|---|
| Drops resume.pdf | 2 | `readResume`, then the answer |
| Pastes a link | 1 | none: "Want me to read this as a job?" |
| Read this job | 3 | `readLink`, then `assessFit`, then the answer |
| What was left out? | 2 | `explainLine`, then the answer |
| I don't know anyone at Acme. | 2 | `listContacts`, then the answer |
| What should I learn first? | 2 | `gapsAcrossJobs` and `listFacts` in one round, then the answer |

Choices made where the PRD does not say:

- The "pastes a link" turn is counted as a Claude call. Code could ask "Read this job / Just talk about it" without Claude, which would make it 0 calls; the median stays 2 either way.
- "What was left out?" calls `explainLine`, because the sentence the check removed is held by code, not in what Claude was sent back.
- `readLink` and `assessFit` run in two rounds, because the fit read needs the job the link read makes.
- In the app's runtime, a call that asks for tools ends there (`chatOver` in `runtime/artifact.ts`), so each round is its own Claude call. That is what is counted.

#### M4b: a real tool round (pending owner run)

From the #275 runs, take the probe's 7d lines "16 tools: ok N ms" and "called echo_3 and answered with its result", and "17 tools", for each surface. The probe lets `sample` run the tool itself, so its one call holds two model rounds; in the app those are two calls (see above), so the probe time is about the time of two app calls.

### M5: prompt bytes a call

`app/src/test/phase0/promptBytes.test.ts` runs `readResume`, `readPosting` and `assessFit` once each through `runTask` on `fakeRuntime`, with the Jordan Rivera fixtures: `app/fixtures/jordan/resume.txt` (1,930 bytes), `app/fixtures/postings/acme-senior-pm.txt` (1,247 bytes), and for `assessFit` the 17 records in `RESUME_RECORDS` and the Acme job's 5 requirements, with no direction set. It measures the prompt the runtime was handed, in UTF-8 bytes, as the platform counts them, and prints a `PROMPT-BYTES #276:` line. 2026-11-29: readResume 3,770 bytes, readPosting 3,255 bytes, assessFit 4,129 bytes. The first path (one resume read, one posting read, one fit read) sends 11,154 bytes. A retry after an answer of the wrong shape sends the same prompt again.
