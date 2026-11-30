# 61-new-welcome

New graduate, or new to the country: after the welcome button and "India".

Address: `#/c/conv_start`. Viewport 1280px. Screenshot: 61-new-welcome.png (not committed).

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
  - navigation "Main":
    - link "Today":
      - /url: "#/today"
    - link "Profile":
      - /url: "#/profile"
    - link "Jobs":
      - /url: "#/targets"
    - link "Feedback":
      - /url: "#/feedback"
    - link "Settings":
      - /url: "#/settings"
- main:
  - heading "Getting started" [level=1]
  - paragraph: Career coach
  - button "Conversation options"
  - switch "Show checks"
  - text: Show checks
  - log "Conversation":
    - article "Career coach":
      - text: Career coach
      - button "About the Career coach"
      - paragraph: I’m the Career coach. Unlike a general chat, CareerOS shows where each fact came from, checks what it says against them, says plainly when to skip, and keeps your jobs and plans in one place. What you choose here stays in your Claude account. Before anything else, how are things right now?
      - group "Before anything else, how are things right now?":
        - button "Laid off or made redundant" [disabled]
        - button "Still working and looking" [disabled]
        - button "Changing fields" [disabled]
        - button "Coming back after a break" [disabled]
        - button "Leaving the military" [disabled]
        - button "New graduate, or new to the country" [disabled] [pressed]
        - button "Something else" [disabled]
        - button "It’s been hard" [disabled]
      - paragraph: Written by CareerOS from your facts
    - article "Career coach":
      - text: Career coach
      - button "About the Career coach"
      - paragraph: Starting out, or starting again in a new country, is a lot. We can go one step at a time. Where are you searching? I ask once. It sets what I say about work permits, pay and support.
      - group "Where are you searching? I ask once. It sets what I say about work permits, pay and support.":
        - button "United States" [disabled]
        - button "United Kingdom" [disabled]
        - button "Canada" [disabled]
        - button "India" [disabled] [pressed]
        - button "Australia" [disabled]
        - button "Somewhere else" [disabled]
      - paragraph: Written by CareerOS from your facts
    - article "Career coach":
      - text: Career coach
      - button "About the Career coach"
      - paragraph: For now I can read only postings in English. Country-specific help is limited outside the US, the UK and Canada, and I’ll say so when it is.
      - paragraph: Leave out patient details, ID numbers and anything you’d not share with an employer. When you are ready, I can read your resume and add what I find to your profile, for you to confirm.
      - group "When you are ready, I can read your resume and add what I find to your profile, for you to confirm.":
        - button "Add my resume"
        - button "See a sample first"
        - button "Just ask a question"
      - paragraph: Written by CareerOS from your facts
  - text: Message
  - textbox "Message":
    - /placeholder: Paste a job, or pick one of the steps above
  - button "Attach a file"
  - text: Enter to send · Shift+Enter for a new line
  - button "Send"
  - button "Resume file"
- status
- status
```
