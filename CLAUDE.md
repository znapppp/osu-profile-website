## Git and GitHub identity

- Commit as the repository owner: `git config user.name znap` and `git config user.email withjrp@gmail.com`. Check both before the first commit of a session, and set `git config commit.gpgsign false` if the configured signing key is not the owner's.
- Don't put the name "claude" in commit messages, branch names, or PR titles and descriptions. Leave out `Co-Authored-By`, session links, and "Generated with" lines.
- Name branches by type and topic, such as `fix/dependency-audit` or `chore/update-config`.
- Work on a branch, never directly on `main` (merging to `main` deploys the site).
- Don't open PRs from a cloud session: GitHub marks them as created through an app. Push the branch, then give the owner the compare link with a title and description to paste.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on znapppp/osu-profile-website via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
