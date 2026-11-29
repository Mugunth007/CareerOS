# CareerOS architecture blueprint

Status: proposed, for the owner's review (issue #261). It is a target design, and nothing here is built yet unless it says *built*. Where this doc and the PRD disagree, the PRD wins until the owner accepts a change.

The blueprint covers CareerOS 2.0a, 2.0b and 2.1, and the seams that later phases build on. The reasons behind each choice are in the [architecture discovery](discovery.md) (issue #259). This doc points to the section numbers there rather than repeat them.

Sources:
- [PRD 2.1](../prd/v2.1.md)
- the design system ([SYSTEM.md](../design/SYSTEM.md)), the components ([COMPONENTS.md](../design/COMPONENTS.md)) and the specs in [docs/specs/](../specs/)
- the [architecture discovery](discovery.md) answers A1 to A10
- [ARCHITECTURE.md](../ARCHITECTURE.md), which keeps the layer rules and the feature folder contract
- the runtime proofs in [docs/proofs/RESULTS.md](../proofs/RESULTS.md)
- the code on main at `3f28363`

Contents:
1. [The system in one page](#1-the-system-in-one-page)
2. [Architecture decisions](#2-architecture-decisions)
3. [Major components and responsibilities](#3-major-components-and-responsibilities)
4. [How the components interact](#4-how-the-components-interact)
5. [Data architecture](#5-data-architecture)
6. [Technology choices](#6-technology-choices)
7. [Deployment model](#7-deployment-model)
8. [Platform limitations](#8-platform-limitations)
9. [Scalability bottlenecks](#9-scalability-bottlenecks)
10. [Security considerations](#10-security-considerations)
11. [Technical risks](#11-technical-risks)
12. [Assumptions that need validation](#12-assumptions-that-need-validation)
13. [Build order](#13-build-order)

---

## 1. The system in one page

CareerOS is a single-page app that runs as a Claude artifact. Everything that thinks or stores runs inside the person's own Claude account. CareerOS runs no server.

```mermaid
flowchart TB
  subgraph Person["The person's device"]
    subgraph Frame["Claude artifact frame (CSP locked)"]
      UI["Shell and features<br/>Today, Jobs, chat, Profile, Settings"]
      Brain["Coaching core<br/>chat loop, guided engine, workflows, tools"]
      Gate["Honesty gate<br/>claim check, draft gate, line rules"]
      Domain["Domain and model<br/>records, repo, migrations"]
      Port["Runtime port<br/>ai, store, browser, files, install"]
      UI --> Brain --> Gate
      Brain --> Domain --> Port
      Gate --> Domain
    end
  end
  subgraph Account["The person's Claude account (Anthropic cloud)"]
    Sample["sample<br/>inference"]
    DB["db<br/>private storage"]
    User["user<br/>identity"]
    MCP["mcp<br/>browser and connectors"]
  end
  subgraph Owner["Run by the owner (static only)"]
    Plugin["Plugin in the directory"]
    Release["release/ bundle"]
    Site["Docs site, GitHub, CircleCI"]
  end
  Port --> Sample & DB & User & MCP
  Plugin -. publishes .-> Frame
```

Four ideas carry the whole design:

1. **Code decides, Claude proposes** (A2). Claude writes words and proposes records. Code checks every sentence about the person, and only the person's action on a card saves anything.
2. **One coach, many workflows** (A1). There is one agent loop the person talks to. Fixed flows are code state machines, and narrow Claude calls are workers.
3. **One door to the platform** (A3). The `Runtime` port is the only code that touches Claude's capabilities. A new host is a new adapter.
4. **No CareerOS server** (A4). The person's data and compute are their own, so adding people adds no load and no data to CareerOS.

---

## 2. Architecture decisions

Each decision is in short ADR form. The options and trade-offs are in the discovery section named on each row.

| ADR | Decision | Options considered | Why this one | Discovery |
|---|---|---|---|---|
| A1 | **Hybrid harness:** one coach loop, workflows in code, Claude workers | single free agent; multi-agent; hybrid | Fewest places a sentence can be invented, fewest calls on the person's plan, testable | 1.3 |
| A2 | **Code decides, Claude proposes** | Claude writes records; Claude writes with review; propose-only | Promise 1 can only hold if no model output becomes truth without the person | 1.2, 9.3 |
| A3 | **The `Runtime` port is the only seam** | call `claude.use` where needed; one port | Keeps a standalone app or another provider a new adapter | 2.3, 2.6 |
| A4 | **No CareerOS server for user data** | backend with accounts; serverless relay; none | Promise 3 ("your data stays in your Claude account"); zero running cost | 2.4 |
| A5 | **Structured records, not RAG** | embeddings plus vector store; lexical index over records | The profile is small; embeddings need a third party; the claim check needs exact ids | 7.7 |
| A6 | **Resumable runs as documents** | in-memory queues; run documents | The page can close at any time; a reload must continue, not repeat | 1.5, 4.7 |
| A7 | **Provenance and versions on everything generated** | none; on records only; everywhere | Audit, replay, migration and eval baselines all need it | 4.4 |
| A8 | **Local-first, content-free diagnostics** | telemetry SDK; none; local log | No telemetry by promise; the person can still share counts and codes | 10.1 |
| A9 | **External services only through the person's connectors** | own OAuth and server; connectors via `mcp` | CareerOS never holds a token | 11.2 |
| A10 | **Release bundles built only in release PRs** | rebuild in every PR; release PRs only | Removes stale-bundle CI failures and merge conflicts | 12.3 |

Consequences, in one place:

- **Easier:** adding a coach, tool, card, workflow, market or audience; testing everything without Claude; privacy reviews; scaling to many people.
- **Harder:** anything that needs to run while the page is closed; anything that needs data from many people (analytics, shared job data); live coach or outplacement access.
- **To revisit:** A4 and A8 only if the owner changes promise 3 or the no-tracking rule. A5 only if profiles grow by orders of magnitude or a provider inside the Claude account offers embeddings.

---

## 3. Major components and responsibilities

The components sit on the layer stack in [ARCHITECTURE.md](../ARCHITECTURE.md): features at the top, then `ui/`, then the domain services (`ai/`, `honesty/`, `export/`, `ingest/`), then `domain/`, `state/`, `model/` and `runtime/` at the bottom. Imports only go down, and the boundary lint enforces it.

```mermaid
flowchart TB
  subgraph L1["features/ (screens, stores, copy)"]
    Shell["Shell: rail, main, Details canvas"]
    Chat["chat: conversation, composer, cards"]
    Jobs["targets and fit: Jobs table, fit read"]
    Prof["profile, resume, linkedin, links"]
    Today["today, settings, feedback, permissions, sample"]
  end
  subgraph L2["ui/ (design system, no CareerOS data)"]
    UIK["tokens, Button, Card, CoachMessage, Checklist, Menu..."]
  end
  subgraph L3["domain services"]
    AI["ai/: task runner, chat loop, tools, context builder, policy table"]
    HON["honesty/: line rules, claim check, draft gate, word map, classifier gate"]
    EXP["export/: Word and tagged PDF"]
    ING["ingest/: text extraction, page reading, connector adapters"]
    WF["workflows/: run engine, batch, first run, fit read"]
  end
  subgraph L4["domain/ and state/"]
    DOM["deal-breakers, eligibility, flags, follow-ups, digests, graph links"]
    ST["async slices: withLoad, runSave, runClaude"]
  end
  subgraph L5["model/"]
    REPO["repo, zod schemas, migrations, backups, rev checks"]
  end
  subgraph L6["runtime/"]
    RT["Runtime port: artifact adapter, local adapter, scripted chat"]
  end
  L1 --> L2 & L3 & L4
  L3 --> L4 --> L5 --> L6
  AI --> RT
  ING --> RT
```

### 3.1 Component catalogue

*Built* means it exists on main. *New* is planned work, with the phase that needs it.

| # | Component | Lives in | Owns | Never does | State |
|---|---|---|---|---|---|
| 1 | **Runtime port** | `runtime/` | Every call to `sample`, `db`, `user`, `mcp`, `downloads`, `desktop`. Feature detection. Store limits. Error codes. | Hold business logic; get called from above `ai/`, `model/` or `ingest/` | Built; `ai.chat()` new (2.0b) |
| 2 | **Local and scripted runtime** | `runtime/local.ts` | Dev, tests and the sample with no Claude. Plays fixed model answers, including bad ones and tool calls. | Ship real data | Built; scripted chat new (2.0b) |
| 3 | **Repository** | `model/repo.ts` | Reading and writing every collection, schemas on read and write, paging, sharding, migrations, backups, `rev` compare-before-write | Decide what is true | Built; `rev`, sharding, `runs`, `activity`, `diagnostics` new (2.0a) |
| 4 | **Domain logic** | `domain/` | Deterministic answers: deal-breakers, eligibility, recruiter flags, gaps, shortlist, follow-ups, first-week plan, profile digest, typed record links | Call Claude | Built; digest and graph links new |
| 5 | **Honesty gate** | `honesty/` | What may be shown or saved: line rules, the draft gate, the chat claim check, the word map, posting-is-not-evidence, counts-only-from-code. Decides on the classifier's fail verdicts. | Import anything above `model/`; be bypassed | Built (1.x and claims); classifier gate new (2.0b) |
| 6 | **Task runner** | `ai/task.ts`, `ai/tasks/` | One-shot Claude calls with a prompt, schema, single retry and check: `readResume`, `readLink`, `readPosting`, `assessFit`, `writeResume`, `writeLinkedInEdits` | Write records | Built |
| 7 | **Model policy table** | `ai/policy.ts` | Tier per task and tool, with the eval that justifies it | Name model ids above it | New (2.0b) |
| 8 | **Context builder** | `ai/context.ts` | Each turn's prompt: coach definition, digest, job and fit read, recent turns, code summary. Strips deal-breaker answers, contact names and notes, break reasons, crisis turns. Enforces the byte budget. | Send a document or a rejected fact to a coach turn | New (2.0b) |
| 9 | **Chat loop** | `ai/chat.ts` | One coach turn: calls `ai.chat`, runs tool rounds within the caps, splits the stream into sentences, sends each to the claim check, returns checked blocks and card references, handles Stop | Render markup; save records | New (2.0b) |
| 10 | **Tool registry** | `ai/tools/` | One file per tool with input and output schemas, a kind (read, generate, propose, code) and its checks. Wraps domain and task code. | Write records; fetch arbitrary URLs | New (2.0b); the functions exist for 2.0a buttons |
| 11 | **Coach registry** | `features/coaches/`, `build-coaches.mjs` | Each coach as data: role, voice, rules, tool list, allowed cards | Contain code paths | Partly built (`chat/coaches.ts`); generator new |
| 12 | **Guided engine** | `features/chat/engine.ts` | The 2.0a template coach, button replies, and the permanent fallback when chat is unavailable | Call Claude for a button reply | Built |
| 13 | **Workflow runner** | `workflows/` (domain-services layer) | Code state machines with a `runs` document: first run, fit read sequence, batch of up to 10, later mock interviews. Progress, Stop, Continue, lock and heartbeat. | Let Claude choose steps | Batch queue built; general runner new (2.0a) |
| 14 | **Safety detectors** | `features/chat/wellbeing.ts`, `paste.ts`, `domain/` | Crisis and distress detection before anything is sent, sensitive-content warnings, the pasted-span tracker that limits tools in pasted turns | Send a crisis turn to Claude | Built (fixed copy); distress rules new (2.0b) |
| 15 | **Card and message renderer** | `features/chat/` | Turns tool results and records into cards and checked sentences into messages. Every card is code-rendered. | Accept unchecked text; render raw HTML | Built |
| 16 | **Ingest** | `ingest/` | Text from PDF (pdfjs, scripting off), Word, paste, LinkedIn export, browser read. Connector adapters by purpose (`PageReader`, later `DraftSink`, `EventSink`, `FilePicker`). | Store originals; follow links the person didn't give | Built (files, browser); ports new (later) |
| 17 | **Export** | `export/` | Word and tagged PDF from the resume model, `.ics` later | Add claims | Built |
| 18 | **Shell and design system** | `Shell.tsx`, `ui/` | Rail, main area, Details canvas, landmarks, focus, coach scoping, tokens, the honesty visual language | Know a CareerOS type (`ui/`) | Built |
| 19 | **Diagnostics and activity logs** | `model/` plus Settings | Content-free call log (task, tier, bytes, duration, code, check counts); append-only activity for audit and "Done so far" | Store text or record content | New (2.0a) |
| 20 | **Eval and red-team harness** | `app/src/test/eval/`, `honesty/redteam.test.ts` | Real-model evals with baselines per model; red-team cases in CI | Ship in the bundle | Built (1.x); chat eval set new (2.0b) |

### 3.2 The stable seams

These contracts are what lets the system grow without rewrites. Change them rarely, and version them when you do.

| Seam | Shape | Implemented by |
|---|---|---|
| `Runtime` | `ai.json`, `ai.chat`, `store`, `browser`, `files`, `install`, `available()` per capability | artifact adapter, local adapter, scripted adapter; later a standalone adapter |
| `Task<I, O>` | `name@version`, `tier`, `prompt`, `schema`, `check` | one file per task |
| `Tool` | `name`, `kind`, `input` and `output` zod, `checks`, `run` | one file per tool |
| `CoachDefinition` | `role`, `voice`, `rules`, `tools[]`, `cards[]`, content hash | generated from persona files |
| `Workflow` | `id@version`, ordered steps, `waiting` states, idempotency key per step | one module per flow |
| `CardType` | `type`, renderer, the record ids it shows | one renderer per card |
| `LineRule` | line, records, context to a problem or nothing | one file per rule |
| Integration ports | `PageReader`, `DraftSink`, `EventSink`, `FilePicker` | paste or download by default; connector adapters |

---

## 4. How the components interact

### 4.1 A coach turn (2.0b)

```mermaid
sequenceDiagram
  actor P as Person
  participant C as Composer
  participant S as Safety detectors
  participant L as Chat loop
  participant X as Context builder
  participant R as Runtime ai.chat
  participant T as Tool registry
  participant H as Honesty gate
  participant V as Renderer
  P->>C: types a message
  C->>S: check for crisis, paste spans
  alt crisis matched
    S-->>V: fixed Wellbeing card, nothing sent
  else ordinary message
    S->>L: message plus paste flags
    L->>X: build prompt (digest, job, turns, summary)
    X-->>L: prompt within byte budget
    L->>R: sample(messages, tools, onText, signal)
    loop up to 8 tool calls, 2 per generating tool
      R->>T: tool call
      T-->>R: result as data (stripped)
    end
    R-->>L: streamed text
    loop each sentence
      L->>H: claim check (markers, rules, names, counts)
      H-->>L: pass, or fail with a reason
    end
    L->>R: one classifier call for passed sentences (quick tier)
    R-->>H: fail verdicts only
    H-->>L: final checked blocks
    L-->>V: checked sentences plus card references
    V-->>P: message, cards to act on
  end
```

Rules the diagram doesn't show:
- If more than half the sentences fail, or the answer is truncated, the whole message becomes the narrower-question fallback (PRD 9.2 item 8).
- In a turn with pasted or fetched text, only read tools run, plus the one tool named by the button the person pressed.
- Stop aborts through `AbortSignal`. Sentences already checked stay.
- Each call writes one diagnostics entry with no content.

### 4.2 A guided turn (2.0a, and the fallback)

The person presses a reply button. The guided engine picks the next step from code, calls the same domain function a tool would wrap, and the renderer shows the card. No Claude call is made unless the step is a task such as a resume read or a fit read, which goes through the task runner and its check.

### 4.3 Saving anything

```mermaid
sequenceDiagram
  actor P as Person
  participant Card as Proposal card
  participant Store as Feature store
  participant Repo as Repository
  participant Act as Activity log
  Card-->>P: proposed fact, edit, bridge, job, plan...
  P->>Card: Confirm, Edit or Reject
  Card->>Store: action
  Store->>Repo: write with rev read earlier
  alt rev matches
    Repo-->>Store: saved, rev + 1
    Store->>Act: append confirm, edit or reject
    Store-->>P: saved, with Undo
  else changed in another window
    Repo-->>Store: conflict
    Store-->>P: changed in another window, reloaded
  end
```

### 4.4 A long workflow (batch of jobs)

1. The person pastes up to 10 links or postings. The workflow runner creates a `runs` document with one step per job and takes the run lock.
2. Steps run one at a time: read the posting, check deal-breakers in code, ask the batch's deal-breaker questions once (a `waiting` state shown as a card), then the fit read for each job.
3. Each step is keyed by content (the posting hash plus the task version), so a repeat returns the stored result.
4. The progress card and the status line read from the run document. Stop keeps finished steps. On reload, `running` steps go back to `pending` and a Continue card appears.
5. The Batch summary card is drawn from the jobs' records, not from the run.

### 4.5 Reading a link

The URL must be in the person's own message, and the read starts only when they press the offer. `ingest/` asks `runtime.browser` (the `host:claude_browser` connector). On `server_not_connected` or any failure, the card offers "Paste the text instead". The page text goes to `readPosting` or `readLink` fenced as data.

### 4.6 Opening the app ("proactive on open")

On load, code reads the profile into memory, runs migrations behind an automatic backup if the schema changed, and computes Today's "Coming up" with no Claude call: follow-ups due, jobs gone quiet, stale fit reads, this week's plan steps, unfinished runs and the 30-day backup reminder.

---

## 5. Data architecture

### 5.1 Where data lives

All of it is in the person's private path, `data/users/<id>/careeros/<collection>`, through the repository.

| Collection | Holds | Size concern | Notes |
|---|---|---|---|
| `records` | facts with provenance and confirmed state | can pass 1,000 | shard by kind |
| `sources` | extracted text, kind, name, hash, date | text size | no originals kept |
| `targets` (jobs) | posting text, status, tier, dates, latest fit read | can pass 1,000 for heavy users | shard or archive old jobs |
| `answers`, `direction`, `prefs` | deal-breakers, aims, settings | small | deal-breaker answers never leave the page |
| `conversations`, `messages` | titles, coach, checked sentences with record ids, card refs, failed-sentence reasons | 200 conversations, 500 messages each, paged at 200 KB | messages never copy facts |
| `plans`, `drafts`, `contacts`, `credentials`, `aliases`, `careerBreaks` | 2.0 first-class records | contacts capped at 500 | contact names and notes never sent |
| `runs` *(new)* | workflow state, steps, lock, heartbeat | small, compacted when done | A6 |
| `activity` *(new)* | append-only actions | rolling cap, sharded by month | audit and "Done so far" |
| `diagnostics` *(new)* | content-free call log | rolling, about 2,000 entries | A8 |
| `meta` *(new)* | schema version, migration history | one document | |

### 5.2 Rules for every document

- **zod on write and on read.** A document that fails on read is quarantined and reported, never fatal.
- **`rev`** on every document, checked before each write.
- **Provenance on generated data:** source id, quote, task name and version, tier, created time, confirmed or rejected with time.
- **Ids, not copies.** Messages, cards and runs refer to records by id and are drawn from current truth.
- **Migrations add, never destroy,** after an automatic backup. Backups are schema 2.

### 5.3 What leaves the page

Only Claude calls leave the page, and they go to the person's own account. PRIVACY.md lists exactly what each call sends. The context builder enforces it, and red-team cases test it.

| Never sent to Claude | Sent, as data |
|---|---|
| deal-breaker answers; contact names and private notes; career-break reasons; crisis turns; rejected facts; failed sentences | the coach definition; the digest of confirmed and unconfirmed facts; the job and its fit read (stripped); recent turns and the code summary; pasted text in data fences; for tasks, the source text once |

---

## 6. Technology choices

Keep the current stack. Every choice here fits the artifact's limits, and the team already uses it.

| Concern | Choice | Why | Rejected |
|---|---|---|---|
| UI framework | React 19, TypeScript | Built; one bundle; strong typing for schemas end to end | a second UI framework |
| Build | Vite, one bundle inlined for the artifact | CSP allows no outside hosts | CDN libraries at runtime |
| State | zustand stores on `state/` helpers | One store per feature, simple, enforced | Redux, global context |
| Validation | zod at every boundary | Model output, tool I/O, stored documents and backups share one tool; converts to JSON Schema for any provider | hand-written guards |
| Storage | Claude `db` through `model/repo.ts` | The only store that keeps promise 3 | IndexedDB as primary (doesn't sync, outside the account); any backend |
| Inference | Claude `sample` with `modelTier` | No API key, no cost to CareerOS | direct API calls (need a key and a server) |
| Retrieval | in-memory lexical index over records, aliases and the word map | Small data, exact ids for the claim check | embeddings, a vector database |
| Documents | pdfjs (read, in a Web Worker), docx and pdf-lib (write, tagged) | In the page, offline | server-side conversion |
| Styling | CSS with tokens in `ui/tokens.css`, checked by `check-css` | The design system already rests on it | CSS-in-JS, Tailwind |
| Tests | Vitest, Testing Library, Playwright, scripted runtime, axe (new) | Already in CI | |
| CI | CircleCI: checks, unit, e2e, e2e:release | Already in place | |
| Docs and release hosting | GitHub, GitHub Pages | Static only | any hosted service with user data |

**Watch:** bundle size. `release/app.js` is 3.4 MB today. Load pdfjs, the Word and PDF writers and the gallery on demand inside the bundle, and add a size budget to CI.

---

## 7. Deployment model

### 7.1 What ships, and where it runs

```mermaid
flowchart LR
  Repo["GitHub repo<br/>main"] --> CI["CircleCI<br/>checks, unit, e2e"]
  Repo --> RelPR["Release PR<br/>build:artifact, commit outputs"]
  RelPR --> Tag["Signed tag<br/>plugin package as CI artifact"]
  Tag --> Owner["Owner submits to<br/>the Claude directory"]
  Owner --> Dir["Directory listing<br/>CareerOS plugin"]
  Dir --> Skill["Plugin skill publishes<br/>the artifact in the person's account"]
  Skill --> Chat["In a Claude chat<br/>(desktop app, web)"]
  Skill --> Win["Installed window<br/>(desktop capability)"]
  Tag --> Manual["release/ files<br/>publish by hand"]
```

- **One build for every surface.** The chat in the desktop app, the web, and the installed window run the same artifact. Differences are capability flags, never forks.
- **The plugin** (`plugin/careeros/`) carries a skill that publishes the artifact from `careeros.html`, `app.js` and `app.css`. 1.x goes to the directory first, and 2.0 ships as an update (D11).
- **Integrity:** the SHA-256 of `app.js` is recorded and checked (built). Add signed tags.
- **Nothing runs on CareerOS infrastructure at runtime.**

### 7.2 Environments

| Environment | Runs | Data |
|---|---|---|
| Development | `npm run dev`, local runtime, seed data, scripted chat | fictional only |
| CI | unit, red team, scripted chat, e2e, e2e against the committed release | fixtures |
| Staging | the release candidate as a separate artifact in a second Claude account, on free and paid plans, in each surface | fictional |
| Production | the directory listing | each person's own account |

### 7.3 Release flow

1. Feature PRs build the app in CI to prove it builds, but don't commit `release/` or `plugin/careeros/app/` (A10).
2. A release PR (`release/<issue>-<version>`) runs `build:artifact`, commits the outputs, and CI checks they match a fresh build.
3. Staging pass: the phase 0 surface table, the accessibility gate, and a screen-reader user.
4. The owner tags, packages and submits. Directory submission is never automated.
5. On first start, the new version backs up, migrates and shows a one-time notice.

### 7.4 Rollback

There is no server to roll back. A bad release is fixed forward with a new version. Migrations are additive and preceded by a backup, so the person can restore. `release/` lets anyone publish a known-good version by hand.

---

## 8. Platform limitations

These are facts of the Claude artifact runtime (contract 0.2.x) that the design has to live with.

| Limitation | Value | Design response |
|---|---|---|
| No code runs while the page is closed | no cron, push, webhooks or background jobs | proactive on open; runs resume on reload; notifications only in the installed window, for things the person scheduled |
| CSP-locked frame | no outside hosts, no `fetch` to other sites, no third-party scripts, no iframes | everything bundled; links read through the Claude browser connector or pasted |
| Document size | 256 KiB per `db` document (measured: 261,130 bytes accepted, 262,154 rejected) | messages paged at 200 KB; sources as text only |
| List size | 1,000 per `list`; about 25,000 documents per artifact | shard large collections; caps with plain messages |
| Prompt size | `maxPromptBytes` 262,144 | byte budget in the context builder, checked before each round |
| No prompt caching, no token counts | cost grows with history; only bytes are measurable | short digests, code summaries, facts on demand; bytes as the cost proxy |
| Model control | tiers (quick, default, complex), named models only when asked | the policy table maps tasks to tiers |
| Usage limits | the person's plan, including free | caps per turn and per batch; `rate-limited` handled kindly; guided fallback |
| Consent per capability | a denial is final for that page load | every capability optional, with a degrade path |
| Browser read | works in a desktop-app chat; `server_not_connected` in the installed window | paste is always offered |
| Platform contract pre-1.0 | may change | all calls in `runtime/artifact.ts`; contract version pinned; a contract test per capability |
| No print dialog; downloads may be declined | | download through the `downloads` capability; copy as fallback |
| Directory policy | decides acceptable capabilities | declared capabilities kept minimal and checked by `check.mjs` |

---

## 9. Scalability bottlenecks

Scale has two meanings here. **Across people**, CareerOS scales for free: each person's data and compute is in their own account (A4). **Within one person**, the platform limits are the bottlenecks.

| Bottleneck | Where it bites | When | Mitigation | Priority |
|---|---|---|---|---|
| 1,000 items per list | records, sources, jobs, activity | heavy profiles, long searches | shard by kind or month, or an index document per collection; decide before real profiles grow (today only a banner) | High, 2.0a |
| No conflict guard across windows | any save | two tabs or two devices | `rev` with compare-before-write | High, 2.0a |
| Prompt bytes per turn | long conversations, large profiles | later turns of a long chat | digest budget, code summary, drop oldest turns then lowest-ranked facts | High, 2.0b |
| Plan usage per turn | chat turns, tool rounds, classifier | free plans | at most 3 calls per turn (median target), one classifier call per message, code over Claude | High, 2.0b |
| Sequential tool rounds | latency of complex turns | turns with several tools | run independent read tools in parallel in one round; generating tools one at a time | Medium |
| Batch throughput | 10 fit reads one at a time | paste-many | run as a background workflow with progress; cache by content | Medium |
| First load | 3.4 MB bundle | mid-range phones | split heavy parts behind dynamic import; size budget in CI | Medium |
| PDF parsing on the main thread | long resumes | upload | pdfjs in a Web Worker | Medium |
| Start-up reads | up to 1,000 documents per list at load | large profiles | load once into memory; page messages lazily | Low |
| Messages per conversation | 500 messages, 200 conversations | very long use | plain message at the cap; summary keeps context | Low |
| Code growth | new coaches, tools, flows | every phase | registries, one file per item, the layer lint | Ongoing |

---

## 10. Security considerations

### 10.1 Threat model

| Asset | Threat | Control |
|---|---|---|
| The person's career data | leaves the account | no server; CSP blocks other hosts; no third-party scripts; minimum sent to Claude; private `db` paths |
| The truth of what is shown | Claude invents or inflates a fact | claim check on every sentence; propose-only writes; counts from code; red-team set; eval gate on model changes |
| The person's intent | prompt injection in a posting, email or page | data fences; pasted text can't steer tools; only the person's URLs are read, on a press; posting is not evidence |
| Sensitive answers | deal-breakers, contacts, breaks, crisis turns reach a prompt | stripped by the context builder; crisis turns never sent; red-team case "a deal-breaker answer appearing in any prompt" |
| Another viewer of a shared artifact | reads the person's data | private per-user paths; tested with a second account |
| Malicious documents | script or parser exploit | pdfjs with scripting off; Word read as text; no raw HTML rendered (`no-raw-html` test); size caps |
| Backups | a shared or lost file | warning on export; optional passphrase encryption (WebCrypto AES-GCM, key from a passphrase) |
| Connector actions (later) | an action the person didn't mean | allowlist in `capabilities.json`; propose-then-confirm on every action; never send |
| Owner secrets | leaked eval key or CI secret | environment variables only; CircleCI contexts; secret scan in CI (new) |
| The release | tampered bundle | SHA-256 recorded and checked; signed tags (new) |

### 10.2 Controls by layer

- **Identity and access:** the Claude account (`user`). No CareerOS logins. One role, the person, so no RBAC in 2.x. Any future coach access is an exported snapshot, never a widened path.
- **Transport and rest:** the platform's TLS and storage encryption. CareerOS adds no hops and no stores.
- **Input:** zod on everything that crosses a boundary; size caps on paste and sources; data fences in prompts.
- **Output:** code renders every card; only checked sentences reach the screen; no raw HTML.
- **Tools:** written by us, zod-validated, no "run code" or general fetch tool; caps per message; loop detection (same tool, same arguments, twice).
- **Logs:** diagnostics hold no content; nothing leaves without the person attaching it to a Feedback report.

### 10.3 Privacy and data control

The person can export, restore, delete a message, delete a conversation, remove a record with Undo, and delete everything. Every capability can be refused and degrades. A "What is sent to Claude" view reads the same copy as PRIVACY.md. PRIVACY.md is rewritten before 2.0a ships and states how Claude keeps `sample` calls once phase 0 confirms it.

---

## 11. Technical risks

Ranked by impact times likelihood. The PRD's product risks (section 15) are covered there; these are the architecture's own.

| # | Risk | Impact | Likelihood | Mitigation | Owner action |
|---|---|---|---|---|---|
| R1 | `sample` tools, streaming or Stop missing on a surface | 2.0b blocked there | Medium | phase 0 spike; the guided engine stays as the permanent fallback for that surface | run phase 0 |
| R2 | The claim check drops too many true sentences | chat feels broken | Medium | marker prompts, aliases, word map, fallback-rate measure in the eval, narrower-question fallback | review eval results |
| R3 | Free-plan usage too low for a real day | people hit limits mid-search | Medium | call caps, one classifier call per message, code over Claude, budgets measured in phase 0, guided mode on free plans if needed | decide budgets after phase 0 |
| R4 | Data silently lost between two windows | trust broken | Medium today | `rev` compare-before-write before 2.0a | |
| R5 | Heavy profiles hit the 1,000-per-list cap | saves fail or lists truncate | Medium | sharding before real people build large profiles | |
| R6 | Platform contract changes (0.2.x) | features break after a platform update | Medium | one adapter file, pinned contract, contract tests, staging pass per release | |
| R7 | Latency of sentence checks plus classifier exceeds about 4 s to first sentence | chat feels slow | Medium | classifier once per message, after the stream; show passed sentences as they pass | measure in phase 0 |
| R8 | Directory rejects a declared capability (`mcp` browser read, `desktop`) | listing delayed | Low to medium | minimal capabilities; each optional with a degrade path | directory review |
| R9 | A migration corrupts data | data loss | Low | additive migrations, backup first, tested with fixtures, quarantine on read | |
| R10 | Bundle size slows first load on phones | people leave before start | Medium | code splitting, size budget | |
| R11 | Stale committed bundles break CI and cause conflicts | slower delivery | High (seen in #224 to #258) | A10: build in release PRs only | approve A10 |
| R12 | Context grows or leaks sensitive fields as features are added | privacy and cost | Medium | snapshot tests of built prompts for fixture conversations; red-team leak cases | |

---

## 12. Assumptions that need validation

Each assumption has the test that proves or breaks it, and what changes if it breaks. Validate 1 to 6 before 2.0b work starts; most come from the phase 0 report plus one chat eval run.

| # | Assumption | How to validate | If it's wrong |
|---|---|---|---|
| V1 | `sample` supports tools, streaming (`onText`) and Stop (`signal`) in a desktop-app chat, the installed window and the web | phase 0 spike with a scripted answer | that surface stays on the guided engine |
| V2 | A free plan allows a resume read, about 10 job reads and a few chat turns in a day | phase 0 usage run on a free account | tighter budgets, or guided-only on free plans |
| V3 | The claim check passes at least 99% of true sentences about the person in Claude prose | chat eval with the fixture personas and worked examples | more marker prompting, more aliases, or keep more of the text as code templates |
| V4 | The first checked sentence shows in about 4 seconds, with the classifier added | phase 0 timing | classifier moves later or becomes sampled per message |
| V5 | A median of 3 or fewer Claude calls per turn | phase 0 and scripted chat counts | fewer tools per call, more code tools |
| V6 | How Claude keeps `sample` calls (retention, training) matches what PRIVACY.md will say | platform documentation, confirmed in phase 0 | rewrite the privacy promise before 2.0a |
| V7 | Sharding and `rev` work within `db` limits for a heavy profile across two tabs | storage spike with a heavy fixture and two windows | change the shard scheme before 2.0a ships |
| V8 | Private paths stay unreadable when the person shares the artifact | second-account test (`docs/proofs/SECOND-ACCOUNT.md`) | stop sharing until fixed; it's a release blocker |
| V9 | A screen reader works with the log region, status line and focus inside the artifact frame | screen-reader user on each surface (D7) | an accessibility blocker; no release |
| V10 | The directory accepts the declared capabilities and the LinkedIn browser read | directory review of 1.x (#5) | drop the capability and keep paste |
| V11 | The 3.4 MB bundle, split, loads in under 2 seconds on a mid-range phone | timing on a real phone in staging | more splitting; defer the gallery and writers |
| V12 | The platform contract stays compatible across 0.2.x | contract tests on each staging pass | adapter changes only, if A3 holds |
| V13 | A profile stays in the hundreds of records, so lexical retrieval is enough | fixture profiles for each welcome route; real 2.0a use | revisit A5 with an in-account option only |

---

## 13. Build order

The blueprint changes no phase in the PRD. It says what each phase needs from the architecture first.

| Phase | Architecture work first | Then |
|---|---|---|
| Now | approve A1 to A10; A10 release-PR builds | |
| Phase 0 | `ai.chat` in the `Runtime` port behind a flag; scripted chat runtime; probe measurements V1 to V6 | the phase 0 report |
| 2.0a | `rev` and compare-before-write; sharding; `runs`, `activity`, `diagnostics`, `meta`; workflow runner over today's batch; migration to schema 2 with backup; tool functions callable from buttons; code splitting and a bundle budget; axe in e2e; secret scan | the guided Coaching room features |
| 2.0b | policy table; context builder with byte budget and stripping; tool registry with kinds and caps; chat loop with sentence streaming and the claim check; classifier gate; coach generator; chat eval set and 40 red-team cases | Claude-written chat, starting with the quick-tier router |
| 2.1 | hand-over cards and code-written briefs; mock-interview workflow as a run; fan-out of workers with one merge step if a panel is needed | Interview, Networking and Offer coaches |
| Later | integration ports with connector adapters; local full-text index over messages; standalone `Runtime` adapter only if the owner changes promise 3 | |

Each item becomes its own GitHub issue when the owner approves this blueprint, in the order above.
