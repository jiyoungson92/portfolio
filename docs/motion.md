# Motion

> **Not decided yet. Don't invent it; ask.**
> (Mostly not decided. Don't add animations, transitions or motion patterns beyond what's listed here. Ask the owner.)

## Decided so far

| Token | Value (temporary) | Use |
| --- | --- | --- |
| `motion.duration.short` / `medium` / `long` | 150 / 350 / 560ms | Primitive scale. medium and long were slowed ~1.4× (from 250 / 400ms) at the owner's request: "interactive shapes a little slower". They are only used by the playful shape motion, so button hover (short) is unchanged. |
| `motion.easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | Primitive |
| `motion.interaction.duration` / `easing` | → short / standard | Hover and other direct state changes (e.g. Button colors) |
| `motion.easing.spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Primitive, overshooting ease (temporary) |
| `motion.playful.wiggle.duration` / `easing` | → medium / standard | Decorative shape wiggle on hover (`docs/shapes.md`) |
| `motion.playful.spin.duration` / `easing` | → long / spring | One springy turn (sun click) |
| `motion.duration.medium-long` | 450ms | Primitive, the owner's value for the reading-controller puck (Step 8.1) |
| `motion.movement.duration` / `easing` | → medium-long / spring | Moving a thing to a new place: the reading-controller puck. Instant under reduced motion. |

- Components use their component tokens (e.g. `button.transition.*`), which reference `motion.interaction.*`.
- Controls only transition color-type properties (Tailwind `transition-colors`: `background-color`, `border-color`, `color`, …). The header pill also fades its shadow in. Movement exists only in the decorative `playful` shapes and the reading-controller puck, and it is turned off under reduced motion (`docs/accessibility.md`).
- Opening and closing the reading controller and dialogs has no animation (temporary, `gaps.md`).

## Reduced motion

Principle: `docs/accessibility.md` → "Reduced motion".

## Not decided (ask first)

- Concrete motion values beyond the temporary tokens above
- Page transitions, entrance animations, scroll effects
- When to use `medium` and `long`
