# Layout

Page layout, grid, widths and the breakpoint. Decided in Step 8.1 from `design/prototype-spec.md`; values marked temporary are in `gaps.md`. Tokens: `tokens/semantic/layout.json`, classes: `docs/tokens.md` → Tailwind.

## Decided

| What | Token | Value |
| --- | --- | --- |
| Content max width | `layout.content.max-width` | 1240px |
| Page side padding | `layout.page.padding-x.desktop` / `.mobile` | 40px / 16px (owner; the prototype's 18px is off the 4px scale) |
| Space between sections | `layout.section.gap` | 72px |
| Room under the last content (floating controller) | `layout.page.padding-bottom` | 96px (temporary) |
| Breakpoint | `breakpoint.desktop` | 768px |
| Hero-only breakpoint | `breakpoint.wide` | 1200px: below it the sun sits above the headline and the supporting line is primary text (owner, after 8.5) |
| Page grid (desktop) | `layout.grid.columns` | 12 columns |
| Hero split | `layout.hero.span.text` / `.media` | 7 / 5 columns (stacked below the breakpoint) |
| Card grid gap | `layout.card.gap` | 24px (temporary) |
| Card min width | `layout.card.min-width.lg` / `.sm` | 320 / 240px (temporary) |
| Floating things from the edge (header pill, controller) | `layout.floating.offset` | 12px |
| Floating panels and dialogs | `layout.panel.max-width` | 480px (temporary) |
| Two-column sections (About, case pages) | `layout.split.span.heading` / `.content` | 4 / 8 columns (stacked below the breakpoint). About: left heading sticky at `layout.split.sticky-top` (96px, temporary) from the breakpoint. Case pages: not sticky, and sections are divided by space (`layout.section.gap`), not hairlines (owner, 8.4a) |
| Text line length (case pages) | `layout.measure.text` | 40em of body text ≈ 640px (owner, 8.4a: 620–680px). Text keeps to it; media uses the whole column |
| Colour band (About top) | `layout.band.height`, `color.background.band` | fluid 300 → 480px (temporary), viridian; "About" in `font.size.band-title` (96 → 280px, temporary) in `color.text.on-band` |

- **One main breakpoint.** Everything that changes with width uses `breakpoint-desktop:` (768px): the header pill (top center with links and the name fold above it; bottom center below it, split into a Menu pill and the reading pill), side padding, hero split, Ask (a bottom sheet below it) and the Menu row (only below it). The one exception is the hero's `breakpoint-wide:` (1200px): in the narrow desktop layout the shapes ran into the text.
- **Card grids never use the breakpoint.** They drop columns automatically by the card min width (`grid-cols-fill-layout-card-min-width-lg` / `-sm`): 3 columns in the full content width, then 2, then 1.
- **Fluid type.** The hero sentence (`Heading size="hero"`, display font, 40 → 80px) page titles (`size="page"`, 40 → 72px) and section headings (`size="section"`, 30 → 48px) grow linearly with the viewport between 360 and 1320px (`docs/tokens.md` → Units).
- Page structure (spec v3, 8.3c): home = hero, Work, Side projects, How I work (sentence + skill tags + "More about me"), Contact; About (`/about`) = colour band, then Intro, How I work now, Experience, Outside of work in the two-column grid; 404 = the site layout with a short line and a link home; case page = back link, header media, meta, title, outcome, context, Results, then the full story in Deep dive (a "Take the deep dive" hint in Highlights), Ask, More work (`design/prototype-spec.md` §1). Shared layout classes: `src/app/(site)/layout-classes.ts`.
- Header (spec v3): the large name at the top left scrolls with the page; the translucent pill stays at the top center from the breakpoint (the name folds into it after 40px) and at the bottom center below it. Pages keep room at the bottom for the mobile pill (`pb-page-safe-bottom`, in `sections`). `SiteHeader`, `docs/components.md`.
- Spacing inside elements uses the spacing tokens (`space.*`, `space.control.*`, `space.container.padding`, `space.stack.md`).
- A whole card as a link is deferred. See `docs/decisions.md`.

## Not decided (ask first)

> **Not decided yet. Don't invent it; ask.**

- Mobile navigation (menu pattern); the header shows only the name below the breakpoint
- Footer
- Grid use beyond the hero split
