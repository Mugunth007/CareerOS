# 07-permissions

What CareerOS can do: the permissions screen.

Address: `#/permissions`. Viewport 1280px. Screenshot: 07-permissions.png (not committed).

The accessibility tree, as Playwright reads it:

```yaml
- link "Skip to content":
  - /url: "#content"
- complementary "Conversations and pages":
  - text: CareerOS
  - button "New conversation"
  - navigation "Conversations":
    - heading "Topics" [level=2]
    - link "Getting started Career coach":
      - /url: "#/c/conv_start"
    - button "Options for Getting started"
    - heading "Jobs" [level=2]
    - link "Acme · Senior Product Manager, Payments Career coach":
      - /url: "#/c/conv_ORWKi7juZRUWa_5s"
    - button "Options for Acme · Senior Product Manager, Payments"
  - navigation "Main":
    - link "Today":
      - /url: "#/today"
    - link "Profile":
      - /url: "#/profile"
    - link "Jobs 1":
      - /url: "#/targets"
    - link "Feedback":
      - /url: "#/feedback"
    - link "Settings":
      - /url: "#/settings"
- main:
  - heading "What CareerOS can do" [level=1]
  - paragraph: When CareerOS opens in Claude, it asks for these permissions. Each one is used only for the features listed with it. You can say no to any of them.
  - list:
    - listitem:
      - heading "Claude" [level=2]
      - term: What uses it
      - definition: Reading your resume, a job posting, a link or your LinkedIn profile into facts you check; the fit read for a job; writing tailored resume lines and LinkedIn edits. Only the text for that task is sent, when you ask for it.
      - term: If you say no
      - definition: Claude reads and writes nothing. You can still add facts and jobs by hand and see the sample, but there is no fit read and no tailored resume.
      - paragraph: "Asked for as: sample"
    - listitem:
      - heading "Storage" [level=2]
      - term: What uses it
      - definition: Keeping your profile, jobs, fit reads, resumes, notes and answers in your own Claude account, so they are there next time.
      - term: If you say no
      - definition: CareerOS can't open, because it has nowhere to keep your data.
      - paragraph: "Asked for as: db"
    - listitem:
      - heading "Your account id" [level=2]
      - term: What uses it
      - definition: Keeping your data under your own account, apart from anyone else. CareerOS uses only the id.
      - term: If you say no
      - definition: CareerOS can't open, because it can't tell which data is yours.
      - paragraph: "Asked for as: user"
    - listitem:
      - heading "Install as an app" [level=2]
      - term: What uses it
      - definition: "\"Install as an app\" in Settings, which opens CareerOS in its own window of the Claude desktop app."
      - term: If you say no
      - definition: CareerOS stays a page in Claude. Everything else works the same.
      - paragraph: "Asked for as: desktop"
    - listitem:
      - heading "Downloads" [level=2]
      - term: What uses it
      - definition: Saving a resume as a Word or PDF file, and saving a backup file, to your device.
      - term: If you say no
      - definition: Files don't save. Your resumes and data stay in CareerOS, where you can still read them.
      - paragraph: "Asked for as: downloads"
    - listitem:
      - heading "Claude's browser" [level=2]
      - term: What uses it
      - definition: Opening a job link or a page you add and reading its text, and reading your own LinkedIn profile when you ask. It only opens and reads pages; it never writes to a site. It works in a chat in the Claude desktop app.
      - term: If you say no
      - definition: Paste the page text instead. Everything else works the same.
      - paragraph: "Asked for as: mcp"
  - paragraph: CareerOS asks for nothing else. It has no server of its own, sends no telemetry, and the people who made it receive none of your data.
  - paragraph:
    - link "See a sample first":
      - /url: "#/sample"
- status
- status
```
