# Gaps

Things Claude guessed, invented or couldn't do. Review and answer the questions.

## Open

| What | Why | Question |
| --- | --- | --- |

## Resolved

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Metadata title was "Create Next App" | Title "Jiyoung Son", description "Product designer based in Helsinki" | 해결됨 (`src/app/layout.tsx`) | The description is temporary and will be polished later. |
| Homebrew Node 26.5.0 alongside nvm | 유지하기로 결정 (keep it) | 해결됨 | The `claude` CLI is installed in its global packages (`/opt/homebrew/lib/node_modules/@anthropic-ai/claude-code`). The project uses nvm Node 26.13.1 via `.nvmrc`. |
| `@types/node` was `^20` but Node is 26.13.1 | Bump to `^26` | 해결됨 (now `^26.6.6`, `tsc` passes) | Matching the real Node version is cleaner. Minor issue. |
| Git identity was set for this repo only | Set it globally too | 해결됨 (global `user.name` / `user.email` set) | Personal laptop, so it's easier for future projects. |
| `CLAUDE.md` starts with `@AGENTS.md` | Keep as is | 해결됨 | Matches the layered context agreed earlier. |
| No `globals.css` (`--empty` starter) | No global CSS until Step 2 | 해결됨 | Tokens have to exist first. |
| `"engines": { "node": ">=26.13.1 <27" }` in package.json | Keep | 해결됨 | A deterministic, mechanical guard against the wrong Node version. |
| ESLint 9 deprecation warning on install | Leave as is | 해결됨 | It goes away when Next.js updates. |
| Cache Components and `partialPrefetching` on in `next.config.ts` | Keep for now | 해결됨 | Effects aren't fully known; start from the defaults for a static portfolio and revisit if problems appear. |
| Folder README wording | Keep as is | 해결됨 | Will be polished in Step 5. |
| All Step 1 files in the single initial commit on `main` | Keep as is | 해결됨 | This is the usual approach. |
