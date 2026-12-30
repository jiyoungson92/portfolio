# Motion

> **Not decided yet. Don't invent it; ask.**
> (Mostly not decided. Don't add animations, transitions or motion patterns beyond what's listed here. Ask the owner.)

## Decided so far

| Token | Value (temporary) | Use |
| --- | --- | --- |
| `motion.duration.short` / `medium` / `long` | 150 / 350 / 560ms | Primitive scale. medium and long were slowed ~1.4× (from 250 / 400ms) at the owner's request: "interactive shapes a little slower". They are only used by the playful shape motion, so button hover (short) is unchanged. |
| `motion.easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | Primitive |
| `motion.interaction.duration` / `easing` | → short / standard | Hover and other direct state changes (e.g. Button colors). Also the case section nav fading in as the body starts (owner, 8.4b: quick; opacity only) |
| `motion.easing.spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Primitive, overshooting ease (temporary) |
| `motion.playful.wiggle.duration` / `easing` | → medium / standard | Decorative shape wiggle on hover (`docs/shapes.md`) |
| `motion.playful.spin.duration` / `easing` | → long / spring | One springy turn (sun click) |
| `motion.playful.rotate.duration` / `easing` | → ambient (40s) / linear | Endless slow turn (hero sun, spec v3 §3). Always with a pause button (WCAG 2.2.2); starts paused under reduced motion |
| `motion.duration.medium-long` | 450ms | Primitive, the owner's value for the reading-controller puck (Step 8.1), now the switch selection |
| `motion.movement.duration` / `easing` | → medium-long / spring | Moving a thing to a new place: the reading switch's sand pill. Instant under reduced motion. |
| `motion.fold.duration` / `easing` / `scale` | → medium / standard / 0.6 | The header name folding into the pill on scroll. Reduced motion: fade only (no scale). |
| `motion.duration.extra-long` | 1600ms | Primitive: how long each flipping word stays. |
| `motion.duration.medium-short` | 250ms | Primitive: the word flip (owner: a bit faster than medium). |
| `motion.flip.duration` / `easing` / `interval` | → medium-short / spring / extra-long | AskBar's words flipping in turn, looping (owner, Ask redesign). Paused on hover, focus, off screen and hidden tab (WCAG 2.2.2). Reduced motion: last word only. |
| `motion.tooltip.delay` / `duration` / `easing` | → medium-short / short / standard | A tooltip fading in after a short hover pause (owner, Tooltip); at once on keyboard focus; fades out quickly (no pause) when the pointer or focus leaves. Opacity only, so it stays under reduced motion. |
| `motion.easing.in-out` | 0.45, 0, 0.2, 1 | Primitive: starts softly and settles. |
| `motion.morph.duration` / `easing` | → medium-long / in-out | Growing out of an element and shrinking back into it (the Ask dialog and the bar), same curve both ways, no overshoot (owner). |
| `motion.highlight.duration` / `easing` | → medium / standard | The lemon highlighter on the header names (0.35s, spec v3). Reduced motion: fades in. |
| `motion.swap.duration` / `exit-duration` / `stagger` / `exit-easing` / `enter-easing` / `scale` | → medium / short / tick (30ms) / standard / spring / 0.6 | Hero headline swap between reading modes (owner, after 8.5: rebuilt like a brick wall, not flying around). Leaving words fold away one by one from the end, then the shared words slide to their new places and new words click in one by one; the extras fade, the hero eases to its new height and the lake grows and moves (`layout.hero.compact.lake.*`). About 0.9s in all. Instant under reduced motion and when the hero is off screen. `src/app/(site)/hero-swap.tsx`. The Work timeline swaps the same way (owner, work polish): the rows and card details only one mode shows fold away from the bottom, the rows that stay slide, a Selected card that grows opens downwards (a clip), new rows and details click in from the top, the list eases to its new height and the first row on screen stays put; the section title and labels fade in. `WorkList` in `src/app/(site)/work-bits.tsx`; timing read by `src/app/(site)/swap-timing.ts` |

- Components use their component tokens (e.g. `button.transition.*`), which reference `motion.interaction.*`.
- Controls only transition color-type properties (Tailwind `transition-colors`: `background-color`, `border-color`, `color`, …). Movement exists only in the decorative `playful` shapes, the reading switch's sliding selection, the header name fold (scale) and the highlighter (width), and it is turned off under reduced motion (`docs/accessibility.md`): there the fold and the highlighter only fade.
- A dialog opened with an `origin` grows out of it and shrinks back into it (`dialog.morph.open` / `close` → `motion.morph`, the same curve both ways; owner, Ask redesign: the Ask dialog out of the AskBar); other dialogs and reduced motion: no animation. AskBar: the "Ask about …" pill stretches sideways into the bar at the same height and folds back (`ask-bar.expand` → `motion.morph`, no overshoot; owner: clean, not wobbly); instant under reduced motion. Its words flip in turn, folding shut and springing open (`ask-bar.flip` → `motion.flip`), round and round; paused while the pill is hovered or focused, off screen or in a hidden tab; under reduced motion only the last word shows. The headline words that open Ask wiggle on hover like the shapes (`motion.playful.wiggle`), not under reduced motion. The mobile Menu pill widens into a row of links while the reading pill narrows and fades away (`site-header.menu.duration` / `easing` → `motion.movement`, owner 8.3b after the iOS 26 tab bar); instant under reduced motion.

## Reduced motion

Principle: `docs/accessibility.md` → "Reduced motion".

## Not decided (ask first)

- Concrete motion values beyond the temporary tokens above
- Page transitions, entrance animations, scroll effects
- When to use `medium` and `long`
