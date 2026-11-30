# Second-account test

This checks that CareerOS 2.0a works for someone other than its maker: a person on another Claude account installs the release candidate, opens CareerOS, and goes through Getting started. It is also the staging pass for each release (blueprint 7.2, #320): run it on a free plan and on a paid plan, in each surface, with fictional data only.

The main steps take about fifteen minutes. The upgrade and sharing checks take about ten more each.

## Before you send it (maintainer)

1. Build the release candidate on the release PR (see "Publishing a release" in `docs/RELEASING.md`). The plugin carries the app files itself, so nothing has to be published or shared first.
2. In `app`, run `npm run package:plugin`. It writes `plugin/dist/careeros.plugin`.
3. Send the tester these files. They are a fictional person ("Jordan Rivera") and a fictional job, with no real person's details:
   - `plugin/dist/careeros.plugin`
   - `app/fixtures/jordan/resume.pdf` and `app/fixtures/jordan/resume.docx`
   - the job text in `app/fixtures/postings/acme-senior-pm.txt` (or paste it into your message)
   - for the upgrade check: the 1.x plugin from the last 1.x GitHub release
4. Decide which surfaces and plans this tester covers. Each release needs every row of the table at the end of this page.

## Steps for the tester

You need your own Claude account and the Claude desktop app. Nothing here touches your files or your real job search. Use only the files you were sent.

### Install and open
1. Open the Claude desktop app.
2. Add the plugin: **Customize > Plugins > Add > Upload plugin**, and choose `careeros.plugin`. Do not give Claude the release link: it is not the plugin. (In Claude Code in a terminal instead: unzip `careeros.plugin` into a folder named `careeros`, then run `claude --plugin-dir ./careeros` from the folder that holds it.)
3. Start a new chat and type: `open CareerOS`
4. Claude may ask your permission to publish a page to your account. Say yes. Claude gives you a link.
5. Open the link. You should see **Getting started**, with "Before anything else, how are things right now?" and eight buttons.

### Getting started
6. Choose **Changing fields**. You should see a short acknowledgement, then "Where are you searching?".
7. Choose **United States**. You should see a line about uploads, and a button **Add my resume**.
8. Choose **Add my resume** and pick `resume.pdf`. Wait. You should see a **Facts found** card listing jobs, a school and skills, each with the words it came from.
9. Below it you should see "Roles you could describe in your own words", "Roles your facts point to", and two questions about what you want next. You can skip them.
10. You should see "Got a job you're looking at? Paste the link or the text." Paste the job text and press Enter.
11. Choose **Read this as a job**. A new conversation opens for "Acme · Senior Product Manager, Payments", with "What Acme asks first".
12. Answer: **No** to "Will you need them to sponsor you?", and **Yes** to the others. You should see a fit read: "Apply", "Apply, with a referral" or "Skip this one", with a reason.
13. Choose **Draft a "who do you know?" note**. A draft appears with a **Copy** button. Press Copy and paste it somewhere to check it copied.

### Jobs, Profile and Settings
14. Choose **Jobs** in the menu. The Acme job should be in the table, with its verdict and next step.
15. Choose **Profile**. It should list what was found in the resume. Add `resume.docx` there and note what it says (it may say most items were already in your profile).
16. Choose **Settings**. Choose **Export backup** and keep the file. Then choose **Delete everything**, confirm, and check that Profile and Jobs are empty.

### Link reading
17. In a new conversation, paste a link to any public job posting and choose **Read this job**.
    - In a chat in the Claude desktop app, it should read the posting (Claude may ask your permission to open the page first).
    - In the installed CareerOS window, it should say **Paste the text instead**.
    - Write down what happened and where.

### Chat with the coach (2.0b, where chat is on)
17a. Open the Acme job's conversation (from **Jobs**, or the conversation list). Type `What should I lead with for this job?` and press Enter.
    - The reply should appear a sentence at a time, with a line under the composer saying what the coach is doing, and a **Stop** button.
    - Write down the surface (desktop-app chat, installed window or web) and roughly how many seconds until the first sentence showed.
17b. When the reply finishes, check three things and write down what you see:
    - **Fact chips:** sentences about you have small tags naming the fact each rests on. Press one: it should open that fact.
    - **The checked line:** under the reply, "Checked against N of your facts" (and, if anything was left out, a line saying how many sentences were left out and why, never the sentence itself). Press **Show checks** and note what it shows.
    - **The footer:** the message should say Claude wrote it and CareerOS checked it.
17c. Ask a question it can't answer from your facts, such as `What salary should I ask for?`. It should not give a pay figure from memory. Write down what it says.
17d. Where chat is not on (for example the installed window, if the release notes say so), the coach should give set replies and say once, in a notice, that replies here are set replies. Write down which surfaces showed the notice.

### Upgrade from 1.x (one tester, once per release)
18. On an account that has never had CareerOS (or after Delete everything and removing the CareerOS page from your artifacts), install the **1.x** plugin and open CareerOS.
19. Add `resume.pdf`, add the job text, and confirm a fact or two on Profile. Write down how many facts and jobs you have.
20. Remove the 1.x plugin, upload the 2.0a `careeros.plugin`, start a new chat and type `update CareerOS`. Open the link Claude gives. It should be the same page as before.
21. You should see "Updating your data…" and then, once, the notice: "We backed up your data, then updated it for this version. The backup is kept in your account, under Settings > Your data." Press **OK**.
22. Check: the same facts (with the ones you confirmed still confirmed) and the same job are there. Open **Settings**, find **Download the backup from before the update**, and download it.
23. Close and open CareerOS again. The notice should not show a second time.

### Sharing (one tester, once per release)
24. In the Claude app, share your CareerOS artifact with a second account (yours or a helper's), or make a share link.
25. On the second account, open the shared link. It should not show your facts, jobs, conversations or drafts. Write down exactly what it shows.

## What to send back

Copy these lines into a reply and fill them in:

- Your plan (free or paid) and the surface: desktop app chat, installed CareerOS window, or the web (claude.ai in a browser):
- Did Claude give you a link, and did Getting started open? (yes / no; if no, copy what you saw)
- Did Facts found appear after the resume? (yes / no; copy any message)
- Did the Acme job open with "What Acme asks first", then a fit read? (yes / no; which verdict?)
- Did the draft appear, and did Copy work? (yes / no)
- Did Jobs and Profile show what you added? Did Delete everything empty them? (yes / no)
- Link reading: what happened, and where?
- Upgrade (if you did it): were all facts and the job kept? Did the notice show once? Did the backup download?
- Sharing (if you did it): what did the second account see?
- Any error text, exactly as shown, on the page or in the chat:

When you are done you can remove the plugin (Customize > Plugins, open it, choose Remove). To remove your data, open Settings in CareerOS, choose Delete everything, then remove the CareerOS page from your artifacts list.

## Each release needs (maintainer)

Write each result as a row in the decision table in [RESULTS.md](RESULTS.md#decision-table). Any failure blocks the release PR until it is fixed, or the owner accepts it in writing on the release issue.

| Check | Free plan | Paid plan |
|---|---|---|
| Steps 1 to 16, desktop app chat | | |
| Steps 1 to 16, installed CareerOS window | | |
| Steps 1 to 16, web | | |
| Step 17, link reading: desktop app chat reads, installed window says "Paste the text instead" | | |
| Steps 18 to 23, upgrade from 1.x keeps every record and shows the notice once | | |
| Steps 24 and 25, a shared artifact shows no private data | | |
| The runtime contract tests (`app/src/runtime/artifact.test.ts`, #271) pass against the pinned version in `app/src/runtime/contract.json` | n/a | n/a |
