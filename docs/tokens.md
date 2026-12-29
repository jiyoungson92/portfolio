# Design tokens

Tokens are the single source for every design value. They live in `tokens/` as DTCG JSON (`$value`, `$type`, `$description`) and are built into CSS variables by Style Dictionary 5.

> Primitive values come from the final style board (`docs/decisions.md`). Changing a primitive changes everything that refers to it.

## Three tiers

| Tier | Where | Holds | Example |
| --- | --- | --- | --- |
| **Primitive** | `tokens/primitive/` | Raw values, no meaning | `color.warm.900` = `#1e1a16` (ink) |
| **Semantic** | `tokens/semantic/` | Roles, always referencing primitives | `color.text.primary` → `{color.warm.900}` |
| **Component** | `tokens/component/` | Parts of one component, referencing semantics only | `button.primary.background.hover` → `{color.interactive.hover}` |

- Changing a primitive value changes everything that refers to it.
- Reference direction (component → semantic → primitive) is defined in `docs/naming.md` and enforced by `npm run tokens`, which fails and names the file and token on a wrong reference.

## No hard-coded values

- Styles never contain raw colors, spacing, font sizes, font families, radii, durations or easings. Style with the token-only Tailwind classes (see **Tailwind** below); in the few CSS files, use token variables (`var(--…)`).
- **Components and pages (`src/components/`, `src/app/`) use only semantic and component tokens, never primitives** (no `bg-color-warm-900`, `gap-space-4`, `var(--color-warm-900)`). Components use their own component tokens. Checked by `npm run check` (`docs/checks.md`). Stories and the Storybook docs pages may use primitives for demo layout and to show the tokens.
- **Allowed reset values** (not design values, may be written directly, in Tailwind as `[…]`, e.g. `m-[0]`):
  - `0`
  - `none`
  - `inherit`
  - `100%`
  - `auto`

## Tailwind

Styling is **Tailwind CSS 4 with only our tokens** (decision: `docs/decisions.md` → Tailwind). Tailwind's default theme (colors, spacing scale, fonts, radii, shadows, …) is switched off, so `bg-red-500`, `p-4` or `rounded-lg` produce nothing.

### Class = utility + token name

`npm run tokens` generates `src/styles/tailwind-theme.css` from the same tokens. Every token becomes one theme variable `--{namespace}-{token name}`, so the class is the Tailwind utility followed by the **full token name** (dots → dashes):

