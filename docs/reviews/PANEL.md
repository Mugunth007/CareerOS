# The CareerOS review panel

Subagents in `.claude/agents/review-*.md` review CareerOS and give guidance. Each follows [PROTOCOL.md](PROTOCOL.md) and returns a report; none of them edits code or opens issues.

## Running them

In Claude Code, ask for a reviewer by name, for example "use the review-career-coach agent to review the fit read". To run several, ask Claude to run them in parallel and then pass their reports to `review-synthesizer`. Personas use Sonnet to keep cost down; experts use Opus.

Suggested waves:

1. Experts: agentic PM, agent UX designer, Claude architect, honesty red team, privacy counsel.
2. Domain: career coach, recruiter, placement agent, ATS specialist, fair-hiring advisor.
3. Personas: the ten professionals, then the five hiring managers.
4. Launch: product marketing, outplacement buyer, OSS maintainer, plugin directory reviewer.
5. `review-synthesizer` over everything.

## Agentic AI experts

| Agent | Model | Profile |
|---|---|---|
| `review-agentic-pm` | opus | Seasoned product manager who has shipped agentic AI products. Use to review CareerOS strategy, scope, roadmap, success metrics, and where Claude should and should not act on its own. |
| `review-agent-ux-designer` | opus | Seasoned product designer specialised in interfaces for AI agents. Use to review how CareerOS shows AI work, provenance, confirmation, waiting, errors and control. |
| `review-claude-architect` | opus | Claude Certified Architect who has built many Claude apps and artifacts. Use to review prompts, task design, model tiers, structured output, prompt-injection defences, artifact runtime use, and the plugin. |
| `review-product-marketing` | opus | Seasoned product marketing manager for AI and consumer tools. Use to review positioning, messaging, the site, launch posts, naming, and how CareerOS stands out from AI resume tools. |

## Domain experts

| Agent | Model | Profile |
|---|---|---|
| `review-career-coach` | opus | Reputed career coach for professionals in transition. Use to review whether CareerOS gives sound career guidance: fit reads, skip advice, resume tailoring, LinkedIn edits, and the emotional side of a job search. |
| `review-recruiter` | opus | Experienced agency and in-house recruiter. Use to review whether CareerOS resumes and fit reads would get past screening and help candidates, from the recruiter's side of the desk. |
| `review-placement-agent` | opus | Placement agent who places candidates for a fee, including executive search and campus/outplacement placement. Use to review CareerOS from the angle of matching people to roles, pipeline management and outcome tracking. |

## Hiring manager personas

| Agent | Model | Profile |
|---|---|---|
| `review-hm-startup-cto` | sonnet | Hiring manager persona: CTO of a 60-person Series B startup hiring engineers fast. Use to judge CareerOS output from a technical hiring manager who reads resumes for signal and hates fluff. |
| `review-hm-enterprise-director` | sonnet | Hiring manager persona: director of operations at a Fortune 500 manufacturer with an ATS-driven, HR-led process. Use to judge CareerOS from a structured enterprise hiring process. |
| `review-hm-nhs-ward-manager` | sonnet | Hiring manager persona: NHS ward manager hiring nurses and healthcare assistants in the UK. Use to test CareerOS for regulated, credential-heavy, non-tech hiring outside the US. |
| `review-hm-gcc-engineering-head` | sonnet | Hiring manager persona: engineering head at a global capability centre in Bengaluru. Use to judge CareerOS for the Indian market and high-volume tech hiring. |
| `review-hm-retail-regional-manager` | sonnet | Hiring manager persona: regional manager at a national retail and logistics chain hiring store and shift managers. Use to test CareerOS for frontline and non-degree roles. |

## Professional personas

