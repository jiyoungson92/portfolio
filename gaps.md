# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| Figma seat shows as "View" on the Starter team | `whoami` reported `seat: View`, `role: admin`. Writes still worked. | None, unless writes start failing. |
| Playful motion values are partly invented | Owner asked for slower interactive shapes; "a little" was read as ~1.4×: wiggle 350ms (`motion.duration.medium`), sun spin 560ms (`motion.duration.long`). Still invented: `motion.easing.spring` = `cubic-bezier(0.34, 1.56, 0.64, 1)` and wiggle angles −4° / 3° / −1°. | Is 1.4× slow enough after seeing it? Easing and angles OK? |
| Pattern generation parameters are my reading of the reference SVGs | Ribbon: 7 rows, thickness 32–50% of a row, wave 3–9 units. Pebble: 10 × 5 grid, size ±15%, angle ±35°, offset ±8% of a cell. Visually close to `design/shapes-reference/patterns`, not identical copies. | Adjust density or irregularity? |
| `size` is the square the shape fits into | Non-square shapes (leaf, ribbon) are smaller than `size` on one side. | OK, or should `size` mean height? |
| Page side padding on mobile is 20px, not 18px | The spec says 18px, which is not on the 4px spacing scale (`space.n = n × 4px`). `layout.page.padding-x.mobile` → `space.5` (20px). | Keep 20px, or add an off-scale primitive for 18px? |
| Temporary layout values (Step 8.1) | Not in the spec: card gap 24px, card min width 320 / 240px, panel and dialog max width 480px, room under the last content 96px (so the controller never covers it). | Adjust any of these after seeing the pages? |
| Fluid type ranges | Hero 40 → 80px is from the spec. Section headings 30 → 48px and the viewport range 360 → 1320px are my choice (1320 = 1240 content + 2 × 40 padding). Section headings use `heading-lg` letter spacing (−0.03em) although they start at 30px. | Section range and viewport range OK? |
| Shadow and scrim values | `shadow.floating` = 0 8px 24px ink at 12%; `background.scrim` = ink at 40%. The spec only says "soft shadow" and "scrim". | OK, or other values? |
| Selected look in the reading controller | Selected / current is not a decided state (`docs/states.md`). Temporary: the selected preset is ink-filled with surface text (like the primary Button); the map shows the pebble puck in `color.shape.1` (ultramarine). | Selected preset look and puck color OK? |
| Reading map on the case page | The spec says the right label reads "More work" on a case page. I replaced only the "All" column label; Selected and Recent stay. | Should all three column labels change on the case page (e.g. counts)? |
| Controller and dialog open/close have no animation | Owner chose only the puck motion (450ms spring). Opening, closing and the header turning into a pill have no movement (the pill fades color and shadow with `motion.interaction`). | Add open/close motion later? |
| Button `text` variant look | The spec asks for a "text button" for Ask; I made it ink, underlined, ultramarine on hover (the spec's link rule), same size as the other variants. The hero version on the lake (surface text, lemon hover) is not built yet. | Look OK? |
| Ask copy and the depth hint | Chips, answers and the depth hint are `[placeholder]`. Invented labels: composer placeholder "Ask a question", labels "You asked" / "Answer", button "Change reading depth", controller close "Close reading options", pill prefix "Reading time:" (screen readers only). | Wording? |
| Icon and marker sizes | `size.icon.md` 20px (close, send, chat) and `size.marker` 8px (map dots) are mine. Icons are simple strokes I drew. | OK? |
| Controller on mobile does not collapse when tapping outside | Open question in the spec (§10). It collapses with × or Escape. | Collapse on outside tap? |
| Case header media is a 16:9 ribbon pattern | No height in the spec; `aspect-video` with the ribbon `Pattern` as a stand-in. | Size of the header media? |
| Storybook docs pages show duplicate landmarks | Autodocs render several SiteHeader / ReadingController stories on one page, so axe reports duplicate `banner` / landmarks there (stories themselves: 0 violations). | None, unless you want those docs pages to show one story only. |

## Figma에서 표현 못 한 것

Moved to [`checks/known-differences.json`](checks/known-differences.json) (Step 7): one entry per difference with its reason. The contract check (`npm run check`) does not count those entries as failures.
