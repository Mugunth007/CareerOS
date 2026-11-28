# Eval baselines

This folder holds one saved eval run per model, as `<model>/baseline.json`, for `npm run eval` to compare against.

It is empty on purpose. A baseline must come from a real run against the Claude API, so the owner makes it:

```sh
cd app
ANTHROPIC_API_KEY=... npm run eval -- --model claude-opus-5-5 --update-baseline
```

Read `eval/results/<model>/report.txt` first, and save a baseline only from a run you are happy with. Commit the new
`<model>/baseline.json`: it holds only the fictional fixtures' answers and what the checks made of them.
See `docs/specs/eval.md`.
