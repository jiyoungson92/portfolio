# Gaps

Things Claude guessed, invented or couldn't do. Review and answer the questions.

| What | Why | Question |
| --- | --- | --- |
| `CLAUDE.md` starts with `@AGENTS.md` | You chose to keep create-next-app's AGENTS.md and link it. `next dev` rewrites its Next.js block. | OK that CLAUDE.md is now "your 4 rules + Next.js agent rules"? |
| Used the `--empty` starter | Default starter has hard-coded colors/fonts. The empty one had no CSS, fonts or colors, so nothing needed removing. | None. Confirm you want no `globals.css` until Step 2? |
| Added `"engines": { "node": ">=26.13.1 <27" }` to package.json | Not requested. Matches `.nvmrc` so npm warns on the wrong Node. | Keep it, or rely on `.nvmrc` only? |
| `@types/node` is `^20` but Node is 26.13.1 | create-next-app's default; I didn't change it. | Bump `@types/node` to `^26`? |
| ESLint 9 shows a deprecation warning on install | eslint-config-next 16.4.6 still pins ESLint 9. | Leave as is until Next.js updates? |
| Cache Components and `partialPrefetching` are on in `next.config.ts` | create-next-app 16.4.6 defaults; you didn't specify. | Keep these Next.js defaults? |
| Metadata title is still "Create Next App" | No content was asked for in Step 1. | What title/description should the site use? |
| nvm installed alongside Homebrew Node 26.5.0 | nvm adds loader lines to `~/.zshrc` and its default (26.13.1) wins in new shells. | Uninstall Homebrew `node` to avoid confusion? |
| Git identity set for this repo only (Jiyoung Son / personal email) | No global git identity existed; you chose repo-only. | Set it globally too? |
| Folder README wording | Written by me from your one-line purposes. | Any changes to how tokens/, src/components/, docs/ are described? |
| All Step 1 files are in the single initial commit on `main` | Nothing exists before an initial commit, so it can't come from a branch. | OK, or start future steps from an empty first commit? |
