# Gaps

Things Claude guessed, invented or couldn't do. Review and answer the questions.

## Open

| What | Why | Question |
| --- | --- | --- |
| Metadata title is still "Create Next App" | Step 1 didn't ask for any content. | What title and description should the site use? |
| Homebrew Node 26.5.0 not removed | No Homebrew package depends on it, but the `claude` CLI is installed in its global packages (`/opt/homebrew/lib/node_modules/@anthropic-ai/claude-code`). Removing node could break `claude` or its updates. | Keep Homebrew Node? Or reinstall Claude Code another way (e.g. the native installer) first and then remove it? |

## Resolved

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| `@types/node` was `^20` but Node is 26.13.1 | Bump to `^26` | 해결됨 (now `^26.6.6`, `tsc` passes) | Matching the real Node version is cleaner. Minor issue. |
| Git identity was set for this repo only | Set it globally too | 해결됨 (global `user.name` / `user.email` set) | Personal laptop, so it's easier for future projects. |
| `CLAUDE.md` starts with `@AGENTS.md` | Keep as is | 해결됨 | Matches the layered context agreed earlier. |
| No `globals.css` (`--empty` starter) | No global CSS until Step 2 | 해결됨 | Tokens have to exist first. |
| `"engines": { "node": ">=26.13.1 <27" }` in package.json | Keep | 해결됨 | A deterministic, mechanical guard against the wrong Node version. |
| ESLint 9 deprecation warning on install | Leave as is | 해결됨 | It goes away when Next.js updates. |
| Cache Components and `partialPrefetching` on in `next.config.ts` | Keep for now | 해결됨 | Effects aren't fully known; start from the defaults for a static portfolio and revisit if problems appear. |
| Folder README wording | Keep as is | 해결됨 | Will be polished in Step 5. |
| All Step 1 files in the single initial commit on `main` | Keep as is | 해결됨 | This is the usual approach. |
