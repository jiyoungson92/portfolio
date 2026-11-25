# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| Figma seat shows as "View" on the Starter team | `whoami` reported `seat: View`, `role: admin`. Writes still worked. | None, unless writes start failing. |
| Sun spin and pebble color-cycle clicks are not built | You asked to decide keyboard access first. Options: mouse/touch only (shape stays `aria-hidden`, no Tab stop) or a real `<button>` with a name. | Which one? |
| `color.shape.1`–`4` have temporary values | No shape palette yet (your mood comes before Step 8). Picked existing primitives: blue.500, blue.700, gray.900, gray.400. | None now; replaced with your mood palette. |
| Playful motion values are invented | `motion.easing.spring` = `cubic-bezier(0.34, 1.56, 0.64, 1)` (temporary primitive), wiggle angles −4° / 3° / −1° over `motion.duration.medium`. `docs/motion.md` says motion values aren't decided. | OK as placeholders, or tune them together? |
| Pattern generation parameters are my reading of the reference SVGs | Ribbon: 7 rows, thickness 32–50% of a row, wave 3–9 units. Pebble: 10 × 5 grid, size ±15%, angle ±35°, offset ±8% of a cell. Visually close to `design/shapes-reference/patterns`, not identical copies. | Adjust density or irregularity? |
| `ribbon` at 16px reads as a thin line | It's 320 × 100, so in a 16px square it's about 5px tall. The README says every shape must read at 16px. | Allow ribbon only from 24px up, or give it a taller small-size version? |
| `size` is the square the shape fits into | Non-square shapes (leaf, ribbon) are smaller than `size` on one side. | OK, or should `size` mean height? |
| `npm run check` fails on the contract until Figma has Shape and Pattern | New components (Shape, Pattern) and variables (`color/shape/*`, `motion/playful/*`, `motion/easing/spring`) are missing in Figma. Expected: Figma work waits for your OK on the plan. | See the Figma plan in the review summary. |

## Figma에서 표현 못 한 것

Moved to [`checks/known-differences.json`](checks/known-differences.json) (Step 7): one entry per difference with its reason. The contract check (`npm run check`) does not count those entries as failures.