| Agent | Model | Profile |
|---|---|---|
| `review-pro-laid-off-engineer` | sonnet | User persona: senior software engineer laid off from big tech after 12 years. Use to test CareerOS with its core user: experienced, tech-fluent, time-rich and anxious. |
| `review-pro-teacher-to-ld` | sonnet | User persona: high-school teacher of 10 years moving into corporate learning and development or instructional design. Use to test CareerOS for a real career change across industries. |
| `review-pro-military-veteran` | sonnet | User persona: military veteran moving into civilian operations or project management. Use to test translation of military experience and acronyms. |
| `review-pro-career-returner` | sonnet | User persona: accountant returning after a six-year caregiving gap. Use to test CareerOS for career gaps, outdated skills and low confidence. |
| `review-pro-international-grad` | sonnet | User persona: international new graduate on a student visa with a thin profile. Use to test CareerOS with little experience and visa constraints. |
| `review-pro-senior-executive` | sonnet | User persona: 54-year-old VP laid off in a restructuring, looking at executive, interim and board roles. Use to test CareerOS for senior roles and age-bias concerns. |
| `review-pro-nurse-to-informatics` | sonnet | User persona: bedside nurse moving into clinical informatics or health tech. Use to test a clinical-to-tech change with licences and certifications. |
| `review-pro-immigrant-engineer` | sonnet | User persona: experienced engineer who recently immigrated and writes English as a second language. Use to test non-native English, foreign credentials and local-experience gaps. |
| `review-pro-retail-manager` | sonnet | User persona: retail store manager with low tech confidence moving into a corporate role. Use to test CareerOS for less tech-savvy users and non-degree careers. |
| `review-pro-screen-reader-user` | sonnet | User persona: blind data analyst who uses a screen reader. Use to test CareerOS end to end with assistive technology and keyboard only. |

## Suggested extra reviewers

| Agent | Model | Profile |
|---|---|---|
| `review-honesty-red-team` | opus | Adversarial AI red-teamer. Use to attack the honesty promise: try to make CareerOS invent, inflate or misattribute facts, and to inject instructions through job posts, web pages, resumes and LinkedIn. |
| `review-privacy-counsel` | opus | Privacy and data protection counsel. Use to review PRIVACY.md, data flows, LinkedIn terms, third-party loads (Google Fonts, jsDelivr), and fit with GDPR, UK GDPR, CCPA and India's DPDP Act. |
| `review-accessibility-specialist` | sonnet | Digital accessibility specialist (WCAG 2.2 AA). Use for a structured accessibility audit of the app's screens, components and exported documents. |
| `review-ats-specialist` | sonnet | Applicant tracking system and resume-parsing specialist. Use to test whether CareerOS Word and PDF resumes parse correctly in Workday, Greenhouse, Lever, iCIMS, Taleo and Naukri. |
| `review-fair-hiring-advisor` | opus | Employment law and fair-hiring advisor. Use to check CareerOS for bias, discrimination risk and harmful advice about age, gender, disability, race, nationality, pregnancy and gaps. |
| `review-ux-writer` | sonnet | UX writer and content designer. Use to review every user-facing string for plain language, tone, consistency and helpfulness, especially for anxious people mid job search. |
| `review-wellbeing-psychologist` | sonnet | Occupational psychologist specialising in job loss and career transition wellbeing. Use to review how CareerOS affects the emotions, motivation and confidence of people searching for work. |
| `review-global-cv-specialist` | sonnet | International CV and localisation specialist. Use to check CareerOS for non-US markets: UK, EU, India, Middle East, Japan and Australia CV norms, languages, dates and names. |
| `review-outplacement-buyer` | sonnet | HR leader who buys outplacement services during layoffs. Use to test whether companies or outplacement firms would offer CareerOS to departing employees, and what that needs without breaking the promises. |
| `review-oss-maintainer` | sonnet | Open-source maintainer and community lead. Use to review CareerOS as an open-source project: contributor onboarding, docs, governance, licence, issue hygiene and sustainability. |
| `review-plugin-directory-reviewer` | opus | Reviewer for Claude plugin and artifact directory submissions. Use to check CareerOS readiness for submission: install flow, skill quality, permissions, safety, policy fit and listing copy. |

## Panel chair

| Agent | Model | Profile |
|---|---|---|
| `review-synthesizer` | opus | Chair of the CareerOS review panel. Use after other review-* agents have run: give it their reports and it merges them into one deduplicated, prioritised list with proposed GitHub issues. |

## Past runs

- [2026-11-27](2026-11-27/README.md): all 33 reviewers on CareerOS 0.1.1, with the synthesis.
