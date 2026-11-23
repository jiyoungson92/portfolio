# Gaps

Things Claude guessed, invented or couldn't do. Review and answer the questions.

## Open

| What | Why | Question |
| --- | --- | --- |
| `color.accent.default` as normal-size text fails on `surface` (4.42:1) and `subtle` (4.05:1) | Found when re-checking all three backgrounds. It passes on `page` (4.74:1) and passes 3:1 for large text. No component uses it as text yet. | Restrict accent to large text and non-text use (and add a rule to `docs/naming.md`), or darken it now? |
| Docgen switched to `react-docgen` instead of the planned `react-docgen-typescript` | With `react-docgen-typescript` the manifest ignored the `@import` JSDoc tag (it said `from 'portfolio'`, the package name) and dropped the `type` / `disabled` props. With the default `react-docgen` it shows `@/components/Button` and all 4 props with literal types. | OK to keep `react-docgen`? |
| Added a `@import` JSDoc tag to each component, and explicit `type` / `disabled` props on `ButtonProps` | So the manifest gives agents the real import path and documents Button's native props. | None. Logged because it wasn't in the plan. |
| Card's manifest `import` lists Button, Heading and Text too | Its stories render those components inside the card, so Storybook adds their imports. | Fine, or keep Card stories free of other components? |
| The a11y addon doesn't check docs pages (e.g. Foundations/Tokens) | axe only runs in stories. The Tokens page uses token colors on token backgrounds and simple markup. | OK to leave unchecked, or add a story version of the tokens page? |
| `.mcp.json` storybook server needs approval | Project-scope servers show "Pending approval" until you approve them the first time Claude Code starts in this folder. It only works while `npm run storybook` is running. | None. Approve it when Claude Code asks. |
| npm skipped `esbuild`'s install script | npm 11's allowScripts policy. Storybook and Vite still run, because the platform binary comes as a separate package. | Approve it (`npm install-scripts approve esbuild`) or leave it? |
| npm audit: new moderate warnings from Storybook's dependencies | Dev-only tools. Same policy as before: wait for upstream fixes, no `--force`. | None. |
| Storybook shows a "Storybook 11 beta" banner and an onboarding checklist | Default Storybook UI. Telemetry was off only for my runs (`STORYBOOK_DISABLE_TELEMETRY=1`); it's on by default. | Turn telemetry off in `.storybook/main.ts` (`core.disableTelemetry: true`)? |

## Step 4 accessibility check (addon-a11y / axe-core 4.14.1)

Ran axe on every story with the addon's default config (`region` rule off). Hover and focus states were included through the pseudo-states stories.

| Component | Stories checked | Violations | Incomplete | Notes |
| --- | --- | --- | --- | --- |
| Button | Primary, Secondary, Small, Disabled, Hover, Focus Visible, All States | 0 | 0 | All States first had `empty-table-header` (minor) from the empty corner cell of the story's own table. I changed that cell to `<td>`, and the Accessibility panel now shows "No accessibility violations found." |
| Heading | Default, Levels, Sizes, Level Differs From Size | 0 | 0 | |
| Text | Default, Secondary, All Sizes And Tones, Inline Span | 0 | 0 | |
| Card | Without Media, With Media, Article With Actions, In A List | 0 | 0 | |

axe doesn't flag disabled buttons for contrast; they are exempt, as in the Step 3 table.

## Step 3 contrast check (light mode, current temporary values)

Rules: text 4.5:1, large text 3:1, non-text UI (focus ring, control borders) 3:1, disabled exempt. Calculated with the WCAG relative-luminance formula from the token hex values. Recalculated after `border.strong` → `gray.500` and the new `color.text.disabled`.

