# Releasing CareerOS

For the maintainer and testers. People who use CareerOS do not need this; the plugin's README is for them.

## For testers

Manual check, done by a person after each release:

1. Package the plugin: `npm run package:plugin` in `app` (writes `plugin/dist/careeros.plugin`). Or load the folder in Claude Code with `claude --plugin-dir plugin/careeros`.
2. In the Claude desktop app, open Customize > Plugins > Add > Upload plugin, and choose `plugin/dist/careeros.plugin`.
3. Start a new chat and say "open CareerOS". Confirm Claude reads the small page, checks the hashes of `app.js` and `app.css`, publishes all three from the plugin, and gives a link.
4. Open the link. Confirm the first screen ("What are you looking for?") appears. Complete the first-run flow with the Jordan fixture files (in `app/fixtures/jordan`).
5. Raise the version (see "Publishing a release"), publish the new release, and update the plugin.
6. Say "update CareerOS". Confirm the link is the same and the data from step 4 is still there.
7. Say "is CareerOS up to date?" and confirm it answers from the version number.
8. Repeat steps 2 to 4 on a second Claude account, following `docs/proofs/SECOND-ACCOUNT.md`.
9. Record the results in `docs/proofs/RESULTS.md`.

## Publishing a release

For the maintainer. A release is a new plugin version: the plugin carries the page and both app files, and the skill publishes them from the plugin (#116). Copying the app files from a shared release artifact, as versions up to 0.1.2 did, fails for other accounts.

A release is made in a release PR: its own issue, and a branch named `release/<issue>-<version>` from `main`, for example `release/270-0.2.0`. It is the only kind of PR that commits build output (see "Generated files in the repository"). Steps 1 to 4 happen on that branch; commit what they write and open the PR.

1. Raise `version` in `app/package.json` and in `plugin/careeros/.claude-plugin/plugin.json` together.
   Write the release notes in `docs/releases/<version>.md`: what's new, any change in how data is handled (for the directory update notes), the upgrade and how to restore from the backup. Paste them into the release PR and the GitHub release. [docs/releases/2.0a.md](releases/2.0a.md) is the draft for 2.0a.
2. In `app`, run `npm run build:artifact`. It writes `release/app.js`, `release/app.css`, `release/app.js.sha256` and `release/release.html`, and writes the personal page, `app.js` and `app.css` to `plugin/careeros/app/`.
3. Check it locally: `npm run preview:release` serves the release at http://localhost:5199, and `npm run e2e:release` tests it (no network needed; CI runs it too).
4. Run `node plugin/check.mjs` from the repo root, then `npm run package:plugin` in `app`. It writes `plugin/dist/careeros.plugin`. A release publishes no artifact of its own: each person's page is published by the skill, which passes the capabilities in its SKILL.md block. If you ever republish the old release artifact (step 6), for example to fix its page, pass `capabilities: {}`. On a republish the Artifact tool keeps the declaration already stored when `capabilities` is left out, and `{}` clears it; the release artifact must declare none, since `release/release.html` is a plain page with no script.
5. Merge, tag the merge commit `v<version>` and create a GitHub release with `plugin/dist/careeros.plugin` attached (`gh release create v<version> plugin/dist/careeros.plugin --target main`). The README and site link to `releases/latest/download/careeros.plugin`, so they follow each new release. Until the directory listing, people upload that file under Customize > Plugins > Add > Upload plugin.
6. The old release artifact (the `Release:` line in SKILL.md) is no longer needed for setup. Keep it as it is, shared and with its 0.1.2 files, so nobody's list shows a broken page, and never publish `careeros.html` to it.
7. Never open the release page's URL as your own CareerOS. Open your own copy by saying "open CareerOS" in a chat, like anyone else.

Four rules for every release:

- Every app change needs a new plugin version. The plugin's page pins the SHA-256 of the `app.js` and `app.css` it was built with (`integrity` attributes, written by `npm run build:artifact`), and the browser refuses to run any other files. Nothing outside the plugin can change what runs. The plugin ships the files the page pins, so a page and its files always come from the same build. `node plugin/check.mjs` fails if the page's hashes differ from `release/`, and `npm run e2e:release` checks that a changed `app.js` does not run.
- A release must not need capabilities beyond those the plugin of the same version passes.
- The runtime contract changes only in a release PR, after the release candidate passes in staging. `app/src/runtime/contract.json` is the only place its version lives (`{ "version": "<exact version>" }`). `npm run build:artifact` writes it into the contract block in SKILL.md, and the skill passes that exact `contract` on every publish of the page, first time and update, so each person's page stays on the version it was tested with. `node plugin/check.mjs` fails if the block and `contract.json` differ, so a feature PR that changes `contract.json` fails CI. To move to a new version: in the release PR, change `contract.json`, rebuild, run the release candidate in staging on that version (the tester steps above), and merge only when it passes. The contract tests in `app/src/runtime/artifact.test.ts` (one `contract: <capability>` block per capability, with the platform calls each relies on, typed in `app/src/runtime/platform.ts`) are the first check that the new version still has what the app uses.
- A release must never be rolled back to an older data format. Once a newer app has stored data in someone's CareerOS, an older `app.js` may not read it.

## Generated files in the repository

`npm run build:artifact` writes these files. Each one starts with a "Generated … Do not edit by hand" note. They are committed on purpose:

| File | Why it is committed |
|---|---|
| `release/release.html`, `release/app.js`, `release/app.css` | `plugin/check.mjs` checks the plugin page pins the SHA-256 of `app.js` and `app.css`, and `npm run e2e:release` tests them. `release/release.html` is the old release artifact's page (step 6) |
| `release/app.js.sha256` | `plugin/check.mjs` compares it with `app.js`, so a bundle that is out of date with the source fails the check |
| `plugin/careeros/app/careeros.html` | The plugin ships it. The skill publishes it as each person's own page. It pins the SHA-256 of `app.js` and `app.css` |
| `plugin/careeros/app/app.js`, `plugin/careeros/app/app.css` | The plugin ships them, and the skill publishes them beside the page. Identical to `release/` (`plugin/check.mjs` checks) |
| The capabilities block in `plugin/careeros/skills/careeros/SKILL.md` | The skill tells Claude which capabilities to declare |
| The contract block in `plugin/careeros/skills/careeros/SKILL.md` | The skill tells Claude which runtime contract version to pin on every publish. Written from `app/src/runtime/contract.json` |

Feature PRs never commit build output. Change `app/src` and leave these files as they are on `main`; only a release PR (`release/<issue>-<version>`, see "Publishing a release") rebuilds and commits them. CI builds the app on every branch, so every PR still proves it builds, then:

- On a branch other than `main` or `release/*`, it fails if the branch changes any of these files compared with `main` (for SKILL.md, only the capabilities and contract blocks; the rest of the skill is edited by hand). A block that `main` does not have yet may be added once by a feature PR, exactly as the build writes it from its source file; that is how #271 added the contract block. The message is "Generated files change only in a release PR. See docs/RELEASING.md." The check is `app/scripts/check-generated.mjs`. If you ran `npm run build:artifact` locally, undo its output before you commit: `git checkout origin/main -- release plugin/careeros/app plugin/careeros/skills/careeros/SKILL.md` (this also undoes hand edits to SKILL.md, so redo those).
- On a `release/*` branch, it fails if the committed pages, styles or skill block differ from what it builds.

Between releases the committed files are the last released build, so `npm run e2e:release` on a feature branch tests that build, not the branch's source. `.gitattributes` marks these files as generated, so PR diffs collapse them. `app/out/` and `app/test-results/` are build scratch and are ignored.

## Bundle size budget

`app/size-budget.json` sets a byte limit for `app.js` and `app.css`. CI runs `npm run size` in `app` right after the build, on every branch: it prints each file's raw and gzip size and fails if either is over its limit. A file with no limit fails too. If a change makes the bundle too big, load the new code only when it is needed. If the growth is worth it, raise the limit in `app/size-budget.json` in the same PR and say why in the PR description. Never raise it without a reason.

The document libraries are part of `app.js`, not separate files, so a release still has only `app.js` and `app.css` to pin and publish. They run only when first used, and the pdf.js worker is carried as a string that becomes a Web Worker (see "Builds and outputs" in [ARCHITECTURE.md](ARCHITECTURE.md), #314).
