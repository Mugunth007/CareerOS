# CareerOS runtime proofs: results

Status: owner-account runs 1 to 3 done, and a second account on the free plan (run 4, owner-reported) works. A second paid account has not been run. The table is filled from those runs; a cell that has not been run says "not run".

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

### Chat, tools, streaming and Stop by surface (#275)

Six runs: each surface on a free account and on a paid account. Write what the "Copy results" text says (granted / null / error code, and the figures asked for). Surfaces: **Desktop chat** is the page opened from a chat in the Claude desktop app; **Installed window** is the page installed as an app and opened in its own window; **Web** is claude.ai in a web browser.

| Capability | Desktop chat, paid | Desktop chat, free | Installed window, paid | Installed window, free | Web, paid | Web, free | Decision |
|---|---|---|---|---|---|---|---|
| sample messages (three turns, answer uses the first) | not run | not run | not run | not run | not run | not run | not run |
| sample tools: 16 tools, calls `echo_3`, answers with its result | not run | not run | not run | not run | not run | not run | not run |
| sample tools: 17 tools | not run | not run | not run | not run | not run | not run | not run |
| sample streaming: first delta / first sentence (ms) | not run | not run | not run | not run | not run | not run | not run |
| sample Stop: code, Stop to rejection (ms), text after Stop | not run | not run | not run | not run | not run | not run | not run |
| `sample.limits()` | not run | not run | not run | not run | not run | not run | not run |
| browser read (one job posting link) | not run | not run | not run | not run | not run | not run | not run |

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

(not run)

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