| Kind | Foreground | Background | Ratio | Needed | Result | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| text | `text.primary` (#171717) | `page` / `surface` / `subtle` | 17.93 / 16.73 / 15.31 | 4.5:1 | ✓ pass | Body text, headings |
| text | `text.secondary` (#5c5c5c) | `page` / `surface` / `subtle` | 6.69 / 6.24 / 5.71 | 4.5:1 | ✓ pass | Text tone=secondary |
| text | `interactive.default` (#2f5bb3) | `page` / `surface` / `subtle` | 6.43 / 6.00 / 5.49 | 4.5:1 | ✓ pass | Secondary button label |
| text | `interactive.hover` (#24478c) | `page` / `surface` / `subtle` | 8.92 / 8.32 / 7.62 | 4.5:1 | ✓ pass | Secondary button hover label |
| text | `accent.default` (#3b6fd6) | `page` / `surface` / `subtle` | 4.74 / 4.42 / 4.05 | 4.5:1 | ✗ fail on surface, subtle (large text 3:1 ✓) | Accent as text (not used yet) |
| text | `text.on-interactive` (#ffffff) | `interactive.default` / `interactive.hover` | 6.43 / 8.92 | 4.5:1 | ✓ pass | Primary button label |
| non-text | `focus.ring` (#3b6fd6) | `page` / `surface` / `subtle` | 4.74 / 4.42 / 4.05 | 3:1 | ✓ pass | Focus ring |
| non-text | `border.strong` (#808080) | `page` / `surface` / `subtle` | 3.95 / 3.69 / 3.37 | 3:1 | ✓ pass (was 2.52 with gray.400) | UI boundaries |
| non-text | `interactive.default` (#2f5bb3) | `page` / `surface` / `subtle` | 6.43 / 6.00 / 5.49 | 3:1 | ✓ pass | Secondary button border |
| non-text | `interactive.hover` (#24478c) | `subtle` | 7.62 | 3:1 | ✓ pass | Secondary button border, hover |
| decorative | `border.subtle` (#e0e0e0) | `surface` | 1.23 | — | decorative (no requirement) | Card border |
| disabled | `text.disabled` (#5c5c5c) | `interactive.disabled` | 3.96 | — | exempt | Primary disabled label |
| disabled | `interactive.disabled` (#c7c7c7) | `page` | 1.69 | — | exempt | Secondary disabled label and border |

Dark mode is not checked: dark values are a copy of light.

Keyboard check (browser pane, `/dev`): Tab moves focus to the first Button (`:focus-visible` true) and shows a 2px solid `#3b6fd6` ring with a 2px offset. The next Tab skips disabled buttons. Measured heights: md 44px, sm 32px.

## Resolved

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| `color.border.strong` was 2.52:1 on the page background | Fix now: `gray.400` → `gray.500` | 해결됨 (now 3.95 / 3.69 / 3.37:1 on page / surface / subtle) | Semantic rule added to `docs/naming.md`: border.strong은 UI 경계용, 배경 대비 3:1 이상. |
| Card border `border.subtle` on `surface` is 1.23:1 | OK to treat as decorative | 해결됨 | Re-check if the card becomes a link (added to the deferred card-link item in `docs/decisions.md`). |
| Primary disabled label reused `color.text.secondary` | Add `color.text.disabled` | 해결됨 (`button.primary.text.disabled` → `{color.text.disabled}` → `gray.600`) | A dedicated role, so disabled text can change without touching secondary text. |
| Focus doesn't change button colors | Keep | 해결됨 | Focus adds only the ring. |
| `button.font-family` added beyond the plan | Keep | 해결됨 | Native buttons don't inherit the page font. |
| `/dev` page has two `<h1>`s | Keep | 해결됨 (Step 4: page deleted) | The page is deleted in Step 4. |
| No layout tokens (content width, columns) | Step 8에서 실제 페이지를 만들 때 정하기 | 해결됨 (deferred in `docs/decisions.md`) | The /dev page keeps `calc(var(--space-24) * 3)` until then. |
| `auto` wasn't in the reset exceptions | Add it | 해결됨 (`CLAUDE.md` now lists 0, none, inherit, 100%, auto) | Card media uses `height: auto`. |
| `data-theme` must be set on `<html>` | Keep | 해결됨 | Documented in `docs/tokens.md`. |
| Hover not shown statically on `/dev` | Keep | 해결됨 (Step 4: Button Hover, Focus Visible and All States stories force them) | Storybook can force states. |
| No semantic tokens for spacing, radius, motion | Step 3에서 컴포넌트와 함께 만들기 | 해결됨 (`tokens/semantic/spacing.json`, `shape.json`, `motion.json`) | Created together with the components. |
| No "text on interactive" color | Step 3에서 `color.text.on-interactive` 만들기 | 해결됨 (light and dark color files) | Used by the primary Button label. |
| Whole card as a link | Don't build it now | 해결됨 (deferred in `docs/decisions.md`) | Card stays a static container. |
| Temporary `/dev` page | Step 4에서 Storybook으로 대체 후 삭제 | 해결됨 (Step 4: `src/app/dev/` deleted, marked resolved in `docs/decisions.md`) | Storybook replaces it. |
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
