# Security

CareerOS holds people's resumes, job searches and answers about things like work authorization, so we take reports seriously.

## Report a problem privately

Use GitHub's private report form: open the [Security tab](https://github.com/kmanicka/CareerOS/security) and choose **Report a vulnerability**. Only the maintainer sees it. Please don't open a public issue for a security problem.

Include what you found, how to reproduce it, and what someone could do with it. Don't include anyone's real resume or personal details; the fictional "Jordan Rivera" fixtures in `app/fixtures/` are there for examples.

You'll get a reply within a week. Once a fix is released, we'll credit you in the release notes unless you'd rather we didn't.

## What counts

- Anything that sends a person's CareerOS data somewhere they didn't choose, or lets someone else read it.
- Ways around the honesty checks that make a resume line say more than the person's facts.
- Text in a resume, job posting or web page that makes Claude act on it as an instruction.
- App files running that the plugin page didn't pin (see `docs/RELEASING.md`).

## If the secret scan fires

CI's `secrets` job runs [gitleaks](https://github.com/gitleaks/gitleaks) (rules in `.gitleaks.toml`) on every push: a branch's own commits, and the whole history on `main`. If it finds a key or token:

1. **Rotate the key first.** Revoke it where it was issued (for `ANTHROPIC_API_KEY`, the Claude Console) and make a new one. Once pushed, treat it as public: removing it later doesn't undo that.
2. Then remove it from the branch, and keep the new key in an environment variable or a CircleCI context, never in a file in the repository.
3. If the finding isn't a secret, add an allow rule to `.gitleaks.toml` that is as narrow as possible, with a comment saying why.

## Supported versions

Only the latest release gets fixes. Update the plugin, then ask Claude to "update CareerOS".
