# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| Figma seat shows as "View" on the Starter team | `whoami` reported `seat: View`, `role: admin`. Writes still worked. | None, unless writes start failing. |
| Playful motion values are partly invented | Owner asked for slower interactive shapes; "a little" was read as ~1.4×: wiggle 350ms (`motion.duration.medium`), sun spin 560ms (`motion.duration.long`). Still invented: `motion.easing.spring` = `cubic-bezier(0.34, 1.56, 0.64, 1)` and wiggle angles −4° / 3° / −1°. | Is 1.4× slow enough after seeing it? Easing and angles OK? |
| Pattern generation parameters are my reading of the reference SVGs | Ribbon: 7 rows, thickness 32–50% of a row, wave 3–9 units. Pebble: 10 × 5 grid, size ±15%, angle ±35°, offset ±8% of a cell. Visually close to `design/shapes-reference/patterns`, not identical copies. | Adjust density or irregularity? |
| `size` is the square the shape fits into | Non-square shapes (leaf, ribbon) are smaller than `size` on one side. | OK, or should `size` mean height? |
| Tailwind class names are long (`text-color-text-primary`, `font-heading-font-family-display-lg`) | I chose "utility + full token name" so every class names its token exactly and can't clash with a token variable (a shorter `--color-text-primary` theme key would overwrite the token variable of the same name). | Keep the long, exact names, or want shorter aliases for semantic tokens? |
| `hover:` keeps the old behavior (applies on touch too) | Tailwind 4 applies `hover:` only on devices that can hover. To keep the screens and the playful shapes exactly as before, `globals.css` sets `@custom-variant hover (&:hover)`. | Keep it, or switch to Tailwind's default (no sticky hover after a tap on phones)? |
| Preflight (Tailwind's reset) is not imported | With Preflight, `box-sizing: border-box` and the heading/list resets would change sizes (e.g. Button min-height would include padding and border), so the "same as before" goal ruled it out. | Add a reset when building the real pages in Step 8? |
| `transition-colors` transitions more properties than before | The old Button/Shape CSS listed only `background-color, border-color, color` / `color`. Without arbitrary values, `transition-colors` (also outline-color, fill, stroke, …) is the closest. I set the Button ring color at rest, so nothing new animates. Screens are pixel-identical. | OK? |
| Primitive tokens also get classes (`bg-color-warm-900`) | The theme mirrors every token, like `tokens.css` did. "Components use component tokens" stays a docs rule; the check doesn't enforce tiers. | Should the check fail when a component uses a primitive or semantic class? |
| Spacing multiples stay inline (`calc(var(--space-24) * 3)`) | TokenDocs column widths and Pattern story frame heights have no token class until layout tokens exist (deferred decision). | Decide with the layout tokens in Step 8. |
| `fsevents` install script not approved | Installing Tailwind printed the same install-script notice as esbuild before; everything builds without it. | None, unless you want it approved. |

## Figma에서 표현 못 한 것

Moved to [`checks/known-differences.json`](checks/known-differences.json) (Step 7): one entry per difference with its reason. The contract check (`npm run check`) does not count those entries as failures.
