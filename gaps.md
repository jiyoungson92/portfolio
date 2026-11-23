# Gaps

Things Claude guessed, invented or couldn't do. Review and answer the questions.

## Open

| What | Why | Question |
| --- | --- | --- |
| **모든 primitive는 임시 값, 스타일 확정 후 교체 예정** (all primitives are temporary) | Final style isn't decided. Values are neutral placeholders I picked (grays `#ffffff`→`#000000`, one blue, system fonts, 12–48px type, 4px spacing, 150/250/400ms). | None for now. Replace after the first loop (see `docs/decisions.md`). |
| Dark mode values are a copy of light | Empty `$value` breaks the Style Dictionary build, so `color.dark.json` copies every light reference. Switching to `data-theme="dark"` changes nothing yet. | When should dark values be designed? Before or after the final style? |
| Dark mode is switched only by `[data-theme="dark"]` | There's no `prefers-color-scheme` handling and no toggle UI yet. | Should the site follow the OS setting, offer a toggle, or both? |
| Accent hue is blue | You asked for one neutral point color; the hue is my pick. | Fine as a placeholder? |
| No semantic tokens for spacing, radius, motion | Role names (e.g. section gap) make more sense once components exist. Primitives are used directly until then. | Create them in Step 3 with the component tokens? |
| No "text on interactive" color (e.g. button label) | Not in your list. Buttons in Step 3 will probably need one. | Add `color.text.on-interactive` in Step 3? |
| Dimensions output in `px`, not `rem` | DTCG `"16px"` strings pass through the `css` transform group unchanged. `rem` would respect browser font-size settings. | Keep px, or switch type/spacing to rem? |
| `tokens.css` is committed and not rebuilt automatically | So the app works without a build step. `npm run dev`/`build` don't run `npm run tokens` first. | Add a `predev`/`prebuild` hook later? |
| Expected build warning in the dark pass | "filtered out token references were found": the dark block refers to primitives defined in `:root`, which is intended. | OK to leave the warning? |
| `npm audit`: 4 moderate warnings via Style Dictionary | They come from its bundled `glob`/`minimatch` (a denial-of-service issue with crafted glob patterns). It's a dev-only build tool that reads our own files. `npm audit fix --force` would downgrade to Style Dictionary 3, so I didn't run it. | OK to wait for an upstream fix? |
| `margin: 0` on `body` in `globals.css` | A browser reset, not a design value, so it doesn't use a token. | OK as an exception to "no hard-coded spacing"? |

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
