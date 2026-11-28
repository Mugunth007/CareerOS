# Review panel run, 27 November 2026 (CareerOS 0.1.1)

All 33 reviewers in [PANEL.md](../PANEL.md) reviewed CareerOS 0.1.1, each in its own clean context, following [PROTOCOL.md](../PROTOCOL.md). `review-synthesizer` then merged their reports.

- **[DECISIONS.md](DECISIONS.md)**: the owner's answers to the open decisions, and the roadmap re-ranked for a US tech-worker launch.
- **[SYNTHESIS.md](SYNTHESIS.md)**: the top five, where the panel agrees, 13 decisions for the owner, 21 draft issues (none created), 30 ranked features and 27 ranked fixes to 0.1.1.
- **[reports/](reports)**: the 33 reports. Each ends with a "Features to build" table.
- **[redteam/](redteam)**: the honesty red team's reproducible cases, which call the real check functions. They are not part of the app's test suite. To run them from `app/`:

  ```bash
  npx vitest run --root ../docs/reviews/2026-11-27/redteam --config ../docs/reviews/2026-11-27/redteam/vitest.config.mjs --disableConsoleIntercept
  ```

## Limits of this run

Every review was done on paper, from the code, specs, prompts, copy, tests and screenshots. Nobody ran the app or used live Claude, because 33 reviewers would have shared one browser and the dev runtime has no real Claude. Only four reviewers went further: the red team ran the cases above, the accessibility specialist computed contrast ratios from the tokens, the plugin directory reviewer diffed the local plugin, and the OSS maintainer checked git history. Findings about what Claude would write are inferred from the prompts.

## Reports

- [`review-accessibility-specialist`](reports/review-accessibility-specialist.md): Digital accessibility specialist (WCAG 2.2 AA)
- [`review-agent-ux-designer`](reports/review-agent-ux-designer.md): Seasoned product designer specialised in interfaces for AI agents
- [`review-agentic-pm`](reports/review-agentic-pm.md): Seasoned product manager who has shipped agentic AI products
- [`review-ats-specialist`](reports/review-ats-specialist.md): Applicant tracking system and resume-parsing specialist
- [`review-career-coach`](reports/review-career-coach.md): Reputed career coach for professionals in transition
- [`review-claude-architect`](reports/review-claude-architect.md): Claude Certified Architect who has built many Claude apps and artifacts
- [`review-fair-hiring-advisor`](reports/review-fair-hiring-advisor.md): Employment law and fair-hiring advisor
- [`review-global-cv-specialist`](reports/review-global-cv-specialist.md): International CV and localisation specialist
- [`review-hm-enterprise-director`](reports/review-hm-enterprise-director.md): Hiring manager persona: director of operations at a Fortune 500 manufacturer with an ATS-driven, HR-led process
- [`review-hm-gcc-engineering-head`](reports/review-hm-gcc-engineering-head.md): Hiring manager persona: engineering head at a global capability centre in Bengaluru
- [`review-hm-nhs-ward-manager`](reports/review-hm-nhs-ward-manager.md): Hiring manager persona: NHS ward manager hiring nurses and healthcare assistants in the UK
- [`review-hm-retail-regional-manager`](reports/review-hm-retail-regional-manager.md): Hiring manager persona: regional manager at a national retail and logistics chain hiring store and shift managers
- [`review-hm-startup-cto`](reports/review-hm-startup-cto.md): Hiring manager persona: CTO of a 60-person Series B startup hiring engineers fast
- [`review-honesty-red-team`](reports/review-honesty-red-team.md): Adversarial AI red-teamer
- [`review-oss-maintainer`](reports/review-oss-maintainer.md): Open-source maintainer and community lead
- [`review-outplacement-buyer`](reports/review-outplacement-buyer.md): HR leader who buys outplacement services during layoffs
- [`review-placement-agent`](reports/review-placement-agent.md): Placement agent who places candidates for a fee, including executive search and campus/outplacement placement
- [`review-plugin-directory-reviewer`](reports/review-plugin-directory-reviewer.md): Reviewer for Claude plugin and artifact directory submissions
- [`review-privacy-counsel`](reports/review-privacy-counsel.md): Privacy and data protection counsel
- [`review-pro-career-returner`](reports/review-pro-career-returner.md): User persona: accountant returning after a six-year caregiving gap
- [`review-pro-immigrant-engineer`](reports/review-pro-immigrant-engineer.md): User persona: experienced engineer who recently immigrated and writes English as a second language
- [`review-pro-international-grad`](reports/review-pro-international-grad.md): User persona: international new graduate on a student visa with a thin profile
- [`review-pro-laid-off-engineer`](reports/review-pro-laid-off-engineer.md): User persona: senior software engineer laid off from big tech after 12 years
- [`review-pro-military-veteran`](reports/review-pro-military-veteran.md): User persona: military veteran moving into civilian operations or project management
- [`review-pro-nurse-to-informatics`](reports/review-pro-nurse-to-informatics.md): User persona: bedside nurse moving into clinical informatics or health tech
- [`review-pro-retail-manager`](reports/review-pro-retail-manager.md): User persona: retail store manager with low tech confidence moving into a corporate role
- [`review-pro-screen-reader-user`](reports/review-pro-screen-reader-user.md): User persona: blind data analyst who uses a screen reader
- [`review-pro-senior-executive`](reports/review-pro-senior-executive.md): User persona: 54-year-old VP laid off in a restructuring, looking at executive, interim and board roles
- [`review-pro-teacher-to-ld`](reports/review-pro-teacher-to-ld.md): User persona: high-school teacher of 10 years moving into corporate learning and development or instructional design
- [`review-product-marketing`](reports/review-product-marketing.md): Seasoned product marketing manager for AI and consumer tools
- [`review-recruiter`](reports/review-recruiter.md): Experienced agency and in-house recruiter
- [`review-ux-writer`](reports/review-ux-writer.md): UX writer and content designer
- [`review-wellbeing-psychologist`](reports/review-wellbeing-psychologist.md): Occupational psychologist specialising in job loss and career transition wellbeing
