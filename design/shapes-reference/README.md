# Shape language: reference assets

Exported from the approved "Shape language: summary" board. These files are the visual reference
for implementing shapes in code. Code stays the source of truth once implemented.

## Principles
- Abstract, nature-inspired cut-paper forms. No literal objects.
- One silhouette per shape. Must read at 16px and at 400px.
- Flat color only. No outlines, no shadows. Colors come from color.shape.* tokens (fill uses currentColor).
- Max 2-3 shapes per composition: one large, the rest small.
- Patterns use one motif only (ribbon or pebble), loosely irregular, never mixed.
- Shapes are decorative: aria-hidden, never carry meaning on their own.

## Shapes (shapes/)
| name | role |
|---|---|
| leaf | list markers, seasonal accent |
| lake | largest background form (hero) |
| pebble | small markers, base unit of the pebble pattern |
| sun | emphasis, awards |
| moon | transitions, mode toggle |
| drop | loading, status |
| ribbon | section dividers, base unit of the stripe pattern |
| fragment-1..4 | tiny rhythm accents |

shapes.json has the same path data for generating components.

## Patterns (patterns/)
- ribbon-stripes: one color, each row varies slightly in thickness and wave. Variants: shape color on paper, or paper on a color.
- pebble-check: a pebble in every other cell, with small offsets in size, angle and position. Variants: shape color on paper, or tone-on-tone.
Patterns should be generated deterministically from a seed so they look the same on every render.

## Playful interactions (small surprises)
- Hover: shape wiggles slightly like paper (also each pebble inside a pattern).
- Click on sun: one springy turn.
- Click on pebble: cycles through the four shape colors.
- All motion is off under prefers-reduced-motion. Color changes may stay.
