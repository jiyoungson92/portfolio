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

- CSS never contains raw colors, spacing, font sizes, font families, radii, durations or easings. Use token variables (`var(--…)`).
- Components use their own component tokens. Page and layout CSS may use semantic tokens (and spacing primitives until layout tokens exist).
- **Allowed reset values** (not design values, may be written directly):
  - `0`
  - `none`
  - `inherit`
  - `100%`
  - `auto`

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
| Small fixed values: radius, border widths, sizes (touch targets) | **px** | Should stay crisp and not scale with text |

The conversion is the `size/px-to-rem-scales` transform in `scripts/build-tokens.mjs`. New scales that should be rem must be added to its filter.

## Build

- Edit only `tokens/*.json`, then run `npm run tokens` (also runs automatically before dev, build and Storybook; see `docs/architecture.md`).
- Script: `scripts/build-tokens.mjs` → writes `src/styles/tokens.css`.
- `tokens.css` is a generated file (core rule in `CLAUDE.md`).
- `src/app/globals.css` imports `tokens.css`, and `layout.tsx` imports `globals.css`.
- Expected warning "filtered out token references were found": the dark block only contains semantic colors, which refer to primitives that are defined in `:root`, not in the dark block itself.

## Color roles

| Primitive | Board name | Used for |
| --- | --- | --- |
| `color.warm.100` | paper | Page background |
| `color.warm.50` | surface | Surfaces (cards), text on filled buttons |
| `color.warm.200`, `color.warm.300` | (derived) | Subtle background; quiet borders and disabled fills |
| `color.warm.600` | muted | Supporting text, `border.strong` |
| `color.warm.900` | ink | Default text, buttons at rest |
| `color.ultramarine.500` | ultramarine | Accent, focus ring, button hover, `shape.1` |
| `color.vermilion.500`, `color.lemon.500`, `color.viridian.500` | vermilion, lemon, viridian | `shape.2`–`4` only |

- **포인트 컬러(ultramarine, vermilion, lemon, viridian)는 쉐입과 강조에만 쓴다. 버튼은 평소 잉크색이고, 호버할 때만 ultramarine.** (Point colors are for shapes and emphasis only. Buttons stay ink at rest and turn ultramarine on hover.)
- Text colors must pass the contrast rules; `color.shape.*` is decorative and exempt (`docs/accessibility.md`).
- More warm grays are allowed only inside the paper → ink range (mix toward `muted` or `ink`, no new hue).

## Fonts

Loaded with `next/font/google` in `src/app/fonts.ts`; each font sets a CSS variable on `<html>` (`layout.tsx`, and `.storybook/preview.ts` for Storybook). The primitive `font.family.*` puts that variable first, followed by a fallback stack.

| Role (semantic) | Font | Weight | Used by |
| --- | --- | --- | --- |
| `font.family.display` | Chelsea Market | 400 (only weight) | Only the largest text: Heading `display-lg` (name, hero) |
| `font.family.heading` | Bricolage Grotesque | 700 | All other Heading sizes |
| `font.family.body` | Inter | 400 / 600 | Running text, Text, Button |

Chelsea Market has a single weight, so `font.weight.display` is `regular`; a bold value would make the browser fake a bold.

### Letter spacing

Letter spacing is in **em** (scales with the font size it's used with) and set per Heading size.

| Font and size | Token (semantic) | Value |
| --- | --- | --- |
| Chelsea Market (display-lg) | `font.letter-spacing.display` | −0.01em |
| Bricolage Grotesque ≥ 36px (display-md) | `font.letter-spacing.heading-lg` | −0.03em |
| Bricolage Grotesque 24–30px (display-sm, title-lg) | `font.letter-spacing.heading-md` | −0.02em |
| Bricolage below 24px (title-md, title-sm), body text | `font.letter-spacing.body` | 0 (font default) |

When a font size changes, re-check which row it falls in and update `tokens/component/heading.json`.
