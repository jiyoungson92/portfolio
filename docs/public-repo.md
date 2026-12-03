# Public repository

Decision (8.2, `docs/decisions.md`): the code repository goes public. Public cases live here (Keystatic), NDA cases in a separate private repository behind a password set in code. The owner switches visibility; Claude never does.

## Pre-public audit (Step 8.2a, 2026-12-03)

Scope: every commit on every branch (52 commits, 41 without merges) plus the working tree.

How:
- **Secrets**: gitleaks 8.30.1, `gitleaks git --redact .` (history) and `gitleaks dir` (working tree, including ignored folders).
- **Personal info and company content**: `git log --all -p` searched for absolute paths (`/Users/`, `/home/`), e-mail addresses, phone numbers (Korean and Finnish formats), `KONE` and company words (employer, Jira, Confluence, and the Korean words for company and in-house), `NDA` / confidential, Figma file keys; commit author and committer e-mails; files that existed in history but were deleted since; every tracked file under `.claude/` and `.mcp.json`.

### Findings

| # | What | Where (file · first commit) | Now or history only | Risk |
| --- | --- | --- | --- | --- |
| 1 | Secrets (keys, tokens, `.env`) | None found in any commit (gitleaks: 0) | — | None |
| 2 | Absolute path with the Mac user name: `/Users/jiyoung/Projects/portfolio/src/components/…` (4 lines, field `definedInFile`) | `scripts/checks/tests/fixtures/consistent/components.json` · `b21830d` | History only (current file fixed in Step 8.2a) | Low: shows the user name `jiyoung` (already public as the site owner's first name) and the folder layout. No script reads this field. |
| 3 | Figma file URL and file key (`ePLcibJhSHXKaxdAgKdTXS`), personal account, Starter plan | `docs/figma.md` · `15f9b9a` | Now and history | Low: the key alone gives no access; it depends on the file's share setting. If the file's link is set to "Anyone with the link", anyone could open the Library. |
| 4 | Mentions of a separate **work (company) account** for Figma, without a company name | `docs/figma.md`, `docs/decisions.md` · `4f95883` | Now and history | Low: says a work account exists, nothing about the company. |
| 5 | MCP call log with dates and times, citing local Claude Code session logs (`~/.claude/projects/…`) | `docs/figma.md` · `d7b9092` | Now and history | Low: shows working hours and that local logs exist, no content from them. |
| 6 | Name and city ("Jiyoung Son, product designer in Helsinki") | `src/app/layout.tsx`, `design/prototype-spec.md`, stories | Now and history | None: intended public portfolio content. |
| 7 | Commit e-mails | All commits use `…@users.noreply.github.com` (author) or `noreply@github.com` (GitHub merges) | — | None |
| 8 | `KONE` or other company names, internal links, e-mail addresses, phone numbers | Not found in any commit | — | None |
| 9 | `.claude/` | Tracked: only `skills/add-component/SKILL.md` and `skills/sync-check/SKILL.md` (project rules, nothing personal). `settings.local.json` exists locally and was never committed. | — | None now. Gap: it is ignored only by the owner's **global** git ignore (`~/.config/git/ignore`), not by the repo's `.gitignore`. |
| 10 | `.mcp.json` | Only `http://localhost:6006/mcp` (Storybook) | Now | None |
| 11 | Deleted files in history | Only old CSS Modules and the removed `/dev` page | History only | None |
| 12 | gitleaks hits in the working tree | `.compare/*/.chrome-profile/` (Chrome's own preference hashes), `.next/`, `storybook-static/`, `.compare/sb-before/` | Ignored folders, never committed | None (not in the repo) |

### Fixes (owner decisions, Step 8.2a review)

No finding needs a history rewrite: nothing secret is in any commit, and items 2–5 are low risk. History rewrite (`git filter-repo`) changes every commit hash after the first changed one, breaks links to old commits and PRs, and needs a force push to `main`. Recommended only if a real secret is ever found, and then **after** rotating the secret (a rewrite never un-leaks it).

| # | Fix | Effort |
| --- | --- | --- |
| 2 | Change the four `definedInFile` values in the fixture to relative paths (`src/components/Button/Button.tsx`). Leave history as is. Optional: `git filter-repo --replace-text` with `/Users/jiyoung/Projects/portfolio/==>` if you want the user name gone from history too (rewrite: see above). | **Done** (current file; history kept as is) |
| 3 | In Figma, check the Portfolio-DS share setting: link access "Only people invited". Keep the key in the docs (the sync scripts and Claude need it). | **Kept** (owner set the file to "Only people invited") |
| 4, 5 | Keep, or reword to "a separate account" and drop the `~/.claude/projects/…` mention. | Kept (no change asked) |
| 9 | Add `.claude/settings.local.json` to the repo's `.gitignore` so the protection doesn't depend on one computer's global setting. | **Done** |

## GitHub settings

Turned on on 2026-12-03, right after the repository went public (owner's OK; Claude applied them through the GitHub API). Branch protection and rulesets are available on public repositories with a free account. Changing them needs the owner's OK.

**Ruleset `Protect main`** (Settings → Rules → Rulesets; target: default branch `main`, enforcement **Active**, bypass list **empty** so it applies to the owner too):

| Setting | Value | Why |
| --- | --- | --- |
| Restrict deletions | On | `main` can't be deleted |
| Require a pull request before merging | On, required approvals **0** | Every change goes through a PR. 0 because a solo owner can't approve their own PR; 1 would block every merge. |
| Require status checks to pass | On: `Lint, types, build, Storybook, checks` and `Secret scan (gitleaks, full history)` (GitHub Actions) | A red or missing CI blocks the merge (`docs/branching.md` → CI and merging) |
| Require branches to be up to date before merging | On | CI ran on what will actually land |
| Block force pushes | On | History on `main` can't be rewritten |

**Repository settings:**

| Where | Setting | Value | Why |
| --- | --- | --- | --- |
| Settings → Advanced Security | Secret scanning | On | GitHub reports known key formats in the repository |
| Settings → Advanced Security | Push protection | On | GitHub blocks a push that contains a known key format, before it reaches the history; CI gitleaks is the second net |
| Settings → Advanced Security | Dependabot alerts | On | Vulnerable dependencies are reported |
| Settings → Advanced Security | Dependabot security updates, validity checks | **Off** (owner's choice) | |
| Settings → Actions → General | Workflow permissions | Read repository contents | Workflows can't write to the repository |
| Settings → Actions → General | Approval for fork PR workflows | All external contributors | Strangers' PRs can't run workflows without the owner's OK |
| Settings → General | Automatically delete head branches | On | Merged branches disappear on GitHub (local cleanup stays manual) |

**Verified (Step 8.2a):** a direct push of an empty commit to `main` was rejected: "Changes must be made through a pull request", "2 of 2 required status checks are expected", `push declined due to repository rule violations`.
