# Components

Component API reference and how to document components in Storybook.
Related: naming `docs/naming.md`, tokens `docs/tokens.md`, states `docs/states.md`, accessibility `docs/accessibility.md`. To add or extend a component, use the `/add-component` skill.

Import with the alias: `import { Button } from "@/components/Button";`

## Button

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "text"` | `"primary"` | Filled / outlined / underlined label without fill or visible border |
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
| `text.text.default / hover / disabled` | ✓ | Ink, ultramarine on hover (the spec's link rule), faded when disabled |
| `text.background.*` | ✗ | No fill (`bg-transparent`) |
| `text.border.*` | ✗ | Transparent border, only to keep the same size as the other variants |

## Heading

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `level` | `1–6` | **required** | Renders `<h1>`–`<h6>` (document structure) |
| `size` | `"hero" \| "page" \| "section" \| "item" \| "small"` | from level | Visual size only. `hero` (display font, fluid 40 → 80px): the one hero sentence. `page` (fluid 30 → 48px, same range as `section` for now): page titles. `section` (fluid 30 → 48px): page section headings. `item` (20px): card, list-item and dialog titles. `small` (18px): small block titles. Fluid sizes grow with the viewport (`docs/layout.md`). |
| …rest | native heading props | | `id`, `className`, `ref` |

Default size per level: 1 → `page`, 2 → `section`, 3 → `item`, 4–6 → `small`. Only the sizes pages use exist (Step 8.1 cleanup: `display-lg` merged into `hero`; `display-md`, `display-sm`, `title-lg` removed; `title-md` → `item`, `title-sm` → `small`).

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

## SiteHeader

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `name` | `string` | **required** | Site name, links home |
| `homeHref` | `string` | `"/"` | |
| `links` | `{ href, label }[]` | `[]` | Hidden below `breakpoint.desktop` (mobile menu not decided) |
| `scrolled` | `boolean` | follows scroll | Forces the pill look (stories). Otherwise the pill appears after 40px of scroll. |
| …rest | native `<header>` props | | `className` (layout only: the app passes the content container) |

Flat at the top (transparent border, so nothing moves), then a floating pill: `site-header.background.scrolled` (surface), `border-color.scrolled` (`border.strong`, 1.5px), `shadow.scrolled` (`shadow.floating`). Links: ink → ultramarine on hover, focus ring.

## ReadingController

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `className` | `string` | | Layout only |

State comes from `ReadingProvider` (`useReading()` → `reading`, `setReading`, `open`, `setOpen`), in the root layout so it persists across navigation. Model and presets: `src/components/ReadingController/reading.ts` (`PRESETS`, `readingSummary`).

- Collapsed: pill (`aria-expanded="false"`) with a small pebble and "5 min read" / "Everything" / "Custom: Recent, deep". Full width below the breakpoint.
- Expanded: title, one line, 2 × 2 presets (`aria-pressed`), then the 3 × 3 map: a `radiogroup` of 9 radios ("Recent, deep"), roving tabindex, arrow keys move in 2D, tap or drag picks the nearest cell. The pebble puck moves with `motion.movement.*` (instant under reduced motion). Bottom sheet over a scrim below the breakpoint, modal for the keyboard (Tab and Shift+Tab cycle inside it); tapping the scrim collapses it (like × and Escape) and focus returns to the pill. On desktop the panel is non-modal.
- Escape or the × collapses it; focus goes to the toggle that replaced the one used.

## Dialog

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` | **required** | |
| `onClose` | `() => void` | **required** | Called by ×, scrim click, Escape, or any native close |
| `title` | `string` | **required** | Heading and accessible name |
| `description` | `string` | | Accessible description |
| `closeLabel` | `string` | `"Close"` | |
| `children` | `ReactNode` | | Mark the element to focus on open with `data-autofocus` |

Native `<dialog>` with `showModal()`. Centered modal with `dialog.scrim` on wide screens, bottom sheet below the breakpoint. Focus returns to the opener on close. No animation.

## AskChat

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `answer` | `(question: string) => string` | **required** | Canned answers for now (real chat: Step 8.6) |
| `suggestions` | `string[]` | `[]` | Chips (secondary Buttons); clicking one asks it |
| `initialMessages` | `{ role, text }[]` | `[]` | Stories |
| `inputLabel` | `string` | `"Your question"` | Visually hidden label |

Enter sends, Shift+Enter adds a line, Enter while an IME is composing never sends. The thread is a polite live region (`role="log"`). The question field carries `data-autofocus`.

## Shared icons

`src/components/icons.tsx`: `CloseIcon`, `SendIcon`, `ChatIcon`. Inline SVG, `currentColor`, `size.icon.md`, always `aria-hidden`; the control that holds one carries the label. Not a component in Storybook.

## Storybook

Storybook is where components and tokens are checked (run it with `npm run storybook`; versions and scripts in `docs/architecture.md`).

- **Stories:** `src/components/{Name}/{Name}.stories.tsx`, next to the component. Show every variant, size and state (how to force states: `docs/states.md`).
- **Docs:** autodocs for every component. The description comes from the JSDoc **directly above** the exported component, and props descriptions come from JSDoc on the props type. Add `@import import { Name } from "@/components/Name";` to that JSDoc so the manifest shows the real import path.
- **Tokens page:** `Foundations/Tokens` (`src/stories/Tokens.mdx`) reads `tokens/*.json` and draws everything with the built CSS variables.
- **Global CSS:** `.storybook/preview.tsx` imports `src/app/globals.css` (tokens + token-only Tailwind) and adds the body classes from `src/app/body.ts`, so stories use the same tokens and styles as the site.
- **Accessibility:** addon-a11y checks every story (rules and how to check: `docs/accessibility.md`).
- **MCP for agents:** while Storybook runs, `http://localhost:6006/mcp` serves `@storybook/addon-mcp`. It's registered for Claude Code in `.mcp.json` (project scope, server name `storybook`). Tools: `docs-list`, `docs-show`, `docs-show-story`, `stories-find-by-component`, `stories-preview`, `stories-changed`, `get-storybook-story-instructions`.
- **Manifest:** `http://localhost:6006/manifests/components.json` (and `storybook-static/manifests/components.json` after a build) lists each component's description, import path, props and story snippets.
