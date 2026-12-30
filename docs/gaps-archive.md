# Gaps archive

Resolved items and past check results moved out of `gaps.md` (Step 5). Open questions stay in `gaps.md`; current rules are in the topic docs.

## Resolved items (work polish)

| What | Resolution |
| --- | --- |
| Tag soft details (mine) | Owner (work polish review): confirmed as built. |
| TL;DR card columns (mine) | Owner (work polish review): confirmed as built. |
| Button overlay and icon-only (mine) | Owner (work polish review): confirmed as built. |
| Pointer label (mine) | Owner (work polish review): confirmed; later the label opens out of the vermilion cursor dot. |
| Work timeline swap details (mine) | Owner (work polish review): confirmed as built. |
| TL;DR closing row (mine) | Owner (work polish review): confirmed as built; copy stays in code. |
| Hand-drawn rail (mine) | Owner (work polish review): confirmed as built. |
| Card linked (mine) | Owner (work polish review): keep `linked` as a prop; a link mode (`href`) on `Card` waits until another page needs clickable cards (`docs/decisions.md` → Whole card as a link). Hover border is the neutral `color.border.hover`. |
| Site-wide pointer cursor (mine) | Owner (work polish review): keep the 16px dot; change only the size token if it feels small in use. Dot: difference blend showing vermilion on the page, 40% larger over clickables, head of the label. |
| Hero word hover colors (mine) | Owner (work polish review): keep `color.interactive.hover-vermilion` / `-viridian` as tokens for large text only; the 3:1 rule in `checks/contrast-pairs.json` guards it. |
| Card copy drafts (mine) | Owner (work polish review): confirmed as built. |
| Tooltip details (mine) | Owner (work polish review): confirmed as built. |
| Work polish details (mine) | Owner (work polish review): confirmed as built. |

## Resolved items (Step 8.5 content migration)

| What | Resolution |
| --- | --- |
| CV link (8.3c) | Owner (8.5): the CV PDF is in `public/cv/cv-jiyoung-son.pdf` (text-based, no phone or address) and `about.cv` points to it. |
| Side projects order (after 8.5) | Owner: jiyoung.work portfolio, FinViz AI, Milo, Laundry machine KPI trees, Ordering tomorrow's meal, Music learning (order 1–6; newest year first). "This portfolio" renamed "jiyoung.work portfolio". |
| Logo visual height (8.5) | Owner (after 8.5): the logos are fine; the Foundation Clinic mark is shrunk to 40px inside its 56px white tile, and every logo gets 4px corners (new `radius.logo` → `radius.sm`). |
| CV link places (after 8.5) | Owner: only under About → Experience, labelled "Download CV" (no brackets); removed from the home Contact links and About → Contact. |
| CV as a button (8.5) | Owner (after 8.5): `/add-component Button link`; "CV (PDF) ↗" is a secondary `sm` Button in link mode, new tab. |
| Company logos (8.3c) | Owner (8.5): logos in `public/images/logos/` (Nordkapp SVG; the others 56px WebP, 2× the 28px slot). Decorative next to the company name: `alt=""`. |

## Resolved items (Step 8.4b case media)

