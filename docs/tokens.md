# Design tokens

Tokens are the single source for every design value. They live in `tokens/` as DTCG JSON (`$value`, `$type`, `$description`) and are built into CSS variables by Style Dictionary 5.

> All primitive values are **temporary and neutral**. They will be replaced once the final style is decided (see `docs/decisions.md`).

## Three tiers

| Tier | Where | Holds | Example |
| --- | --- | --- | --- |
| **Primitive** | `tokens/primitive/` | Raw values, no meaning | `color.gray.900` = `#171717` |
| **Semantic** | `tokens/semantic/` | Roles, always referencing primitives | `color.text.primary` → `{color.gray.900}` |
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

## Fonts (later: next/font)

For now `font.family.sans` is a system font stack, and `font.family.display` / `font.family.body` reference it. To connect a real font later:

1. Load it with `next/font` using `variable: "--font-brand"` and add its `className` to `<html>`.
2. Change only the primitive, e.g. `font.family.sans` → `["var(--font-brand)", "system-ui", …]`, or add a new primitive and point `font.family.display` to it.
3. Run `npm run tokens`. Semantic tokens and components stay unchanged.
