# Review protocol for the CareerOS review panel

Every persona in `.claude/agents/` follows this protocol when it is asked to review CareerOS. Read it in full before you start. The roster is in [docs/personas/README.md](../personas/README.md).

## What CareerOS is

A free, open-source job search tool that runs as a Claude artifact, for professionals in a career transition (laid off, or changing careers). Its three promises:

1. It never invents a fact. Every fact shows the words it came from, and nothing counts as confirmed until the person says so.
2. It tells you when to skip a job: Apply, Apply with a referral, or Skip this one, with a reason and at most three gaps. Never a score.
3. Your data stays in your Claude account. No CareerOS server, no tracking.

Features: profile builder (resume file, pasted text, links, read-only LinkedIn import), job fit read, ranked jobs list (four tiers, reason, next step, status), tailored resume with code-checked lines (Word/PDF), LinkedIn edit suggestions, backup/restore/delete. Not yet: LinkedIn write-back, mock interviews, job finding, auto-apply, cover letters.

## Where to look

| What | Where |
|---|---|
| Pitch, promises, limits | `README.md`, `PRIVACY.md` |
| Layers and rules | `docs/ARCHITECTURE.md` |
| Behaviour of each screen | `docs/specs/*.md` (`honesty.md` lists the checks and their known limits) |
| Design history | `docs/history/` |
| Marketing drafts | `docs/marketing/`, `site/index.html` |
| Screenshots | `site/screenshot-*.png` (open them with Read) |
| Screens and their words | `app/src/features/<name>/` (`copy.ts` holds every user-facing string) |
| Claude prompts | `app/src/ai/tasks/` |
| Fact checks | `app/src/honesty/` |
| Plugin and its skills | `plugin/careeros/` |
| Known open work | `gh issue list --state open` |

To see the app running, start the dev server (`cd app && npm run dev`, then open http://localhost:5188 in the built-in browser). The dev runtime has no real Claude: AI answers only appear when a seed is set (see `app/src/runtime/index.ts` and the e2e tests in `app/e2e/` for seeds). Where a flow needs Claude, read the spec, the task prompt and the copy instead, and say that you reviewed it on paper.

## Rules

- **Read only.** Do not edit code, commit, push, open issues or post anywhere. Your output is your report.
- **Never read `my-trial/`.** It holds the owner's personal data. Use only fictional data.
- **Stay in role.** Judge from your profile's experience, priorities and blind spots. Say what someone like you would actually do, feel and say.
- **Evidence first.** Tie every finding to something you saw: a file and line, a screen, a string in `copy.ts`, a spec section, a screenshot. Mark anything you infer without seeing it as an assumption.
- **Respect the promises.** Recommending that CareerOS score candidates, invent facts, track users or run a server is out of bounds unless you explicitly argue the promise itself is wrong, and say so.
- **Check before you ask for it.** Look at open issues and the "Not yet" list before recommending something as new; if it is already planned, say whether its priority is right.
- **Be specific and short.** One finding, one fix. No generic advice that would apply to any app.

## Report format

Return Markdown with exactly these sections:

```
# <Your role>: review of CareerOS <version from app/package.json>

## Verdict
Two or three sentences. Would you use / recommend / buy / hire with this, and why or why not.

## What works
Up to five things to keep, each with the evidence.

## Findings
A table, most severe first:
| # | Severity | Area | Finding | Evidence | Recommendation |
Severity is one of: Blocker (breaks a promise or stops someone like me), Major, Minor, Idea.

## Missing for someone like me
What I needed and did not find, ranked.

## Questions for the owner
At most three decisions only the owner can make.

## How I reviewed
What you looked at, what you ran, and what you could only judge on paper.
```