| Token type | Tailwind namespace | Example token → class |
| --- | --- | --- |
| color | `--color-*` | `button.primary.background.default` → `bg-button-primary-background-default`; `color.text.primary` → `text-color-text-primary` |
| spacing, padding, gap, min-height, height, size (incl. `*.icon-size`), offset, max-width, `layout.*` (dimension) | `--spacing-*` | `button.padding-x.md` → `px-button-padding-x-md`; `layout.content.max-width` → `max-w-layout-content-max-width` |
| font size (`font.size.*`, `*.font-size.*`, `heading.size.*`, `text.size.*`) | `--text-*` | `heading.size.item` → `text-heading-size-item` |
| font family | `--font-*` | `button.font-family` → `font-button-font-family` |
| font weight | `--font-weight-*` | `button.font-weight` → `font-button-font-weight` |
| line height (number) | `--leading-*` | `text.line-height.md` → `leading-text-line-height-md` |
| letter spacing | `--tracking-*` | `heading.letter-spacing.section` → `tracking-heading-letter-spacing-section` |
| radius | `--radius-*` | `card.radius` → `rounded-card-radius` |
| easing (cubicBezier) | `--ease-*` | `button.transition.easing` → `ease-button-transition-easing` |
| shadow | `--shadow-*` | `shadow.floating` → `shadow-shadow-floating` |
| blur (`blur.*`, `*.backdrop-blur`) | `--blur-*` | `site-header.backdrop-blur` → `backdrop-blur-site-header-backdrop-blur` |
| breakpoint | `--breakpoint-*` (**literal value**, media queries can't read `var()`) | `breakpoint.desktop` → variant `breakpoint-desktop:` |
| aspect ratio (`ratio.*`, `*.aspect.*`) | `--aspect-*` | `layout.aspect.media` → `aspect-layout-aspect-media` |
| % and em shares (`percent.*`, `measure.*`, the `layout.*` tokens that use them) | `--spacing-*` | `layout.hero.shape.sun.left` → `left-layout-hero-shape-sun-left`; `layout.measure.lead` → `max-w-layout-measure-lead` |

**One breakpoint.** `breakpoint-desktop:` (768px) is the only width where the layout changes (header links, page side padding, hero 7/5 split, bottom sheets → floating panel and modal). Don't add breakpoints for card grids: they drop columns on their own.

**Generated layout utilities** (`scripts/lib/tailwind.mjs` → `tailwindUtilities`), for grid templates Tailwind can only write with an arbitrary value:

| Token | Class | CSS |
| --- | --- | --- |
| `layout.grid.columns` | `grid-cols-layout-grid-columns` | `repeat(var(--layout-grid-columns), minmax(0, 1fr))` |
| `layout.card.min-width.lg` / `.sm` | `grid-cols-fill-layout-card-min-width-lg` / `-sm` | `repeat(auto-fill, minmax(min(<min width>, 100%), 1fr))`: as many columns as fit, each at least the card min width |

Column spans are numbers without a theme namespace: `col-span-(--layout-hero-span-text)`.

Tailwind has **no theme namespace** for durations, border widths, outline widths and offsets, scale factors, rotation angles (`angle.*`, `*.rotate`), grid column counts and spans, and plain counts and multipliers (`count.*`, `proportion.*`, `*.scallop.*`, read only in CSS `calc()`, e.g. the scalloped Dialog's mask in `Dialog.css`). Those tokens are used with the variable shorthand, and only those (the generated file lists them):

- `duration-(--button-transition-duration)`, `rotate-(--layout-hero-shape-sun-rotate)`, `scale-(--site-header-fold-scale)`, `border-(length:--card-border-width)`, `focus-visible:outline-(length:--button-focus-ring-width)`, `focus-visible:outline-offset-(--button-focus-ring-offset)`

Rules (enforced by `npm run check`, `docs/checks.md`):

- No arbitrary values or properties: `p-[13px]`, `bg-[#333]`, `[mask-type:alpha]`. Only the reset values above may be written as `[…]` (`m-[0]`, `min-w-[0]`).
- No bare numbers that become a unit: `border-2`, `duration-150`, `rotate-45`, `opacity-50`; `border` / `outline` / `ring` alone (fixed 1px). Unitless counts are fine (`grid-cols-3`).
- No variable shorthand for a token that has a theme class (`bg-(--color-text-primary)` → use `bg-color-text-primary`) or for a variable that isn't a token.
- Static utilities without values are fine (`flex`, `inline-flex`, `w-full`, `h-auto`, `list-none`, `transition-colors`). Arbitrary *variants* (selectors) are fine: `[&>:is(img,svg,video)]:block`.
- Write complete class names in the source (maps per prop value, as in `Button.tsx`), never build them from strings, so Tailwind finds them.
- A new kind of token needs a mapping rule in `scripts/lib/tailwind.mjs`; the build fails with a message until it has one.

### Setup

- `postcss.config.mjs` loads `@tailwindcss/postcss` (Next.js and Storybook's Vite both read it).
- `src/app/globals.css` imports `tokens.css`, `tailwind-theme.css` (`@theme inline`: utilities use `var(--token)` directly, so dark mode and token changes flow through), and `tailwindcss/utilities.css`, scanning `src/` only.
- **Preflight (Tailwind's reset) is imported** (`@import "tailwindcss/preflight.css" layer(base)`, Step 8.1): `box-sizing: border-box`, no default margins, headings and lists unstyled, form controls inherit fonts. Components still set `m-[0]` themselves, which is harmless. Base body styles are classes in `src/app/body.ts`, used by `layout.tsx` and `.storybook/preview.tsx`.
- `hover:` is Tailwind 4's default: it applies only on devices that can hover (`@media (hover: hover)`), so phones get no sticky hover after a tap. Taps still work (sun spin, pebble colors); only hover looks (button hover colors, shape wiggle) are mouse-only.
- What Tailwind can't express stays in a small CSS file next to its component: keyframes and `@utility` for the Shape motion (`src/components/Shape/Shape.css`), and the safe-area offsets for the header pill (`src/components/SiteHeader/SiteHeader.css`: `bottom-site-header-safe`, `pb-page-safe-bottom`; `env(safe-area-inset-bottom)` can't be a token), both imported by `globals.css`. No CSS Modules.

## Naming

Token names follow `docs/naming.md`. Contrast promises of semantic colors are in `docs/accessibility.md`.

## Modes

- Semantic colors exist twice with the **same names**: `color.light.json` and `color.dark.json`.
- Light is output on `:root`, dark on `[data-theme="dark"]`. Set `data-theme="dark"` on `<html>` to switch. It must be on `<html>`: component tokens are defined on `:root` and resolve their semantic references there.
- Dark values are currently a **copy of light** (placeholder).
- Only semantic colors change per mode. Primitives and typography are shared.
- How dark mode is switched (OS setting, toggle) is a deferred decision. See `docs/decisions.md`.

## Units

Tokens are **authored in px** in the JSON, because that's easiest to compare with Figma. The build converts them:

| Kind | Output | Why |
| --- | --- | --- |
| Font size (`font.size.*`), spacing (`space.*`) | **rem** (16px = 1rem; 0 → `0`) | Scales with the user's browser font-size setting |
| Line height (`font.line-height.*`) | **Unitless ratio** (e.g. `1.5`) | Stays proportional to whatever font size it's used with |
| Small fixed values: radius, border widths, sizes (touch targets, content width), breakpoints | **px** | Should stay crisp and not scale with text |
| Fluid font sizes (`font.size.fluid.*`) | **`clamp(min, a rem + b vw, max)`** in rem | Grow linearly with the viewport between two widths, and still scale with the browser font-size setting |

The conversions are the `size/px-to-rem-scales` and `size/fluid-clamp` transforms in `scripts/build-tokens.mjs`. New scales that should be rem must be added to its filter.

**Fluid sizes** are authored as the largest size, with the smallest size and the viewport range in `$extensions`:

```json
"40-80": { "$value": "80px", "$extensions": { "portfolio.fluid": { "min": "40px", "from": "360px", "to": "1320px" } } }
```

→ `clamp(2.5rem, 1.5625rem + 4.1667vw, 5rem)`. 1320px = content max width 1240 + 2 × 40px side padding. Figma gets the largest size (`docs/figma.md`).

## Build

- Edit only `tokens/*.json`, then run `npm run tokens` (also runs automatically before dev, build and Storybook; see `docs/architecture.md`).
- Script: `scripts/build-tokens.mjs` → writes `src/styles/tokens.css`, `src/styles/tailwind-theme.css` and `src/styles/media-sizes.ts`. The last one holds next/image `sizes` strings computed from the layout tokens (breakpoint, content width, page padding, grid columns, split span, card gap): the browser picks an image file before CSS runs, so `sizes` can't read `var()`. Like the CSS files it is generated: never edit it, and the hard-coded values check skips it.
- Both are generated files (core rule in `CLAUDE.md`).
- `src/app/globals.css` imports `tokens.css`, and `layout.tsx` imports `globals.css`.
- Expected warning "filtered out token references were found" (intended, keep it): the dark block (`[data-theme="dark"]`) is built in its own pass filtered to `color.dark.json`, so Style Dictionary doesn't see the primitives its colors refer to. They are all defined in the `:root` block of the same `tokens.css`, and the dark block applies on `<html>` (see Modes), so every `var()` resolves. Referenced primitives (checked 2026-12-02):

  | Dark semantic colors | Refer to (defined in `:root`) |
  | --- | --- |
  | `background.page` / `.surface` / `.subtle`, `text.on-interactive` | `color.warm.100`, `color.warm.50`, `color.warm.200` |
  | `background.scrim` | `color.overlay.40` |
  | `text.primary`, `text.secondary`, `text.disabled`, `border.strong`, `border.subtle`, `interactive.default`, `interactive.disabled` | `color.warm.900`, `color.warm.600`, `color.warm.300` |
  | `interactive.hover`, `focus-ring`, `accent.default`, `shape.1`–`4` | `color.ultramarine.500`, `color.vermilion.500`, `color.lemon.500`, `color.viridian.500` |

  A real broken reference is caught by the CSS variable check (`docs/checks.md` → 4), not by this warning.

## Color roles

| Primitive | Board name | Used for |
| --- | --- | --- |
| `color.warm.100` | paper | Page background |
| `color.warm.50` | surface | Surfaces (cards), text on filled buttons |
| `color.warm.200`, `color.warm.300` | (derived) | Subtle background; quiet borders and disabled fills |
| `color.warm.600` | muted | Supporting text |
| `color.warm.900` | ink | Default text, buttons at rest, `border.strong` |
| `color.overlay.40` | ink at 40% | `background.scrim` behind modal dialogs |
| `color.ultramarine.500` | ultramarine | Accent, focus ring, button hover, `shape.1` |
| `color.vermilion.500`, `color.lemon.500`, `color.viridian.500` | vermilion, lemon, viridian | `shape.2`–`4` only |

- **Point colors (ultramarine, vermilion, lemon, viridian) are for shapes and emphasis only. Buttons stay ink at rest and turn ultramarine on hover.**
- **Lines: faint line = structure, strong line = something you can operate.** Section dividers, list and metric rules, card borders: `border.subtle` with `border-width.default` (1px). Borders of things you can operate (buttons, composer): `border.strong` (ink) with `border-width.strong` (1.5px). Exception: the translucent header pill has a 1px hairline (`border.hairline`, ink at 10%; spec v3 §10).
- `shadow.floating` is for floating surfaces; the header pill has no shadow since spec v3 (translucent surface + `blur.translucent` instead).
- Text colors must pass the contrast rules; `color.shape.*` is decorative and exempt (`docs/accessibility.md`).
- More warm grays are allowed only inside the paper → ink range (mix toward `muted` or `ink`, no new hue).

## Fonts

Loaded with `next/font/google` in `src/app/fonts.ts`; each font sets a CSS variable on `<html>` (`layout.tsx`, and `.storybook/preview.ts` for Storybook). The primitive `font.family.*` puts that variable first, followed by a fallback stack.

| Role (semantic) | Font | Weight | Used by |
| --- | --- | --- | --- |
| `font.family.display` | Chelsea Market | 400 (only weight) | Only the hero sentence: Heading `hero` |
| `font.family.heading` | Bricolage Grotesque | 700 | All other Heading sizes |
| `font.family.body` | Inter | 400 / 600 | Running text, Text, Button |

Chelsea Market has a single weight, so `font.weight.display` is `regular`; a bold value would make the browser fake a bold.

### Letter spacing

Letter spacing is in **em** (scales with the font size it's used with) and set per Heading size.

| Font and size | Token (semantic) | Value |
| --- | --- | --- |
| Chelsea Market (hero) | `font.letter-spacing.display` | −0.01em |
| Bricolage Grotesque, fluid 30 → 48px (section) and 40 → 72px (page) | `font.letter-spacing.heading-lg` | −0.03em |
| Bricolage Grotesque 24–30px (no Heading size now) | `font.letter-spacing.heading-md` | −0.02em |
| Bricolage below 24px (item, small), body text | `font.letter-spacing.body` | 0 (font default) |
| Small labels in capitals (Inter) | `font.letter-spacing.caps` | 0.07em |

When a font size changes, re-check which row it falls in and update `tokens/component/heading.json`.
