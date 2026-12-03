# Gaps archive

Resolved items and past check results moved out of `gaps.md` (Step 5). Open questions stay in `gaps.md`; current rules are in the topic docs.

## Resolved items (Step 8.2a public repository)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| No LICENSE file | No license: all rights reserved, the code can be viewed for reference only | 해결됨 (Step 8.2a review) | Code and design (shapes, tokens) can't be separated (`docs/decisions.md` → 라이선스). |

## Resolved items (Step 8.1 page foundation)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Spacing multiples stay inline (`calc(var(--space-24) * 3)`) | Resolved by the layout tokens: the story frames and token-doc columns use layout/size token classes | 해결됨 (feat/page-foundation) | Layout tokens exist now (`docs/layout.md`). |
| Page side padding on mobile (20px vs the spec's 18px) | 16px: `layout.page.padding-x.mobile` → `space.4` | 해결됨 (Step 8.1 review) | Owner's choice; stays on the 4px scale. |
| Selected look in the reading controller | Keep: selected preset ink-filled, puck in `color.shape.1` (ultramarine) | 해결됨 (Step 8.1 review) | Owner approved. |
| Button `text` variant look | Keep: ink, underlined, ultramarine on hover | 해결됨 (Step 8.1 review) | Owner approved; the hero version stays open in `gaps.md`. |
| Controller on mobile: collapse on outside tap | Yes: tapping the scrim outside the bottom sheet collapses it | 해결됨 (Step 8.1 review) | Owner's choice (spec §10). |
| Reading map label "More work" on case pages | Removed: the map reads Selected / Recent / All everywhere; `ReadingController` has no `context` prop | 해결됨 (Step 8.1 review) | Owner: one label set and one Figma component. |
| Mobile controller sheet: modal or not | Modal for the keyboard below `breakpoint.desktop`: Tab and Shift+Tab cycle inside the sheet while it is open; the desktop panel stays non-modal. Play tests `MobileSheetTrapsFocus` and `DesktopPanelIsNonModal`. | 해결됨 (Step 8.1 review) | Owner's choice. |
| Hero version of the Ask text button | Built with the Step 8.3 hero composition (`docs/decisions.md`) | 해결됨 (Step 8.1 review, deferred) | Owner's choice. |
| `fsevents` install script not approved | Not approved; left as is (like esbuild) | 해결됨 (feat/page-foundation) | Everything builds without it. |

## Resolved items (Tailwind)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Tailwind class names are long (`text-color-text-primary`) | Keep them; no aliases | 해결됨 (`docs/naming.md` → Tailwind classes) | One naming system: token, CSS variable, Figma variable and class share one name. |
| `hover:` applied on touch too (custom variant) | Tailwind's default: only on devices that can hover | 해결됨 (override removed; comparison: desktop 41/41 identical, touch loses only hover looks) | |
| Preflight not imported | First task of Step 8, checked with the comparison tool | 보류 (`docs/decisions.md`) | |
| `transition-colors` transitions more properties | OK as is | 해결됨 | No visible difference. |
| Primitive tokens also get classes | Keep the classes; components and pages may not use them | 해결됨 (hard-coded check: tier rule) | Stories and token docs still need primitives. |

## Resolved items (Final style)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| `color.shape.1`–`4` had temporary values (blue.500, blue.700, gray.900, gray.400) | ultramarine, vermilion, lemon, viridian from the style board | 해결됨 (feat/style) | The owner's final style board. Decorative, so exempt from text contrast. |
| `color.warm.200` / `color.warm.300` derived (paper mixed 5% / 15% toward muted) | Keep #ece5d7 and #dfd6c8 | 해결됨 (feat/style) | Confirmed by the owner; contrast passes. |
| Figma used Inter as a stand-in for the system font stack | Figma uses the same fonts as code: Chelsea Market, Bricolage Grotesque, Inter | 해결됨 (feat/style) | Code now loads real web fonts with next/font. |

## Resolved items (Shapes)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Sun spin and pebble color-cycle clicks | Mouse/touch only | 해결됨 (built; rule in `docs/accessibility.md` → Decorative interactions) | Pure delight with no information or function; a function would require a `<button>`. |
| `ribbon` at 16px reads as a thin line | Minimum-size rule, no small version | 해결됨 (`docs/shapes.md`: ribbon only at 24px or more; removed from the 16px story) | |
| Shape and Pattern missing in Figma | Shape synced as a component set; Pattern kept code-only | 해결됨 (Figma: 9 new variables + Shape set; `checks/known-differences.json`: pattern-component, shape color/size/playful props) | Pattern is generated from a seed; a Figma copy would freeze one seed. |

## Resolved items (Step 6)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Whether to commit `manifests/figma-manifest.json` | 커밋하기로 결정 (commit it) | 해결됨 (first export committed on `feat/figma`) | How often to refresh it is part of the Step 7 contract. |
| Figma `Semantic` has only the `light` mode (Starter plan) | Keep light only | 해결됨 (added to the dark-mode item in `docs/decisions.md`) | Decide again together with the plan when dark values are designed. |
| claude.ai Figma connector off by default | Keep it off for this project | 해결됨 (reason in `docs/figma.md`) | Keeps the personal and company accounts from mixing. |
| Reduced motion not applied to Button's hover color transition | Keep color transitions | 해결됨 (criterion in `docs/accessibility.md`) | Reduced motion turns off movement (position, size, rotation), not color or opacity changes. |

## Resolved items (Step 5)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Root `README.md` was the create-next-app default | Rewrite: short human intro, how to run, links to `CLAUDE.md` and `docs/` | 해결됨 | No rules repeated in it. |
| No `prefers-reduced-motion` policy | Principle only: reduce → turn off non-essential motion | 해결됨 (`docs/accessibility.md`; `docs/motion.md` links to it) | Concrete motion values are still not decided. |
| Branch prefixes and commit format in `docs/branching.md` | Confirmed as written | 해결됨 (`docs/decisions.md`) | |
| Alt-text rule for meaningful images | Keep | 해결됨 (`docs/accessibility.md`) | |
| `add-component` skill ran automatically on a matching request | Only when typed as `/add-component` (`disable-model-invocation: true`) | 해결됨 (`docs/decisions.md`) | |

## Resolved items (Steps 1–4)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| `accent.default` failed 4.5:1 as normal text on surface (4.42) and subtle (4.05) | Darken so it passes on page, surface and subtle | 해결됨 (Step 4: `{color.blue.500}` → `{color.blue.600}`, now 6.43 / 6.00 / 5.49:1; rule added to `docs/naming.md`) | Changed the semantic reference, not the primitive, so the focus ring (`blue.500`) stays as it was. Accent now has the same value as `interactive.default`. |
| Docgen switched to `react-docgen` | Keep | 해결됨 (reason recorded in `docs/decisions.md`) | The manifest shows the real import path and all props. |
| `@import` JSDoc tags and explicit Button `type` / `disabled` props added | Keep | 해결됨 | Documented in `docs/components.md`. |
| Card's manifest `import` also lists Button, Heading, Text | 그대로 (keep) | 해결됨 | Its stories render those components. |
| a11y addon doesn't check docs pages (Foundations/Tokens) | 그대로; a token-pair contrast script is a Step 7 deterministic-check candidate | 해결됨 (recorded in `docs/decisions.md`) | |
| `.mcp.json` storybook server needs approval | Approve when Claude Code asks | 해결됨 | No change needed. |
| npm skipped `esbuild`'s install script | 승인하지 말고 그대로 (don't approve) | 해결됨 (recorded in `docs/decisions.md`) | Storybook and Vite work without it. |
| npm audit warnings from Storybook's dependencies | Wait for upstream fixes, no `--force` | 해결됨 | Same policy as Step 2. |
| Storybook telemetry on by default | Turn it off | 해결됨 (`core.disableTelemetry: true` in `.storybook/main.ts`) | |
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

