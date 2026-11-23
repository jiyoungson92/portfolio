# Design tokens

Tokens are the single source for every design value. They live in `tokens/` as DTCG JSON (`$value`, `$type`, `$description`) and are built into CSS variables by Style Dictionary 5.

> All primitive values are **temporary and neutral**. They will be replaced once the final style is decided (see `docs/decisions.md`).

## Three tiers

| Tier | Where | Holds | Example |
| --- | --- | --- | --- |
| **Primitive** | `tokens/primitive/` | Raw values, no meaning | `color.gray.900` = `#171717` |
| **Semantic** | `tokens/semantic/` | Roles, always referencing primitives | `color.text.primary` → `{color.gray.900}` |
| **Component** | `tokens/component/` | Parts of one component, referencing semantics only | `button.primary.background.hover` → `{color.interactive.hover}` |

- **Components** use their component tokens (`--button-…`). Page and layout CSS may use semantic tokens. Nothing references primitives except semantic tokens.
- Changing a primitive value changes everything that refers to it.
- Only create component tokens a component actually uses.

### Reference check
`npm run tokens` fails if a semantic token isn't a single reference to a primitive, or if a component token isn't a single reference to a semantic token. The error names the file and token.

## Naming

Full rules: `docs/naming.md`. In short:
- Token path: `category.role.variant`, e.g. `color.background.surface`, `font.size.body.md`.
- Names describe the **role**, never the value (`text.secondary`, not `text.gray`).
- Component colors: `{component}.{variant}.{property}.{state}`, e.g. `button.secondary.border.hover`.
- CSS variable = path in kebab-case: `color.text.primary` → `--color-text-primary`.
- Scales: colors and font sizes use numbers (`100`–`900`), spacing uses multiples of 4px (`space.4` = 16px), radius uses `sm / md / lg / pill`, sizes use their px value (`size.44`).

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

```bash
npm run tokens
```

- Script: `scripts/build-tokens.mjs` → writes `src/styles/tokens.css`.
- `npm run dev` and `npm run build` run it automatically first (`predev` / `prebuild`).
- `tokens.css` is generated. **Never edit it.** Edit the JSON and rebuild.
- `src/app/globals.css` imports `tokens.css`, and `layout.tsx` imports `globals.css`.
- Expected warning "filtered out token references were found": the dark block only contains semantic colors, which refer to primitives that are defined in `:root`, not in the dark block itself.

## Fonts (later: next/font)

For now `font.family.sans` is a system font stack, and `font.family.display` / `font.family.body` reference it. To connect a real font later:

1. Load it with `next/font` using `variable: "--font-brand"` and add its `className` to `<html>`.
2. Change only the primitive, e.g. `font.family.sans` → `["var(--font-brand)", "system-ui", …]`, or add a new primitive and point `font.family.display` to it.
3. Run `npm run tokens`. Semantic tokens and components stay unchanged.
