# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| Figma seat shows as "View" on the Starter team | `whoami` reported `seat: View`, `role: admin`. Writes still worked. | None, unless writes start failing. |
| Playful motion values are partly invented | Owner asked for slower interactive shapes; "a little" was read as ~1.4×: wiggle 350ms (`motion.duration.medium`), sun spin 560ms (`motion.duration.long`). Still invented: `motion.easing.spring` = `cubic-bezier(0.34, 1.56, 0.64, 1)` and wiggle angles −4° / 3° / −1°. | Is 1.4× slow enough after seeing it? Easing and angles OK? |
| Pattern generation parameters are my reading of the reference SVGs | Ribbon: 7 rows, thickness 32–50% of a row, wave 3–9 units. Pebble: 10 × 5 grid, size ±15%, angle ±35°, offset ±8% of a cell. Visually close to `design/shapes-reference/patterns`, not identical copies. | Adjust density or irregularity? |
| `size` is the square the shape fits into | Non-square shapes (leaf, ribbon) are smaller than `size` on one side. | OK, or should `size` mean height? |
| Temporary layout values (Step 8.1) | Not in the spec: card gap 24px, card min width 320 / 240px, panel and dialog max width 480px, room under the last content 96px (so the controller never covers it). | 유지. 8.3에서 실제 콘텐츠로 보고 조정 (kept; adjust in Step 8.3 with real content). |
| Fluid type ranges | Hero 40 → 80px is from the spec. Section headings 30 → 48px (and page titles, `Heading size="page"`, with the same range on their own token) and the viewport range 360 → 1320px are my choice (1320 = 1240 content + 2 × 40 padding). Section headings use `heading-lg` letter spacing (−0.03em) although they start at 30px. | 유지. 8.3에서 다른 임시 값과 함께 조정: `Heading size="page"`는 40 → 72로 (owner). Section and viewport ranges are checked then too. |
| Shadow and scrim values | `shadow.floating` = 0 8px 24px ink at 12%; `background.scrim` = ink at 40%. The spec only says "soft shadow" and "scrim". | 유지. 8.3에서 실제 콘텐츠로 보고 조정 (kept; adjust in Step 8.3 with real content). |
| Controller and dialog open/close have no animation | Owner chose only the puck motion (450ms spring). Opening, closing and the header turning into a pill have no movement (the pill fades color and shadow with `motion.interaction`). | 나중에 (owner: add open/close motion later; not scheduled). |
| Ask copy and the depth hint | Chips, answers and the depth hint are `[placeholder]`. Invented labels: composer placeholder "Ask a question", labels "You asked" / "Answer", button "Change reading depth", controller close "Close reading options", pill prefix "Reading time:" (screen readers only). | 8.5 콘텐츠 단계에서 다듬음 (polish in Step 8.5, content). |
| Icon and marker sizes | `size.icon.md` 20px (close, send, chat) and `size.marker` 8px (map dots) are mine. Icons are simple strokes I drew. | 유지. 8.3에서 실제 콘텐츠로 보고 조정 (kept; adjust in Step 8.3 with real content). |
| Case header media is a 16:9 ribbon pattern | No height in the spec; `aspect-video` with the ribbon `Pattern` as a stand-in. | 유지. 8.3에서 실제 콘텐츠로 보고 조정 (kept; adjust in Step 8.3 with real content). |
| Storybook docs pages show duplicate landmarks | Autodocs render several SiteHeader / ReadingController stories on one page, so axe reports duplicate `banner` / landmarks there (stories themselves: 0 violations). | None, unless you want those docs pages to show one story only. |
| No LICENSE file (Step 8.2a) | README says the code can be read for reference and design, writing and images are the owner's copyright. With no license file, the code is "all rights reserved" by default: people may view it on GitHub but not reuse it. I didn't add a license. | Keep it that way, or add a license for the code only (e.g. MIT for `src/`, `scripts/`) while content stays reserved? |

## Figma에서 표현 못 한 것

Moved to [`checks/known-differences.json`](checks/known-differences.json) (Step 7): one entry per difference with its reason. The contract check (`npm run check`) does not count those entries as failures.
