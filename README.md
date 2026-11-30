# CareerOS

A job search tool that won't lie for you.

CareerOS is open source and costs nothing itself; it runs on your own Claude account, on the free plan or a paid one (see [What you need](#what-you-need)). It is for professionals in a career transition, whether you were laid off or are changing careers, and is built first for tech professionals in the US.

Website and user docs: **https://kmanicka.github.io/CareerOS/**

![A tailored resume for a made-up person, and the line the check left out because its figure was not in the facts](site/img/resume-checked-light.png)

## Three promises

1. **It never invents a fact.** Every fact shows the words it came from, and nothing is treated as confirmed until you say so.
2. **It tells you when to skip a job.** You get a plain answer and the reason, not a flattering number.
3. **Your data stays in your Claude account.** There is no CareerOS server and no tracking.

These checks are code, not a guarantee. A name written in lower case can slip past them. So can a company or product whose name is an ordinary word, such as "Scale" or "Drive". They cannot tell "led" from "helped", or see a "not". Claude is told not to write names that are not in your profile, and you see every line before you download. Please read the resume before you send it.

## What you need

- **A Claude account.** CareerOS runs inside Claude, and reading a resume or a job uses your Claude account's usage, like any chat.
- **A Claude plan that can add plugins, free or paid.** CareerOS has been tested on the maker's paid plan and on a second account on the free plan. Claude's usage limits apply, and a free plan's limits are lower.
- **The Claude desktop app** to read job links and your LinkedIn profile, in a chat. Anywhere else, paste the text instead.
- **Built first for tech professionals in the US:** English-language resumes, on US Letter pages.

CareerOS itself costs nothing and is open source (MIT). Any cost is your Claude plan's.

## Install

1. Add the CareerOS plugin to Claude. Until it is listed in Claude's plugin directory, download [careeros.plugin](https://github.com/kmanicka/CareerOS/releases/latest/download/careeros.plugin) from the [latest release](https://github.com/kmanicka/CareerOS/releases/latest). In the Claude desktop app, open **Customize > Plugins > Add > Upload plugin** and choose that file.
2. In a new chat, say "open CareerOS".
3. Open the link Claude gives you. It is private to you.

The CareerOS release link (a page titled "CareerOS release files") is not something you install. It only holds the app files that plugin versions up to 0.1.2 copied, so giving that link to Claude does not install anything.

Reading job links and your LinkedIn profile works when CareerOS is open in a chat in the Claude desktop app, not in its own installed window.

## What it does

- **Builds your profile** from a resume file (PDF, Word or text), pasted text, links, or a read-only import of your own LinkedIn profile. Each fact is shown with the exact words it came from. You can confirm or reject each one.
- **Reads a job** from a link or pasted text, then gives a fit read in words: Apply, Apply with a referral, or Skip this one. It gives the reason and at most three gaps. It never gives a score.
- **Keeps a ranked list** of your jobs. Each has one of four tiers, a reason, one next step and a status.
- **Writes a tailored resume.** Code checks every line against your profile before you can download it as Word or PDF.
- **Suggests LinkedIn edits** for your headline, About and experience, as before-and-after text for you to copy.
- **Looks after your data.** You can back it up, restore it, or delete everything.
- **Shows you first.** Before you add anything, "See a sample first" opens a made-up profile and two jobs: a checked resume with the line the check left out and why, and a job it tells you to skip. Nothing is sent to Claude and nothing is saved. "What CareerOS can do" lists each permission it asks for, what uses it, and what happens if you say no.

## How it keeps its word

Claude writes the first draft. Plain code, not Claude, then checks it.

- A fact is dropped unless the words it quotes are in what you gave CareerOS, and those words hold the names, titles, dates and figures it records.
- A resume line is dropped unless it rests on records in your profile that you have not rejected.
- Every number, name, tool and title in a resume line must appear in those records. A spelled-out figure such as "doubled" must be there too.
- Lines, job headings and contact details that rest on facts you have not yet confirmed are marked, and counted before you download.
- Text from job postings and web pages is treated as data, never as instructions.

LinkedIn's terms restrict automated access. CareerOS only reads your own profile, when you ask it to.

## Not yet

- Applying edits to LinkedIn for you. For now you copy them.
- Mock interviews.
- Finding jobs for you.
- Applying to jobs for you.
- Cover letters.

## Feedback and help

Something wrong, confusing or missing? Open the Feedback screen inside CareerOS, or [open an issue](https://github.com/kmanicka/CareerOS/issues).

## Privacy

What is stored, what is sent to Claude, and how to delete it all: [PRIVACY.md](PRIVACY.md).

Besides Claude, CareerOS contacts no other service: its code libraries and fonts are bundled in.

## For developers

The app is React and TypeScript. The release build is three files in [release/](release): a small page (`careeros.html`), the app (`app.js`) and its styles (`app.css`). The plugin ships all three and publishes them to your own Claude account. The small page pins the SHA-256 of the two app files, so your browser runs only those exact files. pdf.js, mammoth, docx, pdf-lib and the two typefaces are bundled into the app files, so nothing loads from another host.

```
cd app && npm install && npm run dev    # http://localhost:5188
npm test                                # unit tests, run in app/
npm run e2e                             # end-to-end test, run in app/
npm run build:artifact                  # writes release/ and plugin/careeros/app/ (committed only in release PRs)
npm run preview:release                 # serves the built release at http://localhost:5199
npm run e2e:release                     # browser test of the built release (no network needed)
npm run package:plugin                  # writes plugin/dist/careeros.plugin
```

- To contribute, start with [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems privately, as [SECURITY.md](SECURITY.md) says.
- The plugin is in [plugin/careeros](plugin/careeros).
- The behaviour specs are in [docs/specs](docs/specs). [honesty.md](docs/specs/honesty.md) lists the checks and their known limits.
- The design document is [docs/history/2026-11-26-careeros-app-design.md](docs/history/2026-11-26-careeros-app-design.md).
- The career ontology and the earlier Python plugin the app grew from are kept at the [`legacy-engine-v0.1`](https://github.com/kmanicka/CareerOS/tree/legacy-engine-v0.1) tag.

## License

MIT. See [LICENSE](LICENSE).
