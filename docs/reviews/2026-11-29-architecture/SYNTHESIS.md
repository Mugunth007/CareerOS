# Panel synthesis: CareerOS architecture blueprint (#261)

Chair: Margaret Chen (panel-chair persona). This merges ten persona reviews of `docs/architecture/blueprint.md` (B) and `docs/architecture/discovery.md` (D), app 0.1.4, branch `docs/263-architecture-review`. The reports are in `reports/`. Anything marked **(chair)** is my own observation or check, not a reviewer's.

## Verdicts

| Reviewer | Approve 2.0a? | Approve 2.0b? | One-line reason |
|---|---|---|---|
| claude-architect | Yes | With conditions | The shape (A1-A3, fail-only classifier) is right. The claim check is marked built when it isn't, taint follows the turn, the call budget doesn't add up, and nothing notices a model change. |
| honesty-red-team | With conditions (fix the crisis check) | No as a build plan, yes as a frame | Sentences with no marker pass as "general". The PRD 9.2 check has no owner, and parts of it can be bypassed as specified. |
| data-reliability-engineer | No | Yes | The pre-migration backup fails silently. `rev` doesn't cover conversations. Sharding targets the wrong collections. Zod-on-read isn't built. |
| security-engineer | With conditions | With conditions | The CSP is treated as the exfiltration control, but `navigate`, `window.open` and downloads bypass it. Release builds come from a laptop. The CSP has never been measured. |
| privacy-counsel | With conditions | With conditions | The data flows are sound, the lifecycle isn't. The upgrade copy has no expiry, the wipe uses a hand-kept list, diagnostics aren't defined, and "contact names never sent" is untrue. |
| llm-eval-engineer | Yes | With conditions | The 99% target counts the wrong thing, the eval runs a named model while production runs a tier, and the claim check is marked built. |
| plugin-directory-reviewer | With conditions (1.x reviewed first) | No (not yet) | Directory acceptance is checked after the architecture depends on it. Splitting the bundle and adding capabilities change what a reviewer sees. |
| startup-cto | No as written (yes if cut) | Yes | The direction is right, but 2.0a front-loads a platform onto a release with zero users. Cut it to `rev`, migrations with backup, A10 and the existing batch queue. |
| frontend-performance-engineer | With conditions | With conditions | "Load on demand inside the bundle" can't work: the artifact build sets `codeSplitting: false`. The bundle plan has to be fixed before it is scheduled. |
| accessibility-specialist | Yes | With conditions | The architecture owns no announce or focus contract, streaming into a live log breaks the spec, and V9 has to move into phase 0. |

Tally. 2.0a: 3 yes, 5 with conditions, 2 no. 2.0b: 2 yes, 6 with conditions, 2 no. **(chair)** The two "no" votes on 2.0a pull in opposite directions: data reliability wants more data work in 2.0a and the startup CTO wants less. That is the main conflict below. Nobody rejects the direction (A1 to A10). Every objection is about status claims, sequencing or specific mechanisms.

## Top five

