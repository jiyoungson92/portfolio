# Branching, commits and PRs

## Branches

- Never work on `main` directly.
- Start every task from the latest main: `git switch main && git pull --ff-only && git switch -c <branch>`.
- Branch names: `<type>/<short-kebab-name>`.

| Type | For | Example |
| --- | --- | --- |
| `feat/` | New capability (tokens, components, tooling) | `feat/components` |
| `fix/` | Bug or rule violation | `fix/button-contrast` |
| `docs/` | Docs and context files only | `docs/accessibility` |
| `setup/` | Project setup and config | `setup/scaffold` |

## Commits

- Format: `<type>: <summary>` in English, imperative, lower case. Types: `feat`, `fix`, `docs`, `chore`, `refactor`.
- Optional body: what changed and why, wrapped around 72 characters.
- Commits made by Claude end with `Co-Authored-By: Claude …`.
- Never commit secrets (`.env*`, `.claude/settings.local.json`).

## Pull requests

- One PR per step or task, from its branch into `main`. Title: `Step N: <topic>` for steps.
- Body: the review summary format (see `CLAUDE.md`), plus checks run.
- Run the checks in `docs/architecture.md` before opening it.

## CI and merging

- **GitHub blocks the merge until CI passes.** The `Protect main` ruleset (`docs/public-repo.md` → GitHub settings) requires both CI jobs (`Lint, types, build, Storybook, checks` and `Secret scan (gitleaks, full history)`) to pass on a branch that is up to date with `main`. The bypass list is empty, so this applies to the owner too.
- **`main` only changes through a PR.** A direct push to `main`, a force push and deleting `main` are rejected by GitHub (tested in Step 8.2a: `push declined due to repository rule violations`).
- Required approvals are 0: the owner merges their own PRs.
- If a branch is behind `main`, update it (merge `main` into it, or "Update branch" on the PR) and let CI run again before merging.
- **Claude never suggests merging while CI is failing.**
- What CI runs: `docs/checks.md`.

## Who does what

| Action | Who |
| --- | --- |
| Commit on the work branch | Claude |
| **Push** a branch | Only after the owner says so |
| **Open a PR** | Only after the owner says so |
| **Merge** | The owner, on GitHub |
| Rewrite pushed history, force-push | Never without explicit permission |
