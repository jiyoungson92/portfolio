# Components

All components live in `src/components/{Name}/` and use CSS Modules with token variables only (no Tailwind). Component tokens are in `tokens/component/` and reference semantic tokens only. Naming rules: `docs/naming.md`.

Import with the alias: `import { Button } from "@/components/Button";`

## Button

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary"` | `"primary"` | Filled / outlined |
| `size` | `"sm" \| "md"` | `"md"` | Min height md 44px, sm 32px |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | Never submits a form by accident |
| `disabled` | `boolean` | `false` | Native attribute |
| …rest | native `<button>` props | | `onClick`, `aria-*`, `className` (layout only), `ref` |

States: default, `:hover`, `:focus-visible`, `:disabled`.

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

## Accessibility rules

### Touch targets
| Size | Minimum height | Basis |
| --- | --- | --- |
| `md` (default) | **44px** | WCAG 2.5.5 Target Size (Enhanced) and Apple HIG recommend 44 × 44px. Use md for primary actions and on touch screens. |
| `sm` | **32px** | For dense layouts. Still above the 24 × 24px of WCAG 2.5.8 Target Size (Minimum, AA). Keep enough space between sm targets. |

Tokens: `size.control.min-height.{sm,md}` → `button.min-height.{sm,md}`. These stay in px.

### Focus
- Every interactive component shows a focus ring on `:focus-visible`: an outline in `color.focus.ring`, `focus.ring.width` (2px) thick, with `focus.ring.offset` (2px) gap.
- Never remove the outline without a visible replacement.

### Color contrast
- Text needs 4.5:1, large text (≥ 24px, or ≥ 18.66px bold) needs 3:1, UI boundaries and focus rings need 3:1. Disabled controls are exempt.
- Current results are in `gaps.md` (Step 3 contrast table).

## Storybook

Storybook 10 (`@storybook/nextjs-vite`) is where components and tokens are checked. It replaced the temporary `/dev` page.

```bash
npm run storybook        # http://localhost:6006 (tokens are rebuilt first)
npm run build-storybook  # static build in storybook-static/
```

- **Stories:** `src/components/{Name}/{Name}.stories.tsx`, next to the component. Show every variant, size and state. Hover and focus are forced with `parameters.pseudo` (storybook-addon-pseudo-states).
- **Docs:** autodocs for every component. The description comes from the JSDoc **directly above** the exported component, and props descriptions come from JSDoc on the props type. Add `@import import { Name } from "@/components/Name";` to that JSDoc so the manifest shows the real import path.
- **Tokens page:** `Foundations/Tokens` (`src/stories/Tokens.mdx`) reads `tokens/*.json` and draws everything with the built CSS variables.
- **Global CSS:** `.storybook/preview.tsx` imports `src/app/globals.css`, so stories use the same tokens as the site.
- **Accessibility:** addon-a11y checks every story; see the Accessibility panel. Results per step are recorded in `gaps.md`.
- **MCP for agents:** while Storybook runs, `http://localhost:6006/mcp` serves `@storybook/addon-mcp`. It's registered for Claude Code in `.mcp.json` (project scope, server name `storybook`). Tools: `docs-list`, `docs-show`, `docs-show-story`, `stories-find-by-component`, `stories-preview`, `stories-changed`, `get-storybook-story-instructions`.
- **Manifest:** `http://localhost:6006/manifests/components.json` (and `storybook-static/manifests/components.json` after a build) lists each component's description, import path, props and story snippets.
