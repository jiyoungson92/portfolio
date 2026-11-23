# Design tokens

Tokens are the single source for every design value. They live in `tokens/` as DTCG JSON (`$value`, `$type`, `$description`) and are built into CSS variables by Style Dictionary 5.

> All primitive values are **temporary and neutral**. They will be replaced once the final style is decided (see `docs/decisions.md`).

## Three tiers

| Tier | Where | Holds | Example |
| --- | --- | --- | --- |
| **Primitive** | `tokens/primitive/` | Raw values, no meaning | `color.gray.900` = `#171717` |
| **Semantic** | `tokens/semantic/` | Roles, always referencing primitives | `color.text.primary` → `{color.gray.900}` |
| **Component** | Step 3 | Component parts, referencing semantics | (not yet) |

Code uses **semantic** tokens. Changing a primitive value changes everything that refers to it.
Spacing, radius and motion have only primitives for now. Their role names come with components in Step 3.

## Naming

- Token path: `category.role.variant`, e.g. `color.background.surface`, `font.size.body.md`.
- Semantic names describe the **role**, never the value (`text.secondary`, not `text.gray`).
- Semantic `$value` must be a reference (`{…}`), never a raw value.
- CSS variable = path in kebab-case: `color.text.primary` → `--color-text-primary`.
- Scales: colors and font sizes use numbers (`100`–`900`), spacing uses multiples of 4px (`space.4` = 16px), radius uses `sm / md / lg / pill`.

## Modes

- Semantic colors exist twice with the **same names**: `color.light.json` and `color.dark.json`.
- Light is output on `:root`, dark on `[data-theme="dark"]`. Set `data-theme="dark"` on `<html>` to switch.
- Dark values are currently a **copy of light** (placeholder).
- Only semantic colors change per mode. Primitives and typography are shared.

## Build

```bash
npm run tokens
```

- Script: `scripts/build-tokens.mjs` → writes `src/styles/tokens.css`.
- `tokens.css` is generated. **Never edit it.** Edit the JSON and rebuild.
- `src/app/globals.css` imports `tokens.css`, and `layout.tsx` imports `globals.css`.
- The warning "filtered out token references were found" is expected. The dark block references primitives defined in `:root`.

## Fonts (later: next/font)

For now `font.family.sans` is a system font stack, and `font.family.display` / `font.family.body` reference it. To connect a real font later:

1. Load it with `next/font` using `variable: "--font-brand"` and add its `className` to `<html>`.
2. Change only the primitive, e.g. `font.family.sans` → `["var(--font-brand)", "system-ui", …]`, or add a new primitive and point `font.family.display` to it.
3. Run `npm run tokens`. Semantic tokens and components stay unchanged.