## Step 4 accessibility check (addon-a11y / axe-core 4.14.1)

Ran axe on every story with the addon's default config (`region` rule off). Hover and focus states were included through the pseudo-states stories.

| Component | Stories checked | Violations | Incomplete | Notes |
| --- | --- | --- | --- | --- |
| Button | Primary, Secondary, Small, Disabled, Hover, Focus Visible, All States | 0 | 0 | All States first had `empty-table-header` (minor) from the empty corner cell of the story's own table. I changed that cell to `<td>`, and the Accessibility panel now shows "No accessibility violations found." |
| Heading | Default, Levels, Sizes, Level Differs From Size | 0 | 0 | |
| Text | Default, Secondary, All Sizes And Tones, Inline Span | 0 | 0 | |
| Card | Without Media, With Media, Article With Actions, In A List | 0 | 0 | |

axe doesn't flag disabled buttons for contrast; they are exempt, as in the Step 3 table.


## Step 3–4 contrast check (snapshot; current table is in docs/accessibility.md)

Rules: text 4.5:1, large text 3:1, non-text UI (focus ring, control borders) 3:1, disabled exempt. Calculated with the WCAG relative-luminance formula from the token hex values. Recalculated after `border.strong` → `gray.500` and the new `color.text.disabled`.

| Kind | Foreground | Background | Ratio | Needed | Result | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| text | `text.primary` (#171717) | `page` / `surface` / `subtle` | 17.93 / 16.73 / 15.31 | 4.5:1 | ✓ pass | Body text, headings |
| text | `text.secondary` (#5c5c5c) | `page` / `surface` / `subtle` | 6.69 / 6.24 / 5.71 | 4.5:1 | ✓ pass | Text tone=secondary |
| text | `interactive.default` (#2f5bb3) | `page` / `surface` / `subtle` | 6.43 / 6.00 / 5.49 | 4.5:1 | ✓ pass | Secondary button label |
| text | `interactive.hover` (#24478c) | `page` / `surface` / `subtle` | 8.92 / 8.32 / 7.62 | 4.5:1 | ✓ pass | Secondary button hover label |
| text | `accent.default` (#2f5bb3, now `blue.600`) | `page` / `surface` / `subtle` | 6.43 / 6.00 / 5.49 | 4.5:1 | ✓ pass (was 4.74 / 4.42 / 4.05 with `blue.500`) | Accent as text |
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

