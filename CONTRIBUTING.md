# Contributing to CareerOS

Thanks for helping. CareerOS is a private job-search app that runs inside Claude, and its main promise is honesty: code, not Claude, decides what may appear on a resume. Changes are judged first on whether they keep that promise.

## Find or open an issue

All work is tracked in [GitHub Issues](https://github.com/kmanicka/CareerOS/issues).

- Before you start, find the issue for the work, or open one. Small, self-contained issues are labelled [`good first issue`](https://github.com/kmanicka/CareerOS/labels/good%20first%20issue).
- Labels: `bug`, `enhancement`, `accessibility`, `documentation`, `tech-debt`, `honesty` (the fact checks), `roadmap` (planned features), `from-review` (deferred from a review), and `P0` to `P3` for priority.
- If you find something out of scope while you work, open a new issue for it instead of fixing it in the same pull request.

## Set up

You need Node 25 or later (see `.nvmrc`). The PDF reader's tests need it.

```bash
cd app
npm ci
npm run dev
```

`npm run dev` runs the app in your browser with a local stand-in for Claude and sample data. Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before changing the app: it has the layers, the feature folder layout and where things go.

## Check your change

From `app/`:

| Command | What it checks |
|---|---|
| `npm test` | Unit and screen tests (Vitest) |
| `npm run typecheck` | TypeScript |
| `npm run lint` | Lint, import boundaries, raw colours, inline copy, unused code |
| `npm run format:check` | Prettier (`npm run format` fixes it) |
| `npm run e2e` | Browser tests (Playwright) |
| `npm run build:artifact` | Rebuilds `release/` and the plugin's app files (commit them only in a release PR) |
| `node ../plugin/check.mjs` | The plugin folder |
| `npm run eval` | Owner only: every Claude task on fictional fixtures against the real API, compared with a baseline (needs `ANTHROPIC_API_KEY`; see [docs/specs/eval.md](docs/specs/eval.md)) |

Never commit what `npm run build:artifact` writes (`release/`, `plugin/careeros/app/` and the capabilities block in the plugin's SKILL.md). Only a release PR, on a `release/<issue>-<version>` branch, commits build output, and CI fails any other branch that changes it (see [docs/RELEASING.md](docs/RELEASING.md)). A change to a feature's behaviour updates its spec in `docs/specs/` in the same pull request.

## Open a pull request

1. Branch from `main` and put the issue number in the branch name, for example `fix/42-pdf-font`.
2. In the pull request description, write `Closes #42` so merging closes the issue, and say how you tested it.
3. Checks run on every pull request (GitHub Actions; CircleCI on this repository's own branches).
4. The maintainer reviews and merges. Please keep pull requests to one issue.

## Writing style

User-facing copy lives in each feature's `copy.ts`, in plain words: short sentences, no jargon, and errors that say what to do next. Never let copy claim more than the code does.

## Conduct and security

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md). Report security problems privately, as [SECURITY.md](SECURITY.md) explains, never in a public issue.
