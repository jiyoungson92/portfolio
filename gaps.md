# Gaps

Things Claude guessed, invented or couldn't do. Review and answer the questions.

## Open

| What | Why | Question |
| --- | --- | --- |

## To do (decided, not done yet)

| What | Decision | Why |
| --- | --- | --- |
| No semantic tokens for spacing, radius, motion | Step 3에서 컴포넌트와 함께 만들기 | Role names make more sense once components exist. |
| No "text on interactive" color (e.g. button label) | Step 3에서 `color.text.on-interactive` 만들기 | Buttons in Step 3 will need it. |

## Resolved

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| **모든 primitive는 임시 값, 스타일 확정 후 교체 예정** (all primitives are temporary) | 그대로 유지 (keep) | 해결됨 | Replace after the first loop; tracked in `docs/decisions.md`. |
| Dark mode values are a copy of light | 그대로 유지 (keep) | 해결됨 | An empty `$value` breaks the build. Real dark values come when dark mode is designed. |
| Accent hue is blue | 그대로 유지 (keep) | 해결됨 | Placeholder until the final style. |
| How dark mode is switched (only `[data-theme="dark"]` for now) | Added to the deferred decisions | 해결됨 (`docs/decisions.md`) | Decide when dark values are designed. Candidate: follow the OS setting by default, with a toggle to override. |
| Dimensions were output in px | Font size and spacing in rem, line height as a unitless ratio, small values (radius, border widths) in px | 해결됨 (`size/px-to-rem-scales` in `scripts/build-tokens.mjs`, rules in `docs/tokens.md`) | rem follows the browser font-size setting. JSON stays in px for easy comparison with Figma. |
| `tokens.css` wasn't rebuilt automatically | Add `predev` / `prebuild` running `npm run tokens` | 해결됨 (`package.json`) | Generated CSS can't drift from the JSON. |
| Expected build warning in the dark pass | Leave it; explain in docs | 해결됨 (`docs/tokens.md`) | The dark block's semantic colors refer to primitives defined in `:root`. |
| `npm audit`: 4 moderate warnings via Style Dictionary | Wait for an upstream fix; don't use `--force` | 해결됨 | `--force` would downgrade to Style Dictionary 3. |
| `margin: 0` on `body` in `globals.css` | Allowed. Exception added to the CLAUDE.md hard-coding rule | 해결됨 (`CLAUDE.md`) | Reset values like 0, none, inherit, 100% aren't design values. |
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
