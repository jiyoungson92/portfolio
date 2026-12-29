# Shapes

The shape language: abstract, nature-inspired cut-paper forms used as decoration. Implemented as the `Shape` and `Pattern` components (`src/components/Shape`, `src/components/Pattern`). The original reference is in `design/shapes-reference/`; **code is the source of truth now** (path data lives in `src/components/Shape/shapes.ts`).

## Principles

- Abstract and nature-inspired. No literal objects.
- One silhouette per shape. Each shape must read at **16px** and at **400px** (see the `Sizes` and `Large` stories).
- **Ribbon only at 24px height or more.** It is wide (320 × 100), so at 16px it reads as a thin line; there is no separate small version.
- **Flat color only.** No outlines, no shadows. Colors come only from the `color.shape.*` tokens (via the `shape.color.*` component tokens); the SVG fill is `currentColor`.
- **Decorative only.** Shapes and patterns are always `aria-hidden` and never carry meaning on their own. Put meaning in text.

## Composition rules

- **At most 2–3 shapes per composition (screen or section): one large, the rest small.**
- **A pattern uses one motif only** (ribbon or pebble), loosely irregular. Never mix motifs.
- Don't put text directly on a pattern.

## Shapes and roles

| `name` | Role |
| --- | --- |
| `leaf` | List markers, seasonal accent |
| `lake` | Largest background form (hero) |
| `pebble` | Small markers; base unit of the pebble pattern |
| `sun` | Emphasis, awards |
| `moon` | Transitions, mode toggle |
| `drop` | Loading, status |
| `ribbon` | Section dividers; base unit of the stripe pattern |
| `fragment-1` … `fragment-4` | Tiny rhythm accents |

## Patterns

| `motif` | Look | Variants |
| --- | --- | --- |
| `ribbon` | Wavy stripes, one color; each row varies slightly in thickness and wave | Shape color on paper, or paper on a shape color |
| `pebble` | A pebble in every other cell, with small offsets in size, angle and position | Shape color on paper, or tone-on-tone |
| `ribbon-line` | One continuous wavy stripe, like one row of `ribbon`, in a thin band (owner, 8.4a: the end of a case story, 32px, viridian; 8.4b: also in ultramarine between the case header and the Deep dive body). The band keeps its height; a wider band shows more of the wave. After 8.5 (owner): also under the hero headline word, over the lake, with no background | Shape color on paper, or shape color with no background (`background="none"`) over another surface |

Patterns are **generated from a `seed`** (`src/components/Pattern/generate.ts`), so the same seed gives the same pattern on every render, on the server and in the browser. Change the seed for a different arrangement.

## Playful interactions

Small surprises, off by default (`playful` prop):

| Interaction | Status |
| --- | --- |
| Hover: the shape wiggles slightly like paper (each pebble inside a pebble pattern too) | Built. Duration and easing: `shape.wiggle.*` → `motion.playful.wiggle.*` |
| Click on `sun`: one springy turn | Built. `shape.spin.*` → `motion.playful.spin.*` |
| Hero `sun`: endless slow turn, pausable | Built (8.3b, page-level). `animate-shape-rotate` + `animation-paused` in `Shape.css`; `shape.rotate.*` → `motion.playful.rotate.*` |
| Click on `pebble`: cycles through the four shape colors | Built. Starts from `color` and moves through `color.shape.1`–`4` |

Clicks are **mouse and touch only**: the shape stays `aria-hidden`, isn't focusable and adds no Tab stop, because the click is pure delight (`docs/accessibility.md` → Decorative interactions). In a pebble pattern only the hover wiggle applies.

All movement is turned off under `prefers-reduced-motion: reduce`; color changes stay (`docs/accessibility.md` → Reduced motion).

## Tokens

- `color.shape.1` … `color.shape.4` (semantic, **temporary values** until the final style mood) → `shape.color.1` … `shape.color.4` (component). `shape.color.paper` → `color.background.page`.
- `motion.playful.wiggle.*`, `motion.playful.spin.*` (semantic) → `shape.wiggle.*`, `shape.spin.*` (component). `motion.easing.spring` is a temporary primitive.
- Shape colors have no contrast rule: shapes are decorative and never the only cue.

API: `docs/components.md`. Figma: not synced yet (`docs/figma.md`).
