# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| Figma seat shows as "View" on the Starter team | `whoami` reported `seat: View`, `role: admin`. Writes still worked. | None, unless writes start failing. |
| Playful motion values are partly invented | Owner asked for slower interactive shapes; "a little" was read as ~1.4×: wiggle 350ms (`motion.duration.medium`), sun spin 560ms (`motion.duration.long`). Still invented: `motion.easing.spring` = `cubic-bezier(0.34, 1.56, 0.64, 1)` and wiggle angles −4° / 3° / −1°. | Is 1.4× slow enough after seeing it? Easing and angles OK? |
| Pattern generation parameters are my reading of the reference SVGs | Ribbon: 7 rows, thickness 32–50% of a row, wave 3–9 units. Pebble: 10 × 5 grid, size ±15%, angle ±35°, offset ±8% of a cell. Visually close to `design/shapes-reference/patterns`, not identical copies. | Adjust density or irregularity? |
| `size` is the square the shape fits into | Non-square shapes (leaf, ribbon) are smaller than `size` on one side. | OK, or should `size` mean height? |
| Temporary layout values (Step 8.1) | Not in the spec: card gap 24px, card min width 320 / 240px, panel and dialog max width 480px, room under the last content 96px (so the controller never covers it). | Kept; adjust in Step 8.3 with real content. |
| Fluid type ranges | Hero 40 → 80px is from the spec. Section headings 30 → 48px (and page titles, `Heading size="page"`, with the same range on their own token) and the viewport range 360 → 1320px are my choice (1320 = 1240 content + 2 × 40 padding). Section headings use `heading-lg` letter spacing (−0.03em) although they start at 30px. | Kept; adjust in Step 8.3 with the other temporary values: `Heading size="page"` becomes 40 → 72 (owner). Section and viewport ranges are checked then too. |
| Shadow and scrim values | `shadow.floating` = 0 8px 24px ink at 12%; `background.scrim` = ink at 40%. The spec only says "soft shadow" and "scrim". | Kept; adjust in Step 8.3 with real content. |
| Controller and dialog open/close have no animation | Owner chose only the puck motion (450ms spring). Opening, closing and the header turning into a pill have no movement (the pill fades color and shadow with `motion.interaction`). | Later (owner: add open/close motion later; not scheduled). |
| Ask copy and the depth hint | Chips, answers and the depth hint are `[placeholder]`. Invented labels: composer placeholder "Ask a question", labels "You asked" / "Answer", button "Change reading depth", controller close "Close reading options", pill prefix "Reading time:" (screen readers only). | Polish in Step 8.5 (content). |
| Icon and marker sizes | `size.icon.md` 20px (close, send, chat) and `size.marker` 8px (map dots) are mine. Icons are simple strokes I drew. | Kept; adjust in Step 8.3 with real content. |
| Case header media is a 16:9 ribbon pattern | No height in the spec; `aspect-video` with the ribbon `Pattern` as a stand-in. | Kept; adjust in Step 8.3 with real content. |
| Storybook docs pages show duplicate landmarks | Autodocs render several SiteHeader / ReadingController stories on one page, so axe reports duplicate `banner` / landmarks there (stories themselves: 0 violations). | None, unless you want those docs pages to show one story only. |
| Case list rules partly invented (8.2b) | Not in the spec: a `current` flag puts a case under "Now"; Recent = the newest 6 by timeline year; ties by featured order, then title. "More work" at Selected shows featured cases and tops up from the timeline to 3. | OK, or another rule for Recent and "More work"? |
| UI labels invented (8.2b) | "Protected (NDA)" on stub cards, "Key decision: …", "No cases yet.", "More cases are on the way.", case headings "The challenge" / "Key decisions" / "Process" / "What I learned", link "Visit the website", About headings "Experience" / "Skills" / "Outside work". | Polish in Step 8.5 (content). |
| Card and side-project media are stand-ins (8.2b) | Case cards without a cover alternate ribbon / pebble patterns with the shape colors by position. Side projects: pebble pattern, ribbon pattern and a moon on `background.subtle`, not yet the exact treatments of spec §6 (tone-on-tone, lemon, moon on viridian). | Refine in Step 8.3 with the composition. |
| Content images use a plain `<img>` (8.2b) | Keystatic stores no image dimensions, which `next/image` needs. No images exist yet. | When images arrive: add width/height fields, or measure at build time, and switch to `next/image`? |
| Case page loading fallback (8.2b) | The case body sits in `<Suspense>` (Next's instant-navigation rule for `params`); the fallback is the back link and an empty media slot. Prerendered cases never show it on a direct load. | OK? |
| 404 page has no header (8.2b) | The site chrome moved into the `(site)` group so the editor renders without it; unknown URLs use the root layout only. | Design a 404 page in Step 8.3? |
| Not in the content model yet (8.2b) | "How I work now", Contact, and where the About portrait is shown. | Add when the copy exists? |
| Editor shows the timeline year as "2,021" (8.2b) | Keystatic's number field formats with a thousands separator. Cosmetic, only in the editor. | None, unless it bothers you. |
| Side project file names don't match their titles (8.2b) | Placeholder entries are `side-project-1…3`; Keystatic would name them from the title. Renaming happens when real titles are entered. | None. |
| npm audit: 5 findings (1 critical) existed before 8.2b | `cross-spawn` (via eslint, Windows only) and `glob`/`minimatch` (via style-dictionary). Not from the Keystatic install. | Update style-dictionary / eslint in a separate step? |

## What Figma can't express

Moved to [`checks/known-differences.json`](checks/known-differences.json) (Step 7): one entry per difference with its reason. The contract check (`npm run check`) does not count those entries as failures.
