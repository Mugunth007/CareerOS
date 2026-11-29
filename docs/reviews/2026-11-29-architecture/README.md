# Architecture review, 29 November 2026 (the 2.x blueprint)

Ten personas reviewed the [architecture blueprint](../../architecture/blueprint.md) (#261) and the [discovery answers](../../architecture/discovery.md) it rests on, each as its own subagent, following [PROTOCOL.md](../PROTOCOL.md). They checked the documents against the code on main at `3f28363`. Four of them are new technical personas, added in `.claude/agents/engineering/` for this review (#263).

- **[SYNTHESIS.md](SYNTHESIS.md)**: the verdicts, the top five, shipped-code bugs, conflicts for the owner, claims in the blueprint the panel found untrue, and 16 draft issues. Merged by `panel-chair`.
- **[reports/](reports)**: the ten reports.

## Limits of this run

- It was a document and code review. No one started the dev server or used a real Claude, a real screen reader or a phone.
- The honesty red team ran 12 of its 15 cases against the real check functions with fictional data; 3 were judged on paper because the chat loop doesn't exist yet.
- The LLM eval engineer ran the honesty and eval unit tests (398 passed, 6 expected failures), not `npm run eval`.
- Bundle composition figures are estimated from package sizes, not from a bundle analysis.

## Reports

- [`claude-architect`](reports/claude-architect.md): Wen Zhao, Claude runtimes and prompts
- [`honesty-red-team`](reports/honesty-red-team.md): Noor Haddad, LLM red-teaming
- [`data-reliability-engineer`](reports/data-reliability-engineer.md): Hannah Lindgren, storage, sync and migrations (new)
- [`security-engineer`](reports/security-engineer.md): Rafael Ortiz, application security (new)
- [`privacy-counsel`](reports/privacy-counsel.md): Ines Duarte, privacy law
- [`llm-eval-engineer`](reports/llm-eval-engineer.md): Dr. Amara Nwankwo, evals and quality gates (new)
- [`plugin-directory-reviewer`](reports/plugin-directory-reviewer.md): Sam Okoye, directory submissions
- [`startup-cto`](reports/startup-cto.md): Dana Kowalski, pragmatism and build order
- [`frontend-performance-engineer`](reports/frontend-performance-engineer.md): Kenji Watanabe, bundle and first load (new)
- [`accessibility-specialist`](reports/accessibility-specialist.md): Kiran Shah, WCAG 2.2 AA
