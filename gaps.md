# Gaps

Things Claude guessed, invented or couldn't do. Review and answer the questions.

## Open

| What | Why | Question |
| --- | --- | --- |
| `color.border.strong` is 2.52:1 on the page background | Below the 3:1 needed for meaningful UI boundaries (e.g. input borders). No component uses it yet. | Darken it (e.g. to `gray.500`, about 3.9:1) when the final style is set, or now? |
| Card border `border.subtle` on `surface` is 1.23:1 | Treated as decorative: the card is also set apart by its surface background, so WCAG 1.4.11 doesn't require 3:1. | OK to treat the card border as decorative? |
| Primary disabled label uses `color.text.secondary` | White on the gray disabled background is 1.69:1 and hard to read. Disabled controls are exempt from contrast rules, but a readable label is nicer. I reused an existing role instead of adding `color.text.disabled`. | Keep, or add a dedicated `color.text.disabled` semantic token? |
| Focus doesn't change button colors (no `focus` state tokens) | Focus only adds the ring; the button keeps its default colors on focus. | OK, or should focus also change the background? |
| `button.font-family` added | Not in the approved token list, but the native `<button>` doesn't inherit the page font, so it needs one. It references `font.family.body`. | None. Logged because it wasn't in the plan. |
| `/dev` page has two `<h1>`s | The page title plus the "Level 1 heading" sample. Only matters on this temporary page. | None. Step 4에서 Storybook으로 대체 후 삭제. |
| `/dev` page layout uses `calc(var(--space-24) * 3)` for the card column width | No layout or container-width tokens exist yet. Page CSS uses semantic and primitive tokens directly. | Add layout tokens (content width, columns) in Step 5 with the real pages? |
| Card media uses `width: 100%; height: auto` | Reset values for images, allowed by the reset exception (`auto` is not in the list but works the same way). | OK to treat `auto` as a reset value? |
| `data-theme` must be set on `<html>` | Component tokens like `--button-primary-background-default: var(--color-interactive-default)` resolve on `:root`. Setting `data-theme="dark"` on a subtree would not switch component colors. | Fine, since the switching method is a deferred decision anyway? |
| Hover is not shown statically on `/dev` | Hover and focus need a pointer or keyboard; the page says "hover and press Tab". Storybook (Step 4) can force states. | None. |

## Step 3 contrast check (light mode, current temporary values)

Rules: text 4.5:1, large text 3:1, non-text UI (focus ring, control borders) 3:1, disabled exempt. Calculated with the WCAG relative-luminance formula from the token hex values.

| Kind | Foreground | Background | Ratio | Needed | Result | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| text | `text.primary` (#171717) | `background.page` (#ffffff) | 17.93:1 | 4.5:1 | ✓ pass | Body text |
| text | `text.primary` (#171717) | `background.surface` (#f7f7f7) | 16.73:1 | 4.5:1 | ✓ pass | Body text on Card |
| text | `text.primary` (#171717) | `background.subtle` (#ededed) | 15.31:1 | 4.5:1 | ✓ pass | |
| text | `text.secondary` (#5c5c5c) | `background.page` (#ffffff) | 6.69:1 | 4.5:1 | ✓ pass | Text tone=secondary |
| text | `text.secondary` (#5c5c5c) | `background.surface` (#f7f7f7) | 6.24:1 | 4.5:1 | ✓ pass | Secondary text on Card |
| text | `text.secondary` (#5c5c5c) | `background.subtle` (#ededed) | 5.71:1 | 4.5:1 | ✓ pass | |
| text | `text.on-interactive` (#ffffff) | `interactive.default` (#2f5bb3) | 6.43:1 | 4.5:1 | ✓ pass | Primary button |
| text | `text.on-interactive` (#ffffff) | `interactive.hover` (#24478c) | 8.92:1 | 4.5:1 | ✓ pass | Primary button hover |
| text | `interactive.default` (#2f5bb3) | `background.page` (#ffffff) | 6.43:1 | 4.5:1 | ✓ pass | Secondary button |
| text | `interactive.default` (#2f5bb3) | `background.surface` (#f7f7f7) | 6.00:1 | 4.5:1 | ✓ pass | Secondary button inside Card |
| text | `interactive.hover` (#24478c) | `background.subtle` (#ededed) | 7.62:1 | 4.5:1 | ✓ pass | Secondary button hover |
| text | `accent.default` (#3b6fd6) | `background.page` (#ffffff) | 4.74:1 | 4.5:1 | ✓ pass | Accent as text (if used) |
| non-text | `focus.ring` (#3b6fd6) | `background.page` (#ffffff) | 4.74:1 | 3:1 | ✓ pass | Focus ring |
| non-text | `focus.ring` (#3b6fd6) | `background.surface` (#f7f7f7) | 4.42:1 | 3:1 | ✓ pass | Focus ring inside Card |
| non-text | `interactive.default` (#2f5bb3) | `background.page` (#ffffff) | 6.43:1 | 3:1 | ✓ pass | Secondary button border |
| non-text | `border.strong` (#a3a3a3) | `background.page` (#ffffff) | 2.52:1 | 3:1 | ✗ fail | Strong border (not used yet) |
| non-text | `border.subtle` (#e0e0e0) | `background.surface` (#f7f7f7) | 1.23:1 | 3:1 | ✗ fail (decorative) | Card border |
| disabled | `text.secondary` (#5c5c5c) | `interactive.disabled` (#c7c7c7) | 3.96:1 | — | exempt | Primary disabled |
| disabled | `interactive.disabled` (#c7c7c7) | `background.page` (#ffffff) | 1.69:1 | — | exempt | Secondary disabled |

Dark mode is not checked: dark values are a copy of light.

Keyboard check (browser pane, `/dev`): Tab moves focus to the first Button (`:focus-visible` true) and shows a 2px solid `#3b6fd6` ring with a 2px offset. The next Tab skips disabled buttons. Measured heights: md 44px, sm 32px.

## Resolved

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| No semantic tokens for spacing, radius, motion | Step 3에서 컴포넌트와 함께 만들기 | 해결됨 (`tokens/semantic/spacing.json`, `shape.json`, `motion.json`) | Created together with the components. |
| No "text on interactive" color | Step 3에서 `color.text.on-interactive` 만들기 | 해결됨 (light and dark color files) | Used by the primary Button label. |
| Whole card as a link | Don't build it now | 해결됨 (deferred in `docs/decisions.md`) | Card stays a static container. |
| Temporary `/dev` page | Step 4에서 Storybook으로 대체 후 삭제 | 해결됨 (recorded in `docs/decisions.md`) | The page is `noindex`. |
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
