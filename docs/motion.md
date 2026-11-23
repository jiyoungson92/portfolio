# Motion

> **아직 정해지지 않음. 지어내지 말고 질문할 것.**
> (Mostly not decided. Don't add animations, transitions or motion patterns beyond what's listed here. Ask the owner.)

## Decided so far

| Token | Value (temporary) | Use |
| --- | --- | --- |
| `motion.duration.short` / `medium` / `long` | 150 / 250 / 400ms | Primitive scale |
| `motion.easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | Primitive |
| `motion.interaction.duration` / `easing` | → short / standard | Hover and other direct state changes (e.g. Button colors) |

- Components use their component tokens (e.g. `button.transition.*`), which reference `motion.interaction.*`.
- Only color-type properties transition today (`background-color`, `border-color`, `color`).

## Reduced motion

Principle: `docs/accessibility.md` → "Reduced motion".

## Not decided (ask first)

- Concrete motion values beyond the temporary tokens above, and which motion counts as essential under reduced motion
- Page transitions, entrance animations, scroll effects
- When to use `medium` and `long`
