# Sample

A made-up person and two made-up jobs, at `#/sample`, so a sceptic can see what CareerOS does before uploading anything (#70).

## What it shows
- A neutral "Sample" tag and the title "A sample: Jordan Rivera, made up".
- A note: "This is a sample. Jordan Rivera and both jobs are made up. Nothing here was sent to Claude, and nothing is saved."
- How it was made: "Claude's answers on this page were written ahead of time. CareerOS's code checked them the same way it checks every answer Claude gives you: each resume line against the facts it rests on, and each fit read against the profile."
- "Start with your own resume", at the top and the bottom, goes to `#/start`.
- **Harbor Pay · Senior Product Manager, Billing**: the verdict "Apply" and its reason, what the job asks for with each result ("You have this", "Partly", "New to you") and its note, and the tailored resume laid out as on a real job (name, contact, Professional Summary, Work Experience by position, Skills, Education).
- **Left out by the check**: the one line Claude's answer had that the check refused, struck through and tagged "Left out", with the reason ("A figure in it isn't in the facts this line rests on.") and the fact it rests on. The line says $3M in one quarter; the fact says $2.4M in two quarters.
- **Globex · Group Product Manager, Logistics Platform**: the verdict "Skip this one" with its reason, and what the job asks for.
- **Jordan's profile**: every fact the lines and reads are checked against.

## How it stays honest
- The data is in `features/sample/sampleData.ts`: Jordan Rivera (the same made-up person as the test fixtures, with example.com email and a 555 number), two made-up jobs, and Claude's answers written ahead of time.
- `buildSample()` runs those answers through `checkAnswer` in `ai/task.ts`, the same schema and check every real answer from Claude goes through (`runTask` uses it too), and lays the resume out with `arrange` from `export/resumeModel.ts`. If a check changed, what the sample shows would change with it.
- It never calls Claude, and never reads or writes the person's store: it is worked out in memory each time the screen opens. A person with data sees none of it here, and none of the sample mixes into theirs.
- It opens from Getting started ("See a sample first") and writes nothing; "Start with your own resume" goes back to Getting started (`#/start`), where the person left it.
