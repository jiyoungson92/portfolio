# Gaps

Things Claude guessed, invented or couldn't do. Review and answer the questions.

## Open

| What | Why | Question |
| --- | --- | --- |
| Metadata title is still "Create Next App" | Step 1 didn't ask for any content. | What title and description should the site use? |

## To do (decided, not done yet)

| What | Decision | Why |
| --- | --- | --- |
| `@types/node` is `^20` but Node is 26.13.1 | Bump to `^26` | Matching the real Node version is cleaner. Minor issue. |
| Homebrew Node 26.5.0 installed alongside nvm | Check dependents first, remove only if none | Other Homebrew packages may depend on `node`. |
| Git identity is set for this repo only | Set it globally too | Personal laptop, so it's easier for future projects. |

## Resolved

| What | Decision | Why |
| --- | --- | --- |
| `CLAUDE.md` starts with `@AGENTS.md` | Keep as is | Matches the layered context agreed earlier. |
| No `globals.css` (`--empty` starter) | No global CSS until Step 2 | Tokens have to exist first. |
| `"engines": { "node": ">=26.13.1 <27" }` in package.json | Keep | A deterministic, mechanical guard against the wrong Node version. |
| ESLint 9 deprecation warning on install | Leave as is | It goes away when Next.js updates. |
| Cache Components and `partialPrefetching` on in `next.config.ts` | Keep for now | Effects aren't fully known; start from the defaults for a static portfolio and revisit if problems appear. |
| Folder README wording | Keep as is | Will be polished in Step 5. |
| All Step 1 files in the single initial commit on `main` | Keep as is | This is the usual approach. |