| What | Resolution |
| --- | --- |
| Highlights card outcome size (8.4a) | Owner (8.4b): the outcome uses the body size (Text `md`, ink) on the card; `xl` stays on the case page header. |
| Sokos "+16% rooms sold" moved into the body (8.3a) | Owner (8.4b): the body uses the old site's text; the Impact section says it in the old site's words. |
| Finnair "What I learned" direction B (8.3a) | Owner (8.4b): the old site's Learning text and title are used instead. |
| People in case photos (8.4b) | Owner: OK to publish `40-process` (crew test on board) and `50-learned` (Red Dot team photo). |
| Personal data in a Sokos screen (8.4b) | Owner: the name, email and phone in `solution` are a test account; keep the image as is. |
| Same fact twice after the merge (8.4b) | Owner: the award shows once. The Sokos Grand One sentence (with the award photo slot) moved from Learning to Impact; in Deep dive the summary's award line no longer shows under the numbers (Finnair names Red Dot once, in the Learning photo caption). |
| Case section nav corners (8.4b) | Owner: keep `radius.container` (16px), like the other cards; the pill's 999px stays on the current-section highlight. |
| Case text style review: feature titles, italic, page size description (8.4b) | Owner: keep the 48 → 20px step to feature titles; drop the Grand One italic (done); fix the stale `heading.size.page` descriptions to 40 → 72px (done, no visual change). |
| Case page Impact numbers (8.4b) | Owner chose option B: the hero style (display font, fluid 40 → 80px, ultramarine, like "Let's talk."), 2 × 2 on every screen (80px numbers don't fit 4 in a row). Applies to the Highlights top and the Deep dive Impact section. |
| Feature title size (8.4b) | Owner: keep Heading `item` (20px); no new Heading size. |
| Finnair challenge photo rights (8.4b) | Credited (Photo: Finnair): the owner asked for the credit as the image's caption; no other image gets one. |
| Case facts column and capital labels (8.4b) | Owner: add letter spacing to the capitals. New tokens `font.letter-spacing.wide` (0.07em, primitive) and `font.letter-spacing.caps` (semantic), applied to every capital label (case facts and number labels). |
| Finnair Learning copy (after 8.4b) | Owner: use Appendix A's refined "What I learned" (title "Testing ideas within real constraints", "This project …", constraint examples) instead of the old site's text. |

## Resolved items (Step 8.4a case page template)

| What | Resolution |
| --- | --- |
| Content images use a plain `<img>` (8.2b) | Owner (8.4a): next/image with `sizes`. The build reads each file's size with `image-size` (`src/lib/content.ts`); `sizes` comes from the layout tokens (`src/styles/media-sizes.ts`). Company logos stay a plain `<img>` (gaps row). |
| About case-page layout (8.3c) | Owner (8.4a): case pages use the same 4/8 grid: each body `##` heading left (sticky from the breakpoint), content right (`MarkdocSections`). |
| Case images moved into the body (8.3a) | The `[placeholder]` lines became Image blocks (`{% figure %}`) with empty files and `[placeholder]` alt text, so 8.4b only adds files in the editor. |
| Sokos images still missing (8.2b) | Mapped to the new slots (gaps row "Sokos and Finnair image slots"); the files come in 8.4b. |
| Media formats and size limits (8.4a) | Owner: OK as proposed (images WebP/JPG, ≤ 2400px, ≤ 500 KB; video MP4 H.264, no sound, ≤ 30 s, ≤ 5 MB, poster required). In 8.4b the poster is a frame taken from the video. |
| `sizes` for next/image (8.4a) | Owner: OK. The token build writes `src/styles/media-sizes.ts`. |
| Protected summary page (8.4a) | Owner: keep the "Ask for the full story" link; the slot wording is OK. |
| Sokos and Finnair image slots (8.4a) | Owner's rule: at most one image or video per section, per key decision and per feature (e.g. 3 features → up to 3); all optional except the cover; an optional award photo slot in What I learned; a decision may use an image, video or GIF (converted to MP4). Sokos lost its second challenge image and decision 1's extra image and video; decision 1 in both cases holds the screen recording that the home card shows ("Show in Highlights"). The content check warns when a body breaks the rule. Open: the Sokos phone recording (gaps row). |
| Video block not tested with a real file (8.4a) | Owner: check it with the first real recording in 8.4b. |
| Company logos still use a plain `<img>` (8.4a) | Owner: move to next/image when the logo files arrive. |
| Keystatic per-case folder (8.4a) | Owner: OK (`public/images/cases/<slug>/`). |
| Case page dividers (8.4a) | Owner: no hairlines above Ask and More work; space or a shape instead (now the green ribbon band, gaps row "Case page top block"). |
| Case page top block (8.4a) | Owner: story order, header facts Client / Period / Role / Contribution, a small "Visit site ↗" link only for a live service, The impact in Deep dive, section titles and order; one small shape and space ends the story (open row for the shape). |
| Case content: Contribution and links (8.4a) | Owner: Contribution in the old site's words (Sokos "Product development: product planning, UX/UI design, workshops"; Finnair "User research, concept development, UX & UI design, user validation"). Website link for Sokos only; Finnair has none (SkyControl isn't visible on finnair.com). |
| Highlights media from the body (8.4a) | Owner: picked from the body with "Show in Highlights". Max one image or video per section kept; the Sokos phone recording had no feature slot, so it is left out (the Sokos card shows 1 visual). |
| Text `xl` tokens (8.4a) | Owner: the primitive is named by scale (`font.line-height.140`, was `cozy`); `xl` is for one key sentence only: the case outcome and the home How I work sentence; About intros stay `lg`. |
| Finnair recording placement (8.4a) | Owner: keep it in decision 1 for now; review every case's media once all content is in. |
| Line-height primitive names (8.4a) | Owner: keep `tight` / `snug` / `normal` / `relaxed` (Tailwind's scale, the order is clear); no Figma sync. Recorded as a rule in `docs/naming.md`: primitive names follow one known scale per kind. `cozy` was a problem because it left the scale. |
| Text `xl` line height (8.4a) | Owner: `snug` (1.25): a slightly tighter line suits 24px, and no new primitive. `font.line-height.140` (was `cozy`) is deleted; `font.line-height.lead` → `snug`. |

## Resolved items (Step 8.3c Tag)

| What | Resolution |
| --- | --- |
| Home skill tags wait for `Tag` | Owner ran `/add-component Tag new`. The home "How I work" lists the 8 skills as `Tag`s (`as="li"`, shape from `about.whatIDo`). The look's temporary values moved to the gaps row "`Tag` look". |

## Resolved items (Step 8.3c About page)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| 404 page has no header (8.2b) | Unmatched URLs render `src/app/(site)/not-found.tsx` inside the site layout through a catch-all route | Resolved (Step 8.3c) | Spec §11; `docs/decisions.md` → 404 page with the header. |
| Not in the content model yet: where the About portrait is shown (8.2b) | On the About page's colour band, pebble-shaped, on the right (top right on mobile); the About schema was rebuilt for spec §8 and a home "How I work" singleton added | Resolved (Step 8.3c) | Owner's About redesign (spec §8). |
| Skill tags: labels or filters (spec §11) | Quiet labels (1px subtle border, no fill, shape icon), no filtering | Resolved (owner, 8.3c) | Spec §8 home "How I work". |

## Resolved items (Step 8.3b home page)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Email in git history (8.3b) | Leave it: no history rewrite; `mailto:` stays built at runtime; commit authors stay noreply. | Resolved (owner, after 8.3b) | The address is public on the site; details in `docs/decisions.md` → Email in git history. |
| Selected cards are stacked on desktop too (8.3a) | Card variant `horizontal` (owner ran `/add-component Card horizontal`): media left 40%, body right; stacked with 16:10 media below the breakpoint; no border | Resolved (Step 8.3b) | Spec v3 §5; values in `card.horizontal.*`. |

## Resolved items (Step 8.2b content structure)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Case list rules | Kept as built: `current` → "Now"; Recent = newest 6 by timeline year; ties by featured order, then title; "More work" at Selected = featured cases topped up from the timeline to 3 | Resolved (owner, Step 8.2b review) | Rules in `docs/content.md` → Lists and `src/lib/work.ts`. |

## Resolved items (Step 8.2a public repository)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| No LICENSE file | No license: all rights reserved, the code can be viewed for reference only | Resolved (Step 8.2a review) | Code and design (shapes, tokens) can't be separated (`docs/decisions.md` → License). |

## Resolved items (Step 8.1 page foundation)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Spacing multiples stay inline (`calc(var(--space-24) * 3)`) | Resolved by the layout tokens: the story frames and token-doc columns use layout/size token classes | Resolved (feat/page-foundation) | Layout tokens exist now (`docs/layout.md`). |
| Page side padding on mobile (20px vs the spec's 18px) | 16px: `layout.page.padding-x.mobile` → `space.4` | Resolved (Step 8.1 review) | Owner's choice; stays on the 4px scale. |
| Selected look in the reading controller | Keep: selected preset ink-filled, puck in `color.shape.1` (ultramarine) | Resolved (Step 8.1 review) | Owner approved. |
| Button `text` variant look | Keep: ink, underlined, ultramarine on hover | Resolved (Step 8.1 review) | Owner approved; the hero version stays open in `gaps.md`. |
| Controller on mobile: collapse on outside tap | Yes: tapping the scrim outside the bottom sheet collapses it | Resolved (Step 8.1 review) | Owner's choice (spec §10). |
| Reading map label "More work" on case pages | Removed: the map reads Selected / Recent / All everywhere; `ReadingController` has no `context` prop | Resolved (Step 8.1 review) | Owner: one label set and one Figma component. |
| Mobile controller sheet: modal or not | Modal for the keyboard below `breakpoint.desktop`: Tab and Shift+Tab cycle inside the sheet while it is open; the desktop panel stays non-modal. Play tests `MobileSheetTrapsFocus` and `DesktopPanelIsNonModal`. | Resolved (Step 8.1 review) | Owner's choice. |
| Hero version of the Ask text button | Built with the Step 8.3 hero composition (`docs/decisions.md`) | Resolved (Step 8.1 review, deferred) | Owner's choice. |
| `fsevents` install script not approved | Not approved; left as is (like esbuild) | Resolved (feat/page-foundation) | Everything builds without it. |

## Resolved items (Tailwind)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Tailwind class names are long (`text-color-text-primary`) | Keep them; no aliases | Resolved (`docs/naming.md` → Tailwind classes) | One naming system: token, CSS variable, Figma variable and class share one name. |
| `hover:` applied on touch too (custom variant) | Tailwind's default: only on devices that can hover | Resolved (override removed; comparison: desktop 41/41 identical, touch loses only hover looks) | |
| Preflight not imported | First task of Step 8, checked with the comparison tool | Deferred (`docs/decisions.md`) | |
| `transition-colors` transitions more properties | OK as is | Resolved | No visible difference. |
| Primitive tokens also get classes | Keep the classes; components and pages may not use them | Resolved (hard-coded check: tier rule) | Stories and token docs still need primitives. |

## Resolved items (Final style)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| `color.shape.1`–`4` had temporary values (blue.500, blue.700, gray.900, gray.400) | ultramarine, vermilion, lemon, viridian from the style board | Resolved (feat/style) | The owner's final style board. Decorative, so exempt from text contrast. |
| `color.warm.200` / `color.warm.300` derived (paper mixed 5% / 15% toward muted) | Keep #ece5d7 and #dfd6c8 | Resolved (feat/style) | Confirmed by the owner; contrast passes. |
| Figma used Inter as a stand-in for the system font stack | Figma uses the same fonts as code: Chelsea Market, Bricolage Grotesque, Inter | Resolved (feat/style) | Code now loads real web fonts with next/font. |

## Resolved items (Shapes)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Sun spin and pebble color-cycle clicks | Mouse/touch only | Resolved (built; rule in `docs/accessibility.md` → Decorative interactions) | Pure delight with no information or function; a function would require a `<button>`. |
| `ribbon` at 16px reads as a thin line | Minimum-size rule, no small version | Resolved (`docs/shapes.md`: ribbon only at 24px or more; removed from the 16px story) | |
| Shape and Pattern missing in Figma | Shape synced as a component set; Pattern kept code-only | Resolved (Figma: 9 new variables + Shape set; `checks/known-differences.json`: pattern-component, shape color/size/playful props) | Pattern is generated from a seed; a Figma copy would freeze one seed. |

## Resolved items (Step 6)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Whether to commit `manifests/figma-manifest.json` | Commit it | Resolved (first export committed on `feat/figma`) | How often to refresh it is part of the Step 7 contract. |
| Figma `Semantic` has only the `light` mode (Starter plan) | Keep light only | Resolved (added to the dark-mode item in `docs/decisions.md`) | Decide again together with the plan when dark values are designed. |
| claude.ai Figma connector off by default | Keep it off for this project | Resolved (reason in `docs/figma.md`) | Keeps the personal and company accounts from mixing. |
| Reduced motion not applied to Button's hover color transition | Keep color transitions | Resolved (criterion in `docs/accessibility.md`) | Reduced motion turns off movement (position, size, rotation), not color or opacity changes. |

## Resolved items (Step 5)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| Root `README.md` was the create-next-app default | Rewrite: short human intro, how to run, links to `CLAUDE.md` and `docs/` | Resolved | No rules repeated in it. |
| No `prefers-reduced-motion` policy | Principle only: reduce → turn off non-essential motion | Resolved (`docs/accessibility.md`; `docs/motion.md` links to it) | Concrete motion values are still not decided. |
| Branch prefixes and commit format in `docs/branching.md` | Confirmed as written | Resolved (`docs/decisions.md`) | |
| Alt-text rule for meaningful images | Keep | Resolved (`docs/accessibility.md`) | |
| `add-component` skill ran automatically on a matching request | Only when typed as `/add-component` (`disable-model-invocation: true`) | Resolved (`docs/decisions.md`) | |

## Resolved items (Steps 1–4)

| What | Decision | Status | Why |
| --- | --- | --- | --- |
| `accent.default` failed 4.5:1 as normal text on surface (4.42) and subtle (4.05) | Darken so it passes on page, surface and subtle | Resolved (Step 4: `{color.blue.500}` → `{color.blue.600}`, now 6.43 / 6.00 / 5.49:1; rule added to `docs/naming.md`) | Changed the semantic reference, not the primitive, so the focus ring (`blue.500`) stays as it was. Accent now has the same value as `interactive.default`. |
| Docgen switched to `react-docgen` | Keep | Resolved (reason recorded in `docs/decisions.md`) | The manifest shows the real import path and all props. |
| `@import` JSDoc tags and explicit Button `type` / `disabled` props added | Keep | Resolved | Documented in `docs/components.md`. |
| Card's manifest `import` also lists Button, Heading, Text | Keep | Resolved | Its stories render those components. |
| a11y addon doesn't check docs pages (Foundations/Tokens) | Keep; a token-pair contrast script is a Step 7 deterministic-check candidate | Resolved (recorded in `docs/decisions.md`) | |
| `.mcp.json` storybook server needs approval | Approve when Claude Code asks | Resolved | No change needed. |
| npm skipped `esbuild`'s install script | Don't approve; leave as is | Resolved (recorded in `docs/decisions.md`) | Storybook and Vite work without it. |
| npm audit warnings from Storybook's dependencies | Wait for upstream fixes, no `--force` | Resolved | Same policy as Step 2. |
| Storybook telemetry on by default | Turn it off | Resolved (`core.disableTelemetry: true` in `.storybook/main.ts`) | |
| `color.border.strong` was 2.52:1 on the page background | Fix now: `gray.400` → `gray.500` | Resolved (now 3.95 / 3.69 / 3.37:1 on page / surface / subtle) | Semantic rule added to `docs/naming.md`: border.strong is for UI boundaries, 3:1 or more against the backgrounds. |
| Card border `border.subtle` on `surface` is 1.23:1 | OK to treat as decorative | Resolved | Re-check if the card becomes a link (added to the deferred card-link item in `docs/decisions.md`). |
| Primary disabled label reused `color.text.secondary` | Add `color.text.disabled` | Resolved (`button.primary.text.disabled` → `{color.text.disabled}` → `gray.600`) | A dedicated role, so disabled text can change without touching secondary text. |
| Focus doesn't change button colors | Keep | Resolved | Focus adds only the ring. |
| `button.font-family` added beyond the plan | Keep | Resolved | Native buttons don't inherit the page font. |
| `/dev` page has two `<h1>`s | Keep | Resolved (Step 4: page deleted) | The page is deleted in Step 4. |
| No layout tokens (content width, columns) | Decide in Step 8 when building real pages | Resolved (deferred in `docs/decisions.md`) | The /dev page keeps `calc(var(--space-24) * 3)` until then. |
| `auto` wasn't in the reset exceptions | Add it | Resolved (`CLAUDE.md` now lists 0, none, inherit, 100%, auto) | Card media uses `height: auto`. |
| `data-theme` must be set on `<html>` | Keep | Resolved | Documented in `docs/tokens.md`. |
| Hover not shown statically on `/dev` | Keep | Resolved (Step 4: Button Hover, Focus Visible and All States stories force them) | Storybook can force states. |
| No semantic tokens for spacing, radius, motion | Create them in Step 3 with the components | Resolved (`tokens/semantic/spacing.json`, `shape.json`, `motion.json`) | Created together with the components. |
| No "text on interactive" color | Create `color.text.on-interactive` in Step 3 | Resolved (light and dark color files) | Used by the primary Button label. |
| Whole card as a link | Don't build it now | Resolved (deferred in `docs/decisions.md`) | Card stays a static container. |
| Temporary `/dev` page | Replace with Storybook in Step 4, then delete | Resolved (Step 4: `src/app/dev/` deleted, marked resolved in `docs/decisions.md`) | Storybook replaces it. |
| **All primitives are temporary values, to be replaced once the style is final** | Keep | Resolved | Replace after the first loop; tracked in `docs/decisions.md`. |
| Dark mode values are a copy of light | Keep | Resolved | An empty `$value` breaks the build. Real dark values come when dark mode is designed. |
| Accent hue is blue | Keep | Resolved | Placeholder until the final style. |
| How dark mode is switched (only `[data-theme="dark"]` for now) | Added to the deferred decisions | Resolved (`docs/decisions.md`) | Decide when dark values are designed. Candidate: follow the OS setting by default, with a toggle to override. |
| Dimensions were output in px | Font size and spacing in rem, line height as a unitless ratio, small values (radius, border widths) in px | Resolved (`size/px-to-rem-scales` in `scripts/build-tokens.mjs`, rules in `docs/tokens.md`) | rem follows the browser font-size setting. JSON stays in px for easy comparison with Figma. |
| `tokens.css` wasn't rebuilt automatically | Add `predev` / `prebuild` running `npm run tokens` | Resolved (`package.json`) | Generated CSS can't drift from the JSON. |
| Expected build warning in the dark pass | Leave it; explain in docs | Resolved (`docs/tokens.md`) | The dark block's semantic colors refer to primitives defined in `:root`. |
| `npm audit`: 4 moderate warnings via Style Dictionary | Wait for an upstream fix; don't use `--force` | Resolved | `--force` would downgrade to Style Dictionary 3. |
| `margin: 0` on `body` in `globals.css` | Allowed. Exception added to the CLAUDE.md hard-coding rule | Resolved (`CLAUDE.md`) | Reset values like 0, none, inherit, 100% aren't design values. |
| Metadata title was "Create Next App" | Title "Jiyoung Son", description "Product designer based in Helsinki" | Resolved (`src/app/layout.tsx`) | The description is temporary and will be polished later. |
| Homebrew Node 26.5.0 alongside nvm | Keep it | Resolved | The `claude` CLI is installed in its global packages (`/opt/homebrew/lib/node_modules/@anthropic-ai/claude-code`). The project uses nvm Node 26.13.1 via `.nvmrc`. |
| `@types/node` was `^20` but Node is 26.13.1 | Bump to `^26` | Resolved (now `^26.6.6`, `tsc` passes) | Matching the real Node version is cleaner. Minor issue. |
| Git identity was set for this repo only | Set it globally too | Resolved (global `user.name` / `user.email` set) | Personal laptop, so it's easier for future projects. |
| `CLAUDE.md` starts with `@AGENTS.md` | Keep as is | Resolved | Matches the layered context agreed earlier. |
| No `globals.css` (`--empty` starter) | No global CSS until Step 2 | Resolved | Tokens have to exist first. |
| `"engines": { "node": ">=26.13.1 <27" }` in package.json | Keep | Resolved | A deterministic, mechanical guard against the wrong Node version. |
| ESLint 9 deprecation warning on install | Leave as is | Resolved | It goes away when Next.js updates. |
| Cache Components and `partialPrefetching` on in `next.config.ts` | Keep for now | Resolved | Effects aren't fully known; start from the defaults for a static portfolio and revisit if problems appear. |
| Folder README wording | Keep as is | Resolved | Will be polished in Step 5. |
| All Step 1 files in the single initial commit on `main` | Keep as is | Resolved | This is the usual approach. |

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
