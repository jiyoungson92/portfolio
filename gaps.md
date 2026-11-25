# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| Figma seat shows as "View" on the Starter team | `whoami` reported `seat: View`, `role: admin`. Writes still worked. | None, unless writes start failing. |
| `color.warm.200` / `color.warm.300` are derived, not from the board | The board has paper, surface, muted and ink only; a subtle background, quiet borders and disabled fills need in-between values. Mixed paper toward muted by 5% (#ece5d7) and 15% (#dfd6c8), inside the warm range as allowed. Contrast passes (`docs/accessibility.md`). | Keep, or give exact values from the board? |
| Playful motion values are invented | `motion.easing.spring` = `cubic-bezier(0.34, 1.56, 0.64, 1)` (temporary primitive), wiggle angles −4° / 3° / −1° over `motion.duration.medium`. `docs/motion.md` says motion values aren't decided. | OK as placeholders, or tune them together? |
| Pattern generation parameters are my reading of the reference SVGs | Ribbon: 7 rows, thickness 32–50% of a row, wave 3–9 units. Pebble: 10 × 5 grid, size ±15%, angle ±35°, offset ±8% of a cell. Visually close to `design/shapes-reference/patterns`, not identical copies. | Adjust density or irregularity? |
| `size` is the square the shape fits into | Non-square shapes (leaf, ribbon) are smaller than `size` on one side. | OK, or should `size` mean height? |

## Figma에서 표현 못 한 것

Moved to [`checks/known-differences.json`](checks/known-differences.json) (Step 7): one entry per difference with its reason. The contract check (`npm run check`) does not count those entries as failures.
