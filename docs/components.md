# Components

Component API reference and how to document components in Storybook.
Related: naming `docs/naming.md`, tokens `docs/tokens.md`, states `docs/states.md`, accessibility `docs/accessibility.md`. To add or extend a component, use the `/add-component` skill.

Import with the alias: `import { Button } from "@/components/Button";`

## Button

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary"` | `"primary"` | Filled / outlined |
| `size` | `"sm" \| "md"` | `"md"` | Touch target: md by default, sm for dense layouts (minimum heights: `docs/accessibility.md`) |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | Never submits a form by accident |
| `disabled` | `boolean` | `false` | Native attribute |
| …rest | native `<button>` props | | `onClick`, `aria-*`, `className` (layout only), `ref` |

States: default, hover, focus-visible, disabled (`docs/states.md`).

### Color token combinations (`button.{variant}.{property}.{state}`)

| Token | Created? | Why |
| --- | --- | --- |
| `primary.background.default / hover / disabled` | ✓ | |
| `primary.text.default` | ✓ | |
| `primary.text.disabled` | ✓ | References `color.text.disabled`; white would be unreadable on the gray disabled background |
| `primary.text.hover` | ✗ | The label stays the same color on hover |
| `primary.border.*` | ✗ | The primary border always matches its background (it only keeps both variants the same size), so the CSS reuses `primary.background.*` |
| `secondary.background.default / hover` | ✓ | |
| `secondary.background.disabled` | ✗ | Disabled keeps the default background; only text and border fade |
| `secondary.text.default / hover / disabled` | ✓ | |
| `secondary.border.default / hover / disabled` | ✓ | |

## Heading

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `level` | `1–6` | **required** | Renders `<h1>`–`<h6>` (document structure) |
| `size` | `"display-lg" \| "display-md" \| "display-sm" \| "title-lg" \| "title-md" \| "title-sm"` | from level | Visual size only |
| …rest | native heading props | | `id`, `className`, `ref` |

Default size per level: 1 → display-lg (48px), 2 → display-md (36px), 3 → display-sm (30px), 4 → title-lg (24px), 5 → title-md (20px), 6 → title-sm (18px).

## Text

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `"lg" \| "md" \| "sm"` | `"md"` | 18 / 16 / 14px |
| `tone` | `"primary" \| "secondary"` | `"primary"` | Color role |
| `as` | `"p" \| "span"` | `"p"` | |

## Card

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `media` | `ReactNode` | none | Optional image area, edge to edge at the top |
| `as` | `"div" \| "article" \| "section" \| "li"` | `"div"` | Pick the element that fits the meaning |
| `children` | `ReactNode` | | Goes in the padded body |

Static container only. A fully clickable card is a deferred decision (`docs/decisions.md`).

## Shape

Decorative cut-paper shape. Rules and roles: `docs/shapes.md`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `name` | `"leaf" \| "lake" \| "pebble" \| "sun" \| "moon" \| "drop" \| "ribbon" \| "fragment-1"`…`"fragment-4"` | **required** | |
| `color` | `"color.shape.1"`…`"color.shape.4"` | `"color.shape.1"` | Only shape color tokens |
| `size` | `number` (px) | `24` | Square the shape fits into; aspect ratio kept |
| `playful` | `boolean` | `false` | Hover wiggle; click spins `sun` / cycles `pebble` colors (mouse and touch only). Movement off under reduced motion |

Always `aria-hidden`, never focusable.

## Pattern

Decorative seeded pattern that fills its container. Rules: `docs/shapes.md`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `motif` | `"ribbon" \| "pebble"` | **required** | One motif per pattern |
| `foreground` | shape color or `"color.background.page"` | `"color.shape.1"` | Motif color |
| `background` | shape color or `"color.background.page"` | `"color.background.page"` | Paper by default |
| `seed` | `number` | `1` | Same seed → same pattern |
| `playful` | `boolean` | `false` | Each pebble wiggles on hover; off under reduced motion |

Always `aria-hidden`, never focusable.

## Storybook

Storybook is where components and tokens are checked (run it with `npm run storybook`; versions and scripts in `docs/architecture.md`).

- **Stories:** `src/components/{Name}/{Name}.stories.tsx`, next to the component. Show every variant, size and state (how to force states: `docs/states.md`).
- **Docs:** autodocs for every component. The description comes from the JSDoc **directly above** the exported component, and props descriptions come from JSDoc on the props type. Add `@import import { Name } from "@/components/Name";` to that JSDoc so the manifest shows the real import path.
- **Tokens page:** `Foundations/Tokens` (`src/stories/Tokens.mdx`) reads `tokens/*.json` and draws everything with the built CSS variables.
- **Global CSS:** `.storybook/preview.tsx` imports `src/app/globals.css` (tokens + token-only Tailwind) and adds the body classes from `src/app/body.ts`, so stories use the same tokens and styles as the site.
- **Accessibility:** addon-a11y checks every story (rules and how to check: `docs/accessibility.md`).
- **MCP for agents:** while Storybook runs, `http://localhost:6006/mcp` serves `@storybook/addon-mcp`. It's registered for Claude Code in `.mcp.json` (project scope, server name `storybook`). Tools: `docs-list`, `docs-show`, `docs-show-story`, `stories-find-by-component`, `stories-preview`, `stories-changed`, `get-storybook-story-instructions`.
- **Manifest:** `http://localhost:6006/manifests/components.json` (and `storybook-static/manifests/components.json` after a build) lists each component's description, import path, props and story snippets.
