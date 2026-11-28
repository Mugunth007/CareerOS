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

1. Raise `version` in `app/package.json` and in `plugin/careeros/.claude-plugin/plugin.json` together.
2. In `app`, run `npm run build:artifact`. It writes `release/app.js`, `release/app.css`, `release/app.js.sha256` and `release/release.html`, and writes the personal page, `app.js` and `app.css` to `plugin/careeros/app/`.
3. Check it locally: `npm run preview:release` serves the release at http://localhost:5199, and `npm run e2e:release` tests it (no network needed; CI runs it too).
4. Run `node plugin/check.mjs` from the repo root, then `npm run package:plugin` in `app`. It writes `plugin/dist/careeros.plugin`. A release publishes no artifact of its own: each person's page is published by the skill, which passes the capabilities in its SKILL.md block. If you ever republish the old release artifact (step 6), for example to fix its page, pass `capabilities: {}`. On a republish the Artifact tool keeps the declaration already stored when `capabilities` is left out, and `{}` clears it; the release artifact must declare none, since `release/release.html` is a plain page with no script.
5. Merge, tag the merge commit `v<version>` and create a GitHub release with `plugin/dist/careeros.plugin` attached (`gh release create v<version> plugin/dist/careeros.plugin --target main`). The README and site link to `releases/latest/download/careeros.plugin`, so they follow each new release. Until the directory listing, people upload that file under Customize > Plugins > Add > Upload plugin.
6. The old release artifact (the `Release:` line in SKILL.md) is no longer needed for setup. Keep it as it is, shared and with its 0.1.2 files, so nobody's list shows a broken page, and never publish `careeros.html` to it.
7. Never open the release page's URL as your own CareerOS. Open your own copy by saying "open CareerOS" in a chat, like anyone else.

Three rules for every release:

- Every app change needs a new plugin version. The plugin's page pins the SHA-256 of the `app.js` and `app.css` it was built with (`integrity` attributes, written by `npm run build:artifact`), and the browser refuses to run any other files. Nothing outside the plugin can change what runs. The plugin ships the files the page pins, so a page and its files always come from the same build. `node plugin/check.mjs` fails if the page's hashes differ from `release/`, and `npm run e2e:release` checks that a changed `app.js` does not run.
- A release must not need capabilities beyond those the plugin of the same version passes.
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

After any change in `app/src`, run `npm run build:artifact` and commit its output with the change. CI rebuilds and fails if the committed pages, styles or skill block differ from what it builds. `.gitattributes` marks these files as generated, so PR diffs collapse them. `app/out/` and `app/test-results/` are build scratch and are ignored.
