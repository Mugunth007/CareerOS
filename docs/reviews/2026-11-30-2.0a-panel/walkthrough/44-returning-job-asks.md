# 44-returning-job-asks

The returning route: the Acme job read, its deal-breaker questions before the fit read.

Address: `#/c/conv_DSiMSeTdCPVKaCUn`. Viewport 1280px. Screenshot: 44-returning-job-asks.png (not committed).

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
  - heading "Acme · Senior Product Manager, Payments" [level=1]
  - paragraph: Career coach
  - button "Conversation options"
  - switch "Show checks"
  - text: Show checks
  - log "Conversation":
    - article "Career coach":
      - text: Career coach
      - button "About the Career coach"
      - paragraph: This conversation is about this job. Its fit read, and anything else about it, stays here.
      - group "Acme · Senior Product Manager, Payments":
        - text: Job
        - heading "Acme · Senior Product Manager, Payments" [level=3]
        - paragraph: Chicago, IL (hybrid, 2 days in office) · $150,000 - $180,000 plus bonus
        - list "Must-haves":
          - listitem: Legally authorized to work in the United States without sponsorship Must-have
          - listitem: 5 or more years in product management Must-have
          - listitem: Experience shipping payments or billing software Must-have
        - list "Nice to have":
          - listitem: Comfort with SQL and dashboards Nice to have
        - group: What does this mean?
        - button "Read my fit"
        - button "Open Acme · Senior Product Manager, Payments in Details": Open
        - button "Remove Acme · Senior Product Manager, Payments": Remove
      - paragraph: Claude read this, then code checked it
    - article "Career coach":
      - text: Career coach
      - button "About the Career coach"
      - paragraph: Before your fit read, a question or two only you can answer.
      - group "What Acme asks first":
        - text: Questions for this job
        - heading "What Acme asks first" [level=3]
        - group "Will you need them to sponsor you?":
          - paragraph: Will you need them to sponsor you?
          - paragraph: "Doesn’t sponsor: “You must be legally authorized to work in the United States without sponsorship”"
          - 'button "Yes: Will you need them to sponsor you?"': "Yes"
          - 'button "No: Will you need them to sponsor you?"': "No"
        - group "Are you authorised to work in the UK?":
          - paragraph: Are you authorised to work in the UK?
          - paragraph: "Acme asks: Legally authorized to work in the United States without sponsorship"
          - 'button "Yes: Are you authorised to work in the UK?"': "Yes"
          - 'button "Yes, with adjustments: Are you authorised to work in the UK?"': Yes, with adjustments
          - 'button "No: Are you authorised to work in the UK?"': "No"
        - 'group "Acme lists this: Chicago, IL (hybrid, 2 days in office)"':
          - paragraph: "Acme lists this: Chicago, IL (hybrid, 2 days in office)"
          - paragraph: Can you work there, on those terms?
          - 'button "Yes: Acme lists this: Chicago, IL (hybrid, 2 days in office)"': "Yes"
          - 'button "Yes, with adjustments: Acme lists this: Chicago, IL (hybrid, 2 days in office)"': Yes, with adjustments
          - 'button "No: Acme lists this: Chicago, IL (hybrid, 2 days in office)"': "No"
        - group "Acme pays $150,000 - $180,000 plus bonus":
          - paragraph: Acme pays $150,000 - $180,000 plus bonus
          - paragraph: Is that at or above the lowest pay you’d take?
          - 'button "Yes: Acme pays $150,000 - $180,000 plus bonus"': "Yes"
          - 'button "Yes, with adjustments: Acme pays $150,000 - $180,000 plus bonus"': Yes, with adjustments
          - 'button "No: Acme pays $150,000 - $180,000 plus bonus"': "No"
        - paragraph: Your answer carries over to other jobs that ask the same, and never goes on your resume.
        - paragraph: Yes, with adjustments, counts as yes for this job only. You don’t need to say what they are.
        - group: What does this mean?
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
