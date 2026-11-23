# Gaps

Open questions: things Claude guessed, invented or couldn't do. Answered items move to `docs/gaps-archive.md`.

| What | Why | Question |
| --- | --- | --- |
| The reduced-motion principle isn't applied in code yet | Button fades its colors on hover (150ms, `button.transition.*`). No CSS checks `prefers-reduced-motion` yet. You decided the principle only, not which motion is essential. | Should hover color transitions count as non-essential and be turned off under reduced motion now, or wait until motion is designed? |
| Figma `Semantic` has only the `light` mode | Starter plan: `addMode` failed with "Limited to 1 modes only". Code still has light and dark (dark is a copy of light). | Keep light-only in Figma until a paid plan, or split dark into a second collection (`Semantic dark`) later? |
| Figma seat shows as "View" on the Starter team | `whoami` reported `seat: View`, `role: admin`. Writes still worked. | None, unless writes start failing. |
| `manifests/figma-manifest.json` isn't created yet | You save it from the plugin. Whether to commit it (and how often to refresh it) is part of the Step 7 contract. | Commit the manifest in Step 7, or keep it generated-only? |
| claude.ai Figma connector is now off by default for new sessions | Turning it off for this session also changed the default. | Turn it back on later (for other projects), or keep it off? |

## Figma에서 표현 못 한 것 (code → Figma, Step 6)

| Code | Figma | Why |
| --- | --- | --- |
| Semantic `dark` mode (`[data-theme="dark"]`) | Not created | Starter plan allows 1 mode per collection. |
| Component tokens (`tokens/component/*.json`, e.g. `button.primary.background.hover`) | Not variables; layers bind to the semantic variable the component token points to | Only primitive and semantic were requested as variables. The component tier exists only in code. |
| Button `:hover`, `:focus-visible`, `:disabled` (CSS states) | Variant property `state=default\|hover\|focus-visible\|disabled` | Figma has no CSS states. In code `disabled` is a boolean prop and hover/focus aren't props at all. |
| `:focus-visible` outline with `outline-offset` | A `focus-ring` rectangle outside the button; its stroke color/width are bound, but its position and size are computed from `focus/ring/width` + `offset` | Figma has no outline offset; position can't be bound to a variable. |
| Button `type` (`button`/`submit`/`reset`), `onClick`, `ref` | Not represented | Behaviour and HTML attributes, not visuals. |
| Heading `level` (h1–h6) | Not represented; only `size` exists | Document structure (HTML), not visuals. |
| Text `as` (`p`/`span`), Card `as` (`div`/`article`/`section`/`li`) | Not represented | HTML element choice, not visuals. |
| `children` (any React content) | TEXT property `children` (text only) on Button, Heading, Text | Figma text properties hold plain text. |
| Card children (any content) | Example instances inside `body`: Heading `title-md` + Text `md`/`secondary` | Figma has no free-content slot here; the examples are placeholders. |
| Card `media` (any ReactNode) | BOOLEAN property `media` showing a 16:9 placeholder frame (fill bound to `background/subtle`) | Figma can't take arbitrary content; image swap would need an instance-swap or image fill. |
| Card width | Fixed 320px example width | Code card fills its container; no layout tokens yet (Step 8). |
| Font family (system font stack) | Inter as stand-in; `font/family/*` variables hold the code's stack as text, not bound to layers | Figma can't use `system-ui`. Decided in Step 6. |
| Font weight (`font.weight.*`) | Set as Inter style (Regular / Semi Bold / Bold), not bound | Binding a weight number to a stand-in font isn't reliable. |
| Line height (unitless ratio, e.g. 1.5) | Set directly as percent (150%), `font/line-height/*` variables unscoped | A bound Figma line-height variable is read as pixels, not a ratio. |
| Motion (`duration`, `easing`, transitions) | Variables only (`motion/*`, ms number and cubic-bezier string); no prototype transitions | Figma variables have no duration/easing type that drives transitions. |
| rem output (font size, spacing) | px numbers | Figma uses px; tokens are authored in px, rem is a CSS build step. |
