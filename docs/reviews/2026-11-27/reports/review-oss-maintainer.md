# Open-source maintainer (Diego Ramos): review of CareerOS 0.1.1

## Verdict
Repo hygiene is better than most pre-launch projects: MIT licence, my-trial/ git-ignored and never in history, CI that checks the committed bundle, honest docs, and a docs index that says what is kept current. But it is not ready for a first outside contributor: there is no CONTRIBUTING, SECURITY or Code of Conduct, issue-template labels do not exist in the documented label set, the first-PR path is only a README code block, and the project has a bus factor of one with a manual, owner-only release. I would recommend going public after a short checklist (below), not today.

## What works
- Clean privacy posture in history. `my-trial/` is in `.gitignore` line 1; `git check-ignore my-trial` confirms; `git ls-files my-trial` is empty and `git log --all -- my-trial` is empty. I did not read its contents, as instructed. Fixtures use fictional "Jordan Rivera" at example.com.
- `plugin/check.mjs:132` fails the build if a shipped file contains "my-trial" or the owner's email. A guard that most projects never write.
- `docs/README.md` is a docs map with a "Kept up to date?" column; `docs/RELEASING.md` explains why generated files are committed and that CI rebuilds and diffs them (`.circleci/config.yml`). `.gitattributes` collapses generated diffs.
- Issue and PR hygiene: 13 open issues with labels, `from-review` backlog, `owner-action` items (#3, #4, #5), PR template with "Closes #", feedback and bug forms that warn "This issue is public. Please don't paste private career details."
- CI is pinned and explained (Node 25 reason in a comment), with cache, typecheck, lint, format, build-reproducibility and impact-based test selection.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker (for going public) | Community files | No CONTRIBUTING.md, SECURITY.md or CODE_OF_CONDUCT.md. The contribution rules (issue first, branch name `fix/42-...`, `Closes #42`, "merge only when the owner approves", out-of-scope becomes a new issue) live only in CLAUDE.md, which a human contributor will not look for. | `ls` of repo root; CLAUDE.md "Track work in GitHub Issues" | Add a short CONTRIBUTING.md (setup, tests, branch/PR rules, "update the spec in the same PR", run `build:artifact` and commit output). Add SECURITY.md with a private reporting route, important because the app handles resumes and runs with Claude capabilities. Adopt Contributor Covenant. |
| 2 | Major | Templates and labels | Issue templates apply labels `problem` and `idea`, but the documented label set is `bug`, `enhancement`, etc. GitHub will not apply a missing label, so new reports arrive unlabelled. `blank_issues_enabled: true` with no contact links. | `.github/ISSUE_TEMPLATE/bug.yml:3`, `feedback.yml:3`, `config.yml`; CLAUDE.md "Labels" | Change to `bug` and `enhancement` (or create the labels). Add contact_links for security reports and questions. Add `good first issue` and `help wanted` labels and tag 3 to 5 small issues. |
| 3 | Major | First-PR path | The backlog is 5 umbrella issues from review (#8 to #14) each bundling many items. A newcomer cannot claim a one-afternoon task. Also contributor gating: build and e2e need Node 25 (CI comment) but README says only `npm install`; no `.nvmrc` or `engines` mentioned. | `gh issue list`; `.circleci/config.yml` lines 4-8; README "For developers" | Split umbrellas into small issues, label them. Add `.nvmrc`/`engines` and state Node 25+ in README. Say which tests need network (`e2e:release`). |
| 4 | Major | CI for forks | CI is CircleCI only. Fork PRs on CircleCI need the project set to build forked PRs, and secrets-free settings; contributors cannot see results without a CircleCI login. The impact-test mechanism depends on `.circleci/impact-*.json` which is git-ignored local data and state. Assumption: I did not run it. | `.circleci/config.yml`, `.gitignore` last lines, `.circleci/test-suites.yml` | Enable fork-PR builds without secrets, or add a GitHub Actions job running typecheck, lint and unit tests. Document how contributors reproduce CI locally. |
| 5 | Major | Sustainability | Bus factor of one. All 130 commits are the owner's (two identities). Release requires the owner's Claude account: publishing the release artifact, sharing it, and its URL is hard-coded in the skill. If the owner is away, nobody can ship, and every installed user's updates depend on that one artifact. RELEASING.md assumes "the maintainer's account". | `docs/RELEASING.md` steps 4-6; `plugin/careeros/skills/careeros/SKILL.md:20`; `git log` authors | Write a "if the maintainer is away" section (what keeps working, what stops). Name a second maintainer or document a fork-and-republish path. Add a CODEOWNERS and a stated response-time expectation. |
| 6 | Major | Public readiness | The commit history exposes the owner's personal gmail address in 113 commits (the other 17 use the noreply address), and `plugin.json` author name. Not a secret, but permanent once public. Also AI co-author trailers in 113 commits; fine, but be aware it is visible. | `git log --format='%ae'`; `plugin/careeros/.claude-plugin/plugin.json:5` | Decide before #5: accept it, or rewrite history with `.mailmap` (cosmetic only) or a fresh squashed public repo. A rewrite is much cheaper now than after forks exist. |
| 7 | Major | Public readiness | Install section is not launch-ready: HTML comment "install steps: confirm before launch" in README; #3 (share release artifact) and #4 (second-account proof) are open; `docs/proofs/RESULTS.md` shows most cells "not run" for second accounts and Cowork publishing. Going public before these means the first user may hit a broken install. | README line "install steps: confirm before launch"; `docs/proofs/RESULTS.md` decision table; issues #3, #4 | Make #3 and #4 hard prerequisites of #5. Remove the comment once confirmed. |
| 8 | Minor | Public readiness | Housekeeping: `docs/history/2026-11-26-careeros-core.md:463` names the privacy-check grep including "ebay" (an employer name of the owner). `.superpowers/` exists locally and is ignored (good) but is referenced in a doc path (`docs/superpowers/`) that does not exist. `docs/marketing/` drafts will be public. | that file, line 463; `.gitignore` | Remove the employer name from history docs; review marketing drafts before publication; fix stale paths. |
| 9 | Minor | Docs | No CHANGELOG. Releases are 0.1.0 and 0.1.1 with no release notes file or GitHub Releases mentioned; users on the plugin cannot see what "update CareerOS" changes. | repo root; RELEASING.md | Add CHANGELOG.md, create GitHub Releases from tags. |
| 10 | Minor | Dependencies and supply chain | Runtime loads pdf.js, mammoth, docx, pdf-lib from pinned jsDelivr URLs (README). Pinned but no SRI mentioned; a CDN compromise would run code beside resume data. Assumption: SRI not present, I did not check source. | README "Privacy" and "For developers" | State this in SECURITY.md, consider SRI hashes or bundling. |
| 11 | Idea | Governance | "Merge only when the owner approves" is fine for now but say so publicly, plus how decisions on the three promises are made (a promise-changing PR needs an issue first). | CLAUDE.md | Put into CONTRIBUTING.md. A "promises are not negotiable" note helps reviewers decline scoring or telemetry PRs. |

## Missing for someone like me
1. CONTRIBUTING.md, SECURITY.md, CODE_OF_CONDUCT.md.
2. Good first issues and small, claimable tickets.
3. A "maintainer is away" plan and a second person able to release.
4. Contributor-visible CI (or a clear local equivalent) and stated Node version.
5. CHANGELOG and GitHub Releases.
6. A pre-public checklist in #5 (the issue is one line in the list; I only saw its title).

## What must happen before going public (checklist)
1. Finish #3 and #4; confirm install steps and remove the README comment.
2. Decide on history: keep (owner gmail visible) or publish a clean history.
3. Add CONTRIBUTING, SECURITY, Code of Conduct; fix template labels; add good-first-issue labels.
4. Run a secrets scan over full history (e.g. gitleaks) and `git grep` for the owner's name and employer; my greps found only LICENSE, plugin.json author, the history docs and the email in commits. I found no keys or .env files in tracked file names.
5. Confirm `my-trial/` stays ignored (it is, and was never committed) and consider adding a pre-commit guard.
6. Review `docs/marketing/` drafts and docs/history for private references.
7. Turn on branch protection, private vulnerability reporting, and fork-PR CI.

## What would stop a first contributor
Not knowing the rules (they sit in CLAUDE.md), Node 25 requirement not in the README, no small labelled issues, unlabelled issue intake, and CI they cannot see.

## Questions for the owner
1. Keep the current history (with your personal email in 113 commits) or publish clean?
2. Who can release if you are away, and will you name a co-maintainer before launch?
3. Should fork PRs be accepted on CircleCI, or do you move contributor-facing checks to GitHub Actions?

## How I reviewed
From repo files only: PROTOCOL.md, README, CLAUDE.md, docs/README and RELEASING, `.github/`, `.circleci/config.yml`, LICENSE, `.gitignore`, `plugin/check.mjs`, RESULTS.md, git log and git grep, and `gh issue list`. As instructed, I did not use the browser, start the dev server, or run npm install, test, e2e or build. I did not read my-trial/; I only confirmed it is git-ignored and absent from history. I did not run CI. Anything about fork behaviour and SRI is an assumption.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority | Rough effort | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | CONTRIBUTING, SECURITY, Code of Conduct, good-first-issue labelling (project) | Contribution rules only in CLAUDE.md; no security route for an app handling resumes | Contributors, maintainer | Now | S | Yes |
| 2 | Public-readiness gate: history scan and release prerequisites (relates to #5, #3, #4) | Email in 113 commits; install untested on second accounts (RESULTS.md) | Owner | Now | S | Yes |
| 3 | Contributor-visible CI (GitHub Actions or fork-enabled CircleCI) plus `.nvmrc` | Node 25 requirement and CircleCI-only checks block forks | Contributors | Now | S | Yes |
| 4 | Second maintainer and documented release/continuity plan (project) | All releases rest on one Claude account (RELEASING.md) | Users, maintainer | Next | M | Yes (no server) |
| 5 | Mock interview (open issue #7) | In "Not yet"; strong need for career-transition users; priority Next is right, after launch | Laid-off professionals | Next | L | Yes if all feedback stays in the user's account |
| 6 | LinkedIn write-back (open issue #6) | In "Not yet"; copy-paste today. Risky against LinkedIn terms the README already cites, so keep Later | Job seekers | Later | L | Strained: terms and honesty gate |
| 7 | Reject undo, Unicode PDF font, own-profile check (open issue #8) | Deferred from review; Unicode PDF font matters for non-English names | International users | Next | M | Yes |
| 8 | Changelog and in-app "what changed" on update | Updates are silent to users; no CHANGELOG | Users, maintainers | Next | S | Yes |
| 9 | Cover letters (README "Not yet") | Common ask, but needs the same fact-check gate; no issue exists, open one before building | Job seekers | Later | M | Yes if code-checked like resumes |
| 10 | Bundle or SRI-pin CDN libraries (open issue #11 area, assumption) | Runtime code from jsDelivr sits beside resume data | Privacy-conscious users | Next | M | Strengthens promise 3 |
