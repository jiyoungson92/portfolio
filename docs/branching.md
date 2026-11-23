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

- 무료 비공개 저장소라 GitHub이 머지를 막지 못함. **CI가 실패한 PR은 머지하지 않는다.** (On this free private repo GitHub can't block merges, so a PR with failing CI is not merged.)
- **Claude는 CI가 실패한 상태에서 머지를 권하지 않는다.** (Claude never suggests merging while CI is failing.)
- What CI runs: `docs/checks.md`.

## Who does what

| Action | Who |
| --- | --- |
| Commit on the work branch | Claude |
| **Push** a branch | Only after the owner says so |
| **Open a PR** | Only after the owner says so |
| **Merge** | The owner, on GitHub |
| Rewrite pushed history, force-push | Never without explicit permission |