1. **Run the crisis check on long typed messages, now (shipped bug).** If a person types 2,000 characters or more, the message is classed as `pasted`, and the wellbeing check never reads it (probe W1: a typed message ending "I want to die." gets no Wellbeing card). Raised by honesty-red-team, rated Blocker. It is one reviewer, but it is the most severe finding, it comes from the reviewer with the most expertise here, and it is live today. Extends #223.
2. **Fix the two shipped ways people lose data.** (a) The 1.x to 2.0 upgrade backup is one `meta/upgrade` document. It goes over the roughly 255 KB cap for an ordinary profile, fails silently and is retried on every load. Even when it works, it is a plaintext copy with no expiry that item deletes don't touch. (b) Two windows overwrite a whole conversation from a stale copy and delete the newer pages. Raised by data-reliability (Blocker and Major) and privacy-counsel (Blocker). Fix (a) as a chunked, verified backup with a retention rule that blocks the migration when it fails.
3. **Correct the claim-check status and make the PRD 9.2 chat check a named 2.0b workstream, with the red-team cases written first.** Today `checkClaims` keeps every sentence with no marker. Raised by claude-architect, honesty-red-team and llm-eval-engineer (3, two of them Blockers). The workstream has to include unmarked sentences about the person, ownership verbs, the negation direction, evidence scope (no stitching across records), the sentence splitter, and two measured rates: false refusals and escapes. Measuring them needs the eval engineer's labelled set and mutation set.
4. **Widen phase 0 to the probes the rest of the plan depends on, and get 1.x reviewed (#5) before the bundle or capability set changes.** Seven reviewers asked for a phase 0 or pre-2.0b probe that isn't there:
   - the measured CSP (security)
   - a second SRI-pinned file and a `blob:` worker (frontend)
   - V9 screen reader (accessibility)
   - whether `sample` reports its model (architect, eval)
   - `db` conditional writes and list latency (data reliability, frontend)
   - a real-user check (CTO)

   Plugin-directory adds that the reviewer hold on a 3.4 MB `app.js` is certain, not a low risk.
5. **Taint by provenance, not by turn, and guard outbound channels at the port.** Raised by claude-architect, honesty-red-team and security-engineer (3). A posting pasted last week is still in later prompts and in `getJob`. `browser.readPage` and `openExternal` accept any https URL. Model text must never become a link. Write this into B 4.1, 5.3 and 10.1 before the 2.0b tools are built.

## Where the panel agrees

| Finding | Raised by | Severity | Recommendation | Changes |
|---|---|---|---|---|
| The chat claim check is marked "Built (1.x and claims)", but only the marker path exists. Sentences with no marker pass as general. | claude-architect, honesty-red-team, llm-eval-engineer (3) | Blocker (2.0b) | Change the row to "marker path built; chat check new (2.0b)". Give the PRD 9.2 items their own issues. Until they exist, drop unmarked sentences that aren't fixed general-advice templates (red team). | B 3.1 row 5, 4.1, 13 |
| The classifier's timing contradicts itself (4.1 runs it before render, R7 shows sentences as they pass, V4 allows sampling). There is no timeout or fail behaviour. A fail can take back text the person has already read or heard. | claude-architect, honesty-red-team, accessibility-specialist (3). llm-eval (unmeasured, needs a budget) and startup-cto (unproven value) also question the classifier. | Blocker (a11y, 2.0b), Major | Pick one commit rule. Stream into a draft that isn't announced, then commit once after the classifier, or replace the whole message with an announcement. Never retract a single sentence silently. Set a timeout (architect: about 3 s, then keep the deterministic verdict and count it). | B 4.1, 11 R7, 12 V4; D 6.4 |
| The untrusted-text rule is keyed to the turn, not the data. Two-turn injections and `getJob` bypass it. | claude-architect, honesty-red-team (2). security-engineer adds the port-level URL guard and the no-model-links rule. | Major | Context blocks carry `trusted` or `untrusted` by where they came from. Any untrusted block limits the turn to read tools plus the pressed button's tool. Add red-team cases T1 and T2. | B 4.1, 5.3, 10.1; D 5.5 item 2 |
| The pre-migration backup is one document. Over the cap it fails silently, it has no retention rule, and it isn't in the data map. | data-reliability-engineer, privacy-counsel (2) | Blocker | Chunked pages in a `backups` collection, verified by reading back, with migration blocked on failure. Keep the last two, delete after confirmation or 30 days, and add a "Delete the upgrade backup" control. | B 4.6, 5.1, 5.2, 7.3 step 5, 7.4, R9; D 5.7, 12.4 |
| Splitting the bundle "inside the bundle" saves nothing, because `codeSplitting: false` inlines every `import()`. Real chunks break the two-file SRI install contract. The 3.4 MB file will be held for a reviewer. | frontend-performance-engineer (Blocker), plugin-directory-reviewer (Major), claude-architect (Minor), startup-cto (Minor) (4) | Blocker to Minor | Measure first (bytes per package). Decide one file or several in phase 0 (see the conflicts). Put the reviewer hold into R8 and the release flow as expected. Reword V11 to measure parse and eval time on a named device. | B 6 Watch, 9 First load, 11 R8, 12 V11, 13 |
| Phase 0 is too narrow. The probes other parts of the plan depend on are missing. | security (CSP, V14), frontend (second file, `blob:` worker, `db` latency), accessibility (V9), claude-architect and llm-eval (model id from `sample`), data-reliability (conditional write in V7), startup-cto (real users) (7) | Major | Add these to phase 0 alongside V1 to V6, each with a fallback. | B 12, 13 Phase 0 |
| The eval cannot see tiers or a platform model change. Nothing records which model answered. | claude-architect, llm-eval-engineer (2) | Blocker (eval, 2.0b), Major | Make `eval.mjs` take a tier map. Add a staging eval through the real `Runtime` port as the release gate. Add risk R13, "model behind a tier changes". Record the model id if `sample` returns one. | B 3.1 row 7, 8, 11; D 3.3, 8.6 |
| Provenance has no task, version, tier or model, and A7 has no build step. | claude-architect, llm-eval-engineer (2) | Major | Add `version` to `Task` and `prov.task`, `version` and `tier` in the same schema 2 migration as `rev`. | B 3.2, 5.2, 13 |
| pdfjs does not run in a Web Worker. It runs on the main thread on purpose. | security-engineer, frontend-performance-engineer (2) | Major, Minor | Correct the doc. Test a `blob:` worker in phase 0. A worker would also keep a parser bug away from `claude` (security). | B 6 Documents, 9; D 6.2 |
| "Content-free" diagnostics need a field allowlist. A posting hash or argument summary is personal data, and Feedback makes it public. | security-engineer, privacy-counsel (2). startup-cto would defer diagnostics to 2.0b. | Major, Minor | Write a zod allowlist (enum codes, integers, random ids), with no hashes, no argument values and relative times, and a preview before Feedback. | B 3.1 row 19, 10.2; D 9.7, 10.1, 10.3 |
| The LinkedIn browser read carries terms and directory risk, and it shares the `mcp` grant with job-link reads. | privacy-counsel, plugin-directory-reviewer (2) | Major | Make the data-export import plus paste the default. Put the browser read of LinkedIn behind a code-level host switch. Check LinkedIn's terms before #5. | B 8, 12 V10; D 11.1 |
| The backup encryption spec is loose ("PBKDF2 or Argon2"). | security-engineer, privacy-counsel (2); they disagree on timing | Minor, Major | WebCrypto only: PBKDF2-SHA-256 at 600,000 iterations or more, a random salt and IV, AES-256-GCM, and a versioned header. Timing is a conflict (below). | B 10.1; D 5.3 |
| Concurrency: `rev` per document doesn't cover conversations or the single-document aggregates, and a conflict reload throws away typing. | data-reliability-engineer (Major), accessibility-specialist (a conflict must not discard typing, and needs a focus target) (2) | Major | Put `rev` on the conversation head with a generation id. Store one document per entry where two windows add. On a conflict, offer "Use mine" or "Keep the stored one". | B 4.3, 5.2, 9 row 2, R4; D 4.5, 9.6 |
| Automatic stale-lock takeover in the workflow runner is wrong. | data-reliability-engineer (takeover fires while the first tab is live), startup-cto (skip the lock and heartbeat entirely) (2); they agree on the problem and differ on the fix | Minor, Major | At minimum, no automatic takeover: Continue is pressed in that window, and step ids are content keys. Whether a general runner exists at all is a conflict (below). | B 4.4; D 1.5, 9.6 |
| Get 1.x reviewed and listed before 2.0 changes what the reviewer sees. | plugin-directory-reviewer (Blocker), startup-cto (zero users, #5 open), privacy-counsel (isolation test and LinkedIn view before #5) (3) | Blocker | Gate in B 13: "1.x listed, or rejected with reasons", before 2.0a changes the bundle or the capabilities. | B 11 R8, 12 V10, 13 |
| Release provenance: CI does not check `app.js` against a fresh build, and the laptop is the trust root. | security-engineer (Major), plugin-directory-reviewer (A10 contradicts RELEASING.md), startup-cto (A10 is the right fix) (3) | Major | CI builds the release on Linux, adds build attestation, and RELEASING.md is updated in the same PR. | B 2 A10, 7.1, 7.3 step 2, 10.1 |
| SKILL.md says `app.js` is "about 500 KB". It is 3,442,363 bytes. | claude-architect, plugin-directory-reviewer (2) | Minor | Generate the size from the build or remove it. | `plugin/careeros/skills/careeros/SKILL.md` |
| The axe gate is real and should block merging. | accessibility-specialist, startup-cto ("keep axe, it gates the release") (2) | Major | Make it the first 2.0a accessibility PR, blocking from day one, scanning every gallery state, at 320px and in dark mode. | B 6 Tests, 13 |

## Conflicts for the owner to decide

I lay these out without taking a side. Each one belongs to the owner.

**C1. How much architecture goes into 2.0a.**
- *startup-cto:* cap 2.0a at `rev`, migrations with backup, A10, and the existing batch queue made persistent. Defer sharding, `activity`, `diagnostics`, the general workflow runner, the coach generator and the classifier until a real person or a measurement asks for them. The CTO names their own blind spot: they may undervalue the cost of a late migration.
- *data-reliability-engineer:* before 2.0a ships, add a chunked, verified backup, `rev` that covers conversations and aggregates, zod-on-read with quarantine, a stored schema version that an older app refuses, and sharding of `fitReads` and `resumes` by subcollection (they reach 1,000 first because of `KEEP_VERSIONS = 5`).
- **(chair)** The two agree on more than it looks. Both say `records` sharding can wait for the V7 heavy-fixture measurement. Both say the 60-second lock takeover is wrong. The real disagreement narrows to four things:
  1. nesting `fitReads` and `resumes` under the job in 2.0a
  2. zod-on-read and a store schema version in 2.0a
  3. whether the general runner exists
  4. whether `activity` and `diagnostics` exist in 2.0a. Privacy and security each set conditions on these (deletion behaviour, a field allowlist), and those conditions disappear if the collections are deferred.
- *Decision:* which of those four go into 2.0a, and what the written cut line is.

**C2. Code splitting versus the directory's two-file install contract.**
- *frontend-performance:* splitting as written does nothing. Spike a second SRI-pinned `docs.js` (pdfjs, mammoth, docx, pdf-lib) in phase 0. Otherwise say the bundle stays one file and shrink it, starting with fonts, which are 70% of `app.css`.
- *plugin-directory:* every chunk is one more file to copy, hash and check on a clean account. Dynamic `import()` chunks get no `integrity` attribute. Don't change the layout until 1.x is reviewed, and prove a clean-account install of the split build first.
- *claude-architect:* real chunking is possible, but leave it until a phone timing shows it's needed.
- *startup-cto:* make it a "should have" tied to V11 on a real phone.
- **(chair)** The frontend fallback (ship the heavy code as a string and run it with `new Function` or a Blob URL) depends on what the CSP allows, and it sits uneasily with security's point that pdfjs v6 having no eval path is one of the controls. If that option is kept, ask the security engineer about it first.
- *Decision:* stay with one file and shrink it, or allow a second pinned file after phase 0 and the 1.x listing.

**C3. Whether the fail-only classifier ships with 2.0b, and how it behaves when it fails.**
- *startup-cto:* ship without it, and run it as an experiment gated on the eval showing that the deterministic check misses real cases. This overlaps #87.
- *claude-architect, honesty-red-team, llm-eval:* keep it. The architect wants it to fail open on a timeout. The eval engineer wants an explicit false-refusal budget, and a warning instead of a drop if it can't stay inside it. The architect would also run it on resume lines and LinkedIn edits (#87).
- *Decision:* ship it or not, fail open or closed, and whether it covers resume lines.

**C4. Hold or stream, and what a screen-reader user hears.**
- *accessibility:* commit once after the classifier, never mutate a committed message, and make "hear as they arrive" opt-in.
- *honesty-red-team:* hold, or replace the whole message with an announcement.
- *claude-architect:* show sentences as provisional ("checking") with a 3 s timeout.
- *Trade-off:* the latency budget (V4, R7) against never reading out text that is later removed.
- *Decision:* the default behaviour. It should be made together with C3.

**C5. An unmarked sentence about the person: drop it, or check it against the whole profile?**
- *honesty-red-team:* drop it. The whole-profile fallback is the widest stitching hole (probe R3).
- *claude-architect:* run `checkLine` against all live records with `basisRule` on, which keeps PRD 9.2 item 2.
- *llm-eval:* either choice moves the false-refusal rate. Above about 5%, more of the chat has to become templates.
- *Decision:* which rule, and it should be made with the eval numbers in hand.

**C6. Backup encryption timing.**
- *privacy-counsel:* encrypt in 2.0a with schema 2, because conversations, wellbeing turns, contacts and visa answers raise the stakes. Until then, the hint should say the file isn't encrypted.
- *security-engineer:* deferring is fine for a free tool; the export warning is the main control. Add no WASM dependency.
- *Decision:* 2.0a or later, and whether encryption is on by default.

**C7. The LinkedIn browser read.** Privacy and directory both recommend the data export plus paste as the default, with the browser read optional or switchable. The blueprint keeps the browser read. There is no disagreement between reviewers here, but it is a product decision.

**C8. The by-hand `release/` path and the delisting row.**
- *plugin-directory:* drop the D 12.5 delisting row. A reviewer will read it as a way around the directory.
- The blueprint presents the path as a resilience feature.
- *Decision:* developer tool or distribution channel.

**C9. Other decisions only the owner can make. No reviewers disagree on these, but they cost the owner time or money.**
- Move the release build into CI (security).
- Label about 300 sentences, about three hours of work (llm-eval).
- Accept about $5 to $15 per eval run, and a required weekly eval once 2.0b ships (llm-eval, architect).
- Recruit a real screen-reader user for the phase 0 probe (accessibility).
- Choose the conflict UX: show both versions instead of reloading (data reliability).
- Download the current data before every restore (data reliability).
- Decide how long crisis turns are kept and whether they go into backups (privacy).
- Decide whether the crisis check also runs on pasted text, which means false alarms from counsellor job postings (red team).
- Decide whether 2.0b proceeds for desktop chat alone if phase 0 fails on the web (CTO).
- Name the first real user group and a date (CTO).

## One-reviewer insights worth keeping

These came from one reviewer each, and each needed that reviewer's expertise to see. **(chair)** My blind spot is smoothing these into consensus, so I have kept the sharpest ones as their authors wrote them.

- **honesty-red-team:**
  - *Dropping one sentence can flip what a message means.* A caveat ("a two-week cover") fails on "two" against "2 weeks" and is dropped, and the overclaim it qualified stays (R9b). This happens by accident, because Claude spells numbers out.
  - *Ownership verbs are the easiest false line.* "Managed" and "Drove" pass where "Led" is refused, in resume lines today (L1).
  - The PRD 9.2 item 10 comfort exemption has to waive only the left-out line and never the line rules.
  - Quick-tier titles are a path to the screen that skips the claim check.
  - Ban the words "confirmed", "verified" and "checked".
- **claude-architect:**
  - Claude's paraphrased requirement `text` in `readPosting` is never checked, and it is then trusted twice, in the `assessFit` prompt and in `jobEvidence`. This is an injection path in shipped code.
  - The 2.0b call budget can't add up: router plus chat plus classifier is 3 calls before any tool round, against a median target of 3 or fewer (V5).
  - Add an `AiErrorCode` `refused`.
  - Add a one-line reminder after the last data fence.
- **data-reliability-engineer:**
  - `fitReads` and `resumes`, not `records`, reach the 1,000 list cap first, and past it the backup is silently incomplete.
  - The proposed index documents become hot 256 KiB documents.
- **security-engineer:**
  - *The most exploitable path:* a compromised npm dependency in a laptop-built `app.js` sends the profile out through `mcp navigate`, and both SRI and the CSP let it through.
  - `.github/workflows/` exist and aren't named in the blueprint. Their Actions are pinned by tag, not by commit.
- **privacy-counsel:**
  - "Contact names never sent" is untrue. Names the person types go out in the message and in recent turns, and `Target.contact` isn't on the strip list.
  - Append-only `activity` outlives the deletes it describes.
  - The second-account proof never tried to read the owner's data.
  - Evals must use fixtures only, never `my-trial/`.
- **llm-eval-engineer:**
  - The 99% metric counts passing sentences, so a model that invents more can score higher.
  - Zero escapes in 40 red-team cases still allows an escape rate of about 7.5% (rule of three).
  - A fairness run with `--runs 1` is mostly noise. Add a null variant.
- **plugin-directory-reviewer:**
  - Capability changes need a material-change disclosure step and re-consent.
  - Nothing tells a person on 1.x that an update exists.
  - `plugin/dist/careeros.plugin` is a stale build.
- **frontend-performance-engineer:**
  - Fonts are 70% of `app.css`.
  - At 500 messages, `MessageView` isn't memoised or windowed, and the live log re-renders.
  - The budget needs a number: current gzip plus 5%, about 1.16 MB.
- **accessibility-specialist:**
  - The architecture needs its own accessibility section. `CardType`, `Tool` and `Workflow` should carry heading, unique-name, `statusText` and focus-target fields.
  - Use the scripted runtime as the bench for announcement and focus traces.
  - When a redraw removes the focused node, `Canvas` drops focus to the top of the page.
- **startup-cto:**
  - Generalising the workflow runner from one example fails the rule of three.
  - The coach generator is a second build step, which is the problem A10 fixes.
  - There is no kill criterion for 2.0b.
  - There is no real-user gate (V14: five real people on 2.0a before money is spent on 2.0b).

## Claims in the blueprint the panel found untrue

Each of these is stated as built or true, and the code or proofs contradict it.

| # | Claim | Where | Evidence | Raised by |
|---|---|---|---|---|
| 1 | Chat claim check "Built (1.x and claims)" | B 3.1 row 5 | `app/src/honesty/claims.ts` keeps any sentence with `facts.length === 0` (lines 39-42). Probe R1: "You led the payments migration at Stripe as Director." with no facts is kept. | architect, red team, llm-eval |
| 2 | pdfjs reads "in a Web Worker"; "pdfjs in a Web Worker (from a `blob:` URL, which the frame allows)" | B 6 Documents row; D 6.2 (line 501) | `app/src/libs.ts:28-37` hands the worker over as `globalThis.pdfjsWorker` "so it runs on the main thread". That the `blob:` worker works is unmeasured. | security, frontend |
| 3 | Heavy parts load "on demand inside the bundle" | B 6 Watch (line 330), 9, V11 | `app/vite.artifact.config.ts`: `codeSplitting: false`, `assetsInlineLimit: 100_000_000`; `release/app.js` is 3,442,363 bytes. | frontend, architect |
| 4 | The repository owns "schemas on read and write", marked Built | B 3.1 row 3; B 5.2 | `col()` returns `store.get` and `store.list` raw (`model/repo.ts:134-139`). Zod runs only on backup import and `readResume`. | data reliability |
| 5 | "An automatic backup before every migration (already built)"; "built for 2.0, Design 30" | D 5.7 (line 470), 12.4 | `app/src/Shell.tsx:76-93` writes one `meta/upgrade` document. Over the roughly 261,130-byte cap it fails and `if (!ok) return` says nothing. | data reliability, privacy |
| 6 | "An older app refuses a newer backup or store ... (as today)" | D 12.4 (line 887) | Only backup files are refused (`backup.ts:64`). The store has no schema version: `SCHEMA_VERSION` is used only by `backup.ts`. | data reliability |
| 7 | Each deletion "is immediate and complete in CareerOS storage" | D 5.7 (line 467) | Item deletes leave the item in `meta/upgrade`. Only Delete everything removes it (`repo.ts:83`). | privacy |
| 8 | Release: "CI checks they match a fresh build" | B 7.3 step 2 (line 368) | `.circleci/config.yml:53` "release/app.js is left out", and line 62 skips the check when the file was built on another system. `release/app.js.sha256` says built-on darwin. | security |
| 9 | Shared-artifact isolation "tested with a second account" | B 10.1 (line 431), V8 | `docs/proofs/SECOND-ACCOUNT.md` checks that the app works for a second person. It never tries to read the owner's data. | privacy |
| 10 | Eval "real-model evals with baselines per model", Built | B 3.1 row 20 | `app/eval/baseline/` holds only `README.md`. `diff.ts` treats any shift as a change that exits 0. | llm-eval |
| 11 | "The eval harness records real token use per task through the SDK" | D 3.5 (line 298), 10.1 | `scripts/eval.mjs` `ask()` returns text only. `usage` and timing are thrown away. | llm-eval |
| 12 | The eval justifies the tier per task | B 3.1 row 7, 8 | `scripts/eval.mjs` sends every task to one `--model`, and `tier` is unused. | architect, llm-eval |
| 13 | Contact names "Never sent to Claude" | B 5.3 | Typed names go out in the message and in recent turns. `Target.contact` (`model/types.ts:142`) is not stripped. This is a design claim about 2.0b, not yet code. | privacy |
| 14 | The CSP "rules out exfiltration by a library or by injected content" | B 10.1 rows 1 and 3; B 8 | Never measured (no CSP row in `docs/proofs/RESULTS.md`). `mcp navigate`, `window.open` (`artifact.ts:211-217`) and downloads are outside the CSP in any case. | security |
| 15 | Integrity is "the SHA-256 of `app.js` recorded and checked" | B 7.1 | This understates rather than overstates: SRI covers `app.js` and `app.css`, and the skill checks before and after publish. But the `.plugin` package has no published checksum. | plugin directory |
| 16 | CI is CircleCI only | B 6, 7 | `.github/workflows/checks.yml` and `pages.yml` exist (`pages: write`, `id-token: write`). | security |
| 17 | `sources`: "no originals kept" | B 5.1 (line 283) | The full extracted text is kept and backed up, including any birth date or health line. | privacy |
| 18 | `app.js` "about 500 KB" (in SKILL.md, not the blueprint) | `plugin/careeros/skills/careeros/SKILL.md:17` | The file is 3,442,363 bytes. | architect, plugin directory |

**(chair)** I spot-checked rows 1 to 5, 8, 10, 16 and 18 against the files. I took the rest from the reports.

## Bugs in shipped code (fix now, these don't wait for 2.0a)

These are in 0.1.4 today. They are separate from the blueprint changes.

| # | Bug | Evidence | Raised by | Severity | Existing issue |
|---|---|---|---|---|---|
| S1 | **The crisis check is skipped for typed messages of 2,000 characters or more.** `splitDraft` turns them into a `pasted` block, and `wellbeingOf` reads only `words`. | `features/chat/paste.ts:104-107`, `engine.ts:285,398`, `wellbeing.ts:36`; probe W1 | honesty-red-team | Blocker | Extends #223 (P0) |
| S2 | **The upgrade backup fails silently over the document cap, and is retried on every load.** When it does succeed, it is a plaintext copy with no expiry that item deletes leave behind. | `Shell.tsx:76-93`; `repo.ts:83` | data-reliability, privacy | Blocker | New |
| S3 | **A second window overwrites a conversation from a stale copy and deletes the newer pages.** Interleaved saves can make a conversation impossible to open ("page N is missing"). The Today tick does the same. | `model/repo.ts:165-178`, `158-161`; `TodayScreen.tsx:193-215`; `chatStore.ts:371-378` | data-reliability | Major | New |
| S4 | `meta/eligibility` and `meta/prefs` are read-modify-write, so two windows lose each other's answers. | `repo.ts:186-222` | data-reliability | Major | New (with S3) |
| S5 | `readPosting` keeps Claude's paraphrased requirement `text` unchecked. It then feeds the `assessFit` prompt and `jobEvidence`. | `ai/tasks/readPosting.ts` `check`; `ai/tasks/assessFit.ts` `prompt`, `jobEvidence` | claude-architect | Major | New (related #10) |
| S6 | Ownership verbs ("Managed", "Drove", "Oversaw") pass in resume lines where "Led" is refused. This is a documented known limit (`honesty.md:46`), not a regression. | probes L1, R4; `rules/roleWords.ts` | honesty-red-team | Major | Extends #10 |
| S7 | A dropped "not" passes ("You hit the 30% churn goal" from "Did not hit ..."). This is a known limit: B8 is `it.fails`. | `redteam.test.ts:207-211`; probe R5 | honesty-red-team (llm-eval and the architect list negation as unbuilt) | Major | Extends #87 (B8), but the fix is deterministic (reuse `draftGate` NEGATION), not the model check #87 plans |
| S8 | Past 1,000 items in a collection, the backup and the pre-restore snapshot are silently incomplete, and `latestFit` and prune can misbehave. `fitReads` gets there first. | `repo.ts:84,244-258`; `backup.ts:29-33,144`; `artifact.ts:166-170` | data-reliability | Major (unlikely at today's scale) | New |
| S9 | The restore rollback copy is held only in memory, and nothing says on reload that a restore didn't finish. | `backup.ts:86-158` | data-reliability | Minor | Extends #11 ("Settings may unmount mid-restore") |
| S10 | Restore reads the whole file before any size check. | `SettingsScreen.tsx:280-286` | security | Minor | Extends #11 |
| S11 | The draft gate's quote window borrows a role word from the neighbouring bullet (R11). | `honesty/draftGate.ts:175` | honesty-red-team | Minor | Extends #10 |
| S12 | Lower-case role words in lookalike letters pass (R7). | `text.ts:6`; B10 `it.fails` | honesty-red-team | Minor | Already in #10 |
| S13 | The release `app.js` is built on the owner's laptop, and CI doesn't compare it. Actions are pinned by tag, and there is no `npm audit`. | `.circleci/config.yml:53-62`; `.github/workflows/*.yml` | security | Major | Extends #9 (stale-bundle check item) |
| S14 | SKILL.md says "about 500 KB". `plugin/dist/careeros.plugin` is a stale build. The plugin README doesn't link PRIVACY.md. | SKILL.md:17; `unzip -l plugin/dist/careeros.plugin`; `grep PRIVACY plugin/careeros/README.md` | claude-architect, plugin-directory | Minor | Extends #65 |
| S15 | Copy: the delete hint lists fewer things than are deleted, and `BACKUP_HINT` doesn't say the file is unencrypted. | `features/settings/copy.ts:31,38-39` | privacy | Minor | New (small) |
| S16 | `no-raw-html.test.ts` matches only two strings. | `src/no-raw-html.test.ts:23` | security | Idea | Already in #10. Don't propose it again. |

**(chair) A correction to the brief: "delete everything missing collections" is not a shipped bug.** I compared every collection and `meta` key the code writes (`careerBreaks`, `contacts`, `conversations`, `fitReads`, `keptPlans`, `messages`, `records`, `resumes`, `sources`, `targets`; meta `eligibility`, `linkedin`, `linkedinEdits`, `prefs`, `setup`, `upgrade`) with `COLLECTIONS` and `META_KEYS` in `repo.ts:83-97`, and every one is covered. Privacy-counsel's finding is structural. The hand-kept list will miss the 2.0a collections (`runs`, `activity`, `diagnostics`, `backups`), the final check reads the same list, and the wipe test covers only five collections. That belongs before 2.0a (proposed issue 9), not in the hotfix list.

## Proposed issues

Drafts only. None has been created. Labels come from CLAUDE.md. I checked each one against `gh issue list --state open --limit 100` (18 open issues). They are in priority order: shipped bugs first.

**1. Wellbeing: run the crisis check on long typed messages**
- Labels: `bug`, `from-review`
- Extends: **#223** (P0). I recommend adding it there as a checklist item rather than opening a new issue.
- Body: Typed text of `MAX_OWN_WORDS` (2,000) characters or more becomes a `pasted` block, and `wellbeingOf` reads only `words` blocks, so a long message ending "I want to die." gets no Wellbeing card (`paste.ts:104-107`, `engine.ts:285,398`). Run `wellbeingOf` on everything the person typed. Code knows the text was typed because `pasted.current` is empty. Whether to also check pasted text is an owner decision (C9). Done when: case W1 is in `wellbeing.test.ts` and passes. Source: architecture panel, honesty-red-team finding 6.

**2. Upgrade backup: chunked, verified, with a retention rule, and no migration without it**
- Labels: `bug`, `from-review`
- Extends: none. Related to the closed Design 30 work (#218).
- Body: `Shell.tsx:76-93` stores the whole `exportBackup` JSON in one `meta/upgrade` document. Over the roughly 255 KB cap it fails, and `if (!ok) return` says nothing. Item deletes leave their data in the copy.
- Fix:
  - Store pages of 200 KB or less in a `backups` collection, pages first and the head (count plus SHA-256) last.
  - Read the backup back before migrating. If it can't be written, open read-only and say so in plain words.
  - Keep the last two. Delete after the person confirms the upgrade or after 30 days, and add "Delete the upgrade backup" in Settings.
- Done when: a 1 MB fixture profile upgrades, a forced write failure blocks the migration, and the wipe removes the backups. Source: data-reliability 1, privacy 1.

**3. Two windows: a stale window overwrites conversation messages and answers**
- Labels: `bug`, `from-review`
- Extends: none
- Body: `chats.save` (`repo.ts:165-178`) writes every page from memory and deletes pages past its own count. A stale window, or a Today tick (`TodayScreen.tsx:193-215`), drops newer messages, and interleaved saves can leave "page N is missing". `setAnswer` and `setPrefs` are read-modify-write.
- Fix: a tick or a new message re-reads the head and merges, instead of writing a whole stale copy. Pages are written under a generation id, and the head is switched last. Answers become one document per entry.
- Done when: a two-window fixture test covers the stale tick, interleaved saves and two answers set at once. Source: data-reliability 2, 3.

**4. Backup and restore past the list cap, and an interrupted restore**
- Labels: `bug`, `tech-debt`, `from-review`
- Extends: **#11** (add as items)
- Body:
  - The backup refuses, with a plain message, when any list comes back full (`backup.ts:29-33,144`).
  - Write a `meta/restoring` marker at the start of a restore and clear it at the end. On load, say "A restore didn't finish. Restore the same file again."
  - Cap the file size before `file.text()`, and show the counts before Restore.

  Source: data-reliability 5, 8; security 6.

**5. readPosting: check each requirement's text against its quote**
- Labels: `bug`, `honesty`, `from-review`
- Extends: none (related #10)
- Body: `readPosting.check` validates `quote` and negation, but not Claude's paraphrased `text`. That text goes into the `assessFit` prompt and `jobEvidence`. Keep a requirement only if `checkProse(text, [quote])` passes, or send `quote` to `assessFit` and build `jobEvidence` from quotes. Done when: a red-team case where a hidden posting line steers the paraphrase is refused. Source: claude-architect 3.

**6. Line rules: ownership verbs and dropped negation**
- Labels: `bug`, `honesty`, `from-review`
- Extends: **#10** (the role-words item) and **#87** (B8, which plans a model check; this one is deterministic)
- Body: Add an ownership-verb class (manage, run, oversee, drive, direct, supervise, own, spearhead, "responsible for") that must appear in the cited record, the same way "led" must. "Helped", "supported" and "assisted" in the record block any of them. Reuse `draftGate`'s NEGATION: when a cited record has a negation word and the line doesn't, the line fails. Done when: L1, R4 and R5 pass as refusals and B8 stops being `it.fails`. Source: honesty-red-team 4, 5.

**7. Correct the blueprint and discovery claims the panel found untrue**
- Labels: `documentation`, `from-review`
- Extends: **#261**
- Body: Fix rows 1 to 17 of "Claims in the blueprint the panel found untrue" in `docs/reviews/2026-11-29-architecture/SYNTHESIS.md`. Each correction cites the file that contradicts the claim. Also add R13 ("the model behind a tier changes without notice"), raise R8 to Medium with the reviewer hold treated as certain, and name both CI systems. Source: all ten reviewers.

**8. 2.0b chat claim check: PRD 9.2 as its own workstream, with red-team cases first**
- Labels: `roadmap`, `honesty`, `from-review`
- Extends: none (related #10, #87, #222)
- Body: Today only the marker path exists. Split the work into one issue per item:
  - unmarked sentences about the person (drop them or check them against the whole profile: owner decision C5)
  - an "about the person" test that pronouns, fragments and splits can't bypass
  - a sentence-splitter spec with adversarial cases
  - evidence scope (no stitching words across records)
  - counts in prose
  - the "confirmed", "verified" and "checked" word ban
  - the comfort exemption, which never waives the line rules
  - dropping a qualifier also drops the sentences that cite the same record (R9b)

  Land red-team cases R1 to R11 and T1 to T3, and the 40 PRD 12 cases, before the code. Source: architect 1, red team 1-3, 9, 11, llm-eval 3.

**9. Data lifecycle before 2.0a: a collection registry, retention and deletion**
- Labels: `tech-debt`, `from-review`
- Extends: none
- Body:
  - One collection registry that the repository, the backup, the wipe, the final check and the delete hint all come from.
  - List `meta` in the wipe like any other collection.
  - A local-runtime test that records every collection ever written and asserts each is empty after `wipe()`.
  - A retention table and a deletion matrix in B 5.1.
  - If `activity` ships, it stores codes and ids only and is cleaned up on delete.

  Source: privacy 2, 4, 12. **(chair)** Not a shipped bug today (see the correction above).

**10. Widen phase 0: the probes the plan depends on**
- Labels: `roadmap`, `from-review`
- Extends: **#261** (B 12, 13)
- Body: Add the following, each with its fallback:
  - V14 CSP (security)
  - a second SRI-pinned file and a `blob:` worker (frontend)
  - V9 screen reader on each surface (accessibility)
  - whether `sample` reports its model (architect, eval)
  - `db` conditional writes and 1,000-document list latency (data reliability, frontend)
  - a real-user check (CTO)
  - LinkedIn's terms (privacy, directory)

  Gate 2.0a bundle and capability changes on #5's outcome (directory).

**11. Untrusted text: taint by provenance, a URL guard at the port, no model-written links**
- Labels: `roadmap`, `honesty`, `from-review`
- Extends: none
- Body:
  - Context blocks carry `trusted` or `untrusted` by where they came from. Any untrusted block limits the turn to read tools plus the pressed button's tool. The router sees only `words` blocks.
  - `browser.readPage` and `openExternal` accept only a branded `PersonUrl`.
  - Model text is never turned into an `href`.
  - Add an "outbound channels" table to B 10.1.
  - Red-team cases: T1, T2, and an injected `https://evil/?d=` read.

  Source: architect 2, red team 7, 15, security 1, 2.

**12. Accessibility architecture, and the classifier and streaming contract**
- Labels: `accessibility`, `roadmap`, `from-review`
- Extends: none (related #220, the streamed-text design)
- Body:
  - Add a B section that defines who emits status, who announces and who moves focus.
  - Add a11y fields to the `CardType`, `Tool` and `Workflow` seams.
  - Define one commit boundary for streamed text and the classifier, including the timeout behaviour (after owner decisions C3 and C4).
  - Name a focus target for every redraw.
  - Add the jump keys and "read the last message again" ahead of the chat loop.
  - Make axe blocking from the first 2.0a accessibility PR.

  Source: accessibility 1-9, architect 5, red team 8.

**13. Eval: tier-aware runs, two honesty metrics, thresholds and baselines**
- Labels: `enhancement`, `honesty`, `from-review`
- Extends: none
- Body:
  - `eval.mjs` takes a tier map.
  - A staging eval through the real `Runtime` port becomes the release gate.
  - Two metrics: false-refusal rate (1% or less, measured on about 300 labelled true sentences) and escape rate per class (on a code-made mutation set).
  - Thresholds over N runs in `diff.ts`.
  - A null variant for fairness.
  - Record `usage` and timing.
  - Commit the first baselines.
  - Add `version`, `tier` and the model id to provenance in the schema 2 migration.

  Source: llm-eval 1-7, architect 4, 6.

**14. Build releases in CI with provenance**
- Labels: `tech-debt`, `from-review`
- Extends: **#9** (the stale-bundle check item)
- Body:
  - CI on Linux builds `app.js`, `app.css`, the page and `careeros.plugin` for the release PR, with `actions/attest-build-provenance`.
  - Pin Actions by commit SHA.
  - Add `npm audit --omit=dev --audit-level=high`.
  - Update RELEASING.md in the same PR (A10).

  Source: security 3, 9; plugin directory 11.

**15. Directory readiness items**
- Labels: `documentation`, `from-review`. The owner items go to #5.
- Extends: **#65** (README, SKILL size, PRIVACY link, stale package, permission rows) and **#5** (`owner-action`: submit 1.x first, a reviewer packet, a watched clean-account install per surface, a real isolation test)
- Body: add these as checklist items to the two existing issues. Don't open new ones. Source: plugin directory 1, 5-10; privacy 7.

**16. Bundle: measure, then budget**
- Labels: `tech-debt`, `from-review`
- Extends: none
- Body:
  - Record bytes per package for `app.js`.
  - Add a CI gate on the `app.js` gzip size at current plus 5% (about 1.16 MB), and one on `app.css`, on release PRs.
  - Subset the inlined fonts and add `font-display: swap`.
  - Whether to split waits for owner decision C2.

  Source: frontend 1, 2, 4, 6.

Not proposed, because they are already covered: lower-case names (#10), the `no-raw-html` string list (#10), lookalike letters (#10), and the classifier on resume lines (#87).

**Decisions only the owner can make:** C1 to C9 above. The most urgent are C1 (the 2.0a cut line), C2 (one file or two), and C3 with C4 (the classifier and streaming), because issues 8, 10, 12 and 16 can't be finished without them.
